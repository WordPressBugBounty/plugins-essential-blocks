const TITLE_LAYOUT_INLINE = 'inline';
const TITLE_LAYOUT_STACKED = 'stacked';

const LAYOUTS = [ TITLE_LAYOUT_INLINE, TITLE_LAYOUT_STACKED ];

const normalize = ( value, fallback ) =>
	LAYOUTS.includes( value ) ? value : fallback;

// A gap is a plain non-negative length such as "20px" or "1.5em".
const GAP_PATTERN = /^\d+(\.\d+)?(px|em|rem|%)?$/;
const normalizeGap = ( value, fallback ) =>
	typeof value === 'string' && GAP_PATTERN.test( value ) ? value : fallback;

/**
 * CSS for the Inline / Stacked title layout.
 *
 * Saved markup joins the title spans with `&nbsp;` text nodes, and the editor
 * renders the spans without them. Making the spans `display: block` would turn
 * each `&nbsp;` into an empty line, so the title (or its link) becomes a grid
 * instead: the spans are pinned to rows 1 / 3 / 5 and any `&nbsp;` text lands in
 * the zero-height rows 2 / 4. This keeps save() unchanged, so existing blocks
 * validate as before.
 *
 * Inline is the default and outputs no CSS. A device only gets CSS when its
 * effective layout differs from the next larger device, because tablet and
 * mobile styles cascade through max-width media queries.
 *
 * The optional gap adds space above the second and third titles while the
 * layout is Stacked (a `margin-top` on the grid items, so a missing second
 * title does not leave a double gap). Smaller devices inherit the gap of the
 * next larger device. With no gap set, no gap CSS is output.
 *
 * @param {Object} args
 * @param {string} args.blockId    Block id class.
 * @param {string} args.effects    Heading effect ("", "marquee", "waviy").
 * @param {Object} args.attributes titleLayout, TABtitleLayout, MOBtitleLayout.
 * @param {Object} args.gap        Gap per device ({desktop, tab, mobile}), e.g. "20px".
 * @return {{desktop: string, tab: string, mobile: string}} CSS per device.
 */
export const getTitleLayoutStyles = ( {
	blockId,
	effects = '',
	attributes = {},
	gap = {},
} ) => {
	const isMarquee = effects === 'marquee';
	// The marquee effect needs a higher specificity to override its inline-block title.
	const wrapper = `.eb-advance-heading-wrapper.${ blockId }${
		isMarquee ? '.marquee' : ''
	}`;
	const title = `${ wrapper } .eb-ah-title`;
	const link = `${ title } > a`;

	const stacked = `
        ${ title } {
            display: ${ isMarquee ? 'inline-grid' : 'grid' };
            grid-template-rows: auto 0 auto 0 auto;
        }
        ${ link } {
            display: grid;
            grid-template-rows: auto 0 auto 0 auto;
        }
        ${ title } > .first-title, ${ link } > .first-title {
            grid-row: 1;
        }
        ${ title } > .second-title, ${ link } > .second-title {
            grid-row: 3;
        }
        ${ title } > .third-title, ${ link } > .third-title {
            grid-row: 5;
        }
    `;

	const inline = `
        ${ title } {
            display: ${ isMarquee ? 'inline-block' : 'block' };
        }
        ${ link } {
            display: inline;
        }
    `;

	const desktop = normalize( attributes.titleLayout, TITLE_LAYOUT_INLINE );
	const tab = normalize( attributes.TABtitleLayout, desktop );
	const mobile = normalize( attributes.MOBtitleLayout, tab );

	const cssFor = ( layout, previous ) => {
		if ( layout === previous ) {
			return '';
		}
		return layout === TITLE_LAYOUT_STACKED ? stacked : inline;
	};

	const desktopGap = normalizeGap( gap.desktop, '' );
	const tabGap = normalizeGap( gap.tab, desktopGap );
	const mobileGap = normalizeGap( gap.mobile, tabGap );

	// The gap that applies on a device: only when it is stacked.
	const gapOn = ( layout, value ) =>
		layout === TITLE_LAYOUT_STACKED && value ? value : '';

	const gapCss = ( value ) => `
        ${ title } > .second-title, ${ link } > .second-title,
        ${ title } > .third-title, ${ link } > .third-title {
            margin-top: ${ value };
        }
    `;

	const gapCssFor = ( current, previous ) => {
		if ( current === previous ) {
			return '';
		}
		// Back to inline (or no gap) after a larger device added one: reset it.
		return gapCss( current || '0' );
	};

	const desktopGapOn = gapOn( desktop, desktopGap );
	const tabGapOn = gapOn( tab, tabGap );
	const mobileGapOn = gapOn( mobile, mobileGap );

	return {
		desktop:
			cssFor( desktop, TITLE_LAYOUT_INLINE ) +
			gapCssFor( desktopGapOn, '' ),
		tab: cssFor( tab, desktop ) + gapCssFor( tabGapOn, desktopGapOn ),
		mobile: cssFor( mobile, tab ) + gapCssFor( mobileGapOn, tabGapOn ),
	};
};
