/**
 * WordPress dependencies
 */
import { useEffect, useState, useRef } from "@wordpress/element";
import { doAction, applyFilters } from "@wordpress/hooks";
import { useSelect, useRegistry } from '@wordpress/data';
import { useBlockEditContext } from "@wordpress/block-editor";

import { softMinifyCssStrings } from "../helpers/miniHelperFuncs"
import { queueGeneratedStyles, hasQueuedGeneratedStyles } from "./generatedStylesSync";

/*
 * NOTE: a `sanitizeCssUndefined` helper used to run `.replace(/undefined/g, '')` over the CSS
 * on its way into `blockMeta`. It ran on the persisted styles only, never on the <style> tag
 * rendered below, so the editor and the frontend ended up with different CSS.
 *
 * A block whose id legitimately contained that substring — e.g. "undefined-zrnk5", produced by
 * a `duplicateBlockIdFix` call passing the pre-rename `BLOCK_PREFIX` key — had its *selectors*
 * rewritten to ".-zrnk5" on save while the markup still carried class="undefined-zrnk5". Every
 * configured style silently stopped applying on the frontend while still looking correct in the
 * editor.
 *
 * Stray `undefined` tokens in property *values* are already dropped by
 * `removeEmptyCSSProperties` inside `softMinifyCssStrings`, which runs on both paths. Persisted
 * CSS must stay byte-identical to what the editor renders.
 */

export const StyleComponent = (props) => {
    const {
        attributes,
        setAttributes,
        desktopAllStyles,
        tabAllStyles,
        mobileAllStyles,
        editorDesktopStyles,
        editorTabStyles,
        editorMobileStyles,
        blockName,
        ...otherProps
    } = props;

    const {
        blockMeta,
    } = attributes

    const [styleObject, setStyleObject] = useState();
    const [didMount, setDidMount] = useState(false);
    const registry = useRegistry();
    const { clientId } = useBlockEditContext();
    // The first blockMeta sync after mount is batched across blocks.
    const isMountSync = useRef(true);

    // Set All Style in "styleObject"
    useEffect(() => {
        const styles = {
            desktop: desktopAllStyles,
            tab: tabAllStyles,
            mobile: mobileAllStyles,
            editorDesktop: editorDesktopStyles,
            editorTab: editorTabStyles,
            editorMobile: editorMobileStyles
        }
        setStyleObject(applyFilters(`eb-style-object_${blockName.replace(/\//g, '_')}`, styles, attributes, setAttributes))
        setDidMount(true)
    }, [
        attributes,
        desktopAllStyles,
        tabAllStyles,
        mobileAllStyles,
        editorDesktopStyles,
        editorTabStyles,
        editorMobileStyles
    ]);

    // Set All Style in "blockMeta" Attribute
    useEffect(() => {
        if (styleObject) {
            const dbStyles = {
                desktop: softMinifyCssStrings(styleObject.desktop),
                tab: softMinifyCssStrings(styleObject.tab),
                mobile: softMinifyCssStrings(styleObject.mobile)
            }
            if (JSON.stringify(blockMeta) !== JSON.stringify(dbStyles)) {
                if (isMountSync.current || hasQueuedGeneratedStyles(registry, clientId)) {
                    queueGeneratedStyles(registry, clientId, { blockMeta: dbStyles }, setAttributes);
                } else {
                    setAttributes({ blockMeta: dbStyles });
                }
            }
            isMountSync.current = false;
        }
    }, [styleObject])

    return (
        <style>
            {didMount && `
				${softMinifyCssStrings(styleObject.editorDesktop ? styleObject.editorDesktop : styleObject.desktop)}

				@media all and (max-width: ${EssentialBlocksLocalize?.responsiveBreakpoints?.tablet}px) {
					/* tabcssStart */
					${softMinifyCssStrings(styleObject.editorTab ? styleObject.editorTab : styleObject.tab)}
					/* tabcssEnd */
				}

				@media all and (max-width: ${EssentialBlocksLocalize?.responsiveBreakpoints?.mobile}px) {
					/* mobcssStart */
					${softMinifyCssStrings(styleObject.editorMobile ? styleObject.editorMobile : styleObject.mobile)}
					/* mobcssEnd */
				}
			`}
        </style>
    )
}
