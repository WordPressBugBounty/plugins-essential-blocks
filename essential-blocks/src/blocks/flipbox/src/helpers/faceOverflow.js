const FACE_OVERFLOW_VALUES = [ 'auto', 'scroll' ];

// Classes click mode adds to `.eb-flipper` while the card is flipped.
const FLIP_TYPES = [
	'flip-left',
	'flip-right',
	'flip-up',
	'flip-bottom',
	'zoom-in',
	'zoom-out',
	'fade',
];

// Undoes the flipper's Zoom In `scale(1.1)` on the back face.
const ZOOM_IN_BACK_SCALE = '0.9091';

/**
 * Advanced > Visibility Options > Overflow is applied to the outer `.root-*`
 * wrapper, but both flipbox faces are absolutely positioned inside
 * `.eb-flipbox-container` (overflow: hidden), so the wrapper never overflows
 * and long face content is clipped. For "auto" / "scroll", cap each face at
 * the flipper height and let the face itself scroll.
 *
 * `safe center` keeps short content centred as before and stops tall content
 * from overflowing upwards, out of scroll reach.
 *
 * Scroll chaining stays on (no `overscroll-behavior: contain`), so a wheel
 * over a face that cannot scroll further, or has nothing to scroll, still
 * scrolls the page.
 *
 * Once the card is flipped the hidden front face still sits above the back
 * one and takes the wheel, so the back face never scrolls. The front face
 * stops taking pointer events while the card is flipped. The rules key on
 * the `eb-hover-mode` / `eb-click-mode` classes that only the saved markup
 * has, so the editor keeps the front face editable.
 *
 * Zoom In scales the flipper by 1.1 inside a container that clips, which
 * cut the back face's scrollbar and edges. The back face is scaled back to
 * the card's size there.
 *
 * Only whitelisted values are written into the CSS.
 *
 * @param {string} blockId         Block id class.
 * @param {string} wrapperOverflow Value of the wrapperOverflow attribute.
 * @return {string} CSS, or an empty string when no face rule is needed.
 */
export const getFaceOverflowStyle = ( blockId, wrapperOverflow ) => {
	if ( ! FACE_OVERFLOW_VALUES.includes( wrapperOverflow ) ) {
		return '';
	}

	const card = `.eb-flipbox-container.${ blockId }`;
	const hoverFlipped = `${ card }.eb-hover-mode:hover .eb-flipper`;
	const clickFlipped = FLIP_TYPES.map(
		( type ) => `${ card }.eb-click-mode .eb-flipper.${ type }`
	);

	return `
	 ${ card } .eb-flipper .eb-flipbox-front,
	 ${ card } .eb-flipper .eb-flipbox-back {
		 max-height: 100%;
		 overflow-y: ${ wrapperOverflow };
		 align-items: safe center;
		 justify-content: safe center;
	 }
	 ${ [ hoverFlipped, ...clickFlipped ]
			.map( ( flipper ) => `${ flipper } .eb-flipbox-front` )
			.join( ',\n\t ' ) } {
		 pointer-events: none;
	 }
	 ${ hoverFlipped }.zoom-in .eb-flipbox-back,
	 ${ card }.eb-click-mode .eb-flipper.zoom-in .eb-flipbox-back {
		 transform: scale(${ ZOOM_IN_BACK_SCALE });
	 }
	 `;
};
