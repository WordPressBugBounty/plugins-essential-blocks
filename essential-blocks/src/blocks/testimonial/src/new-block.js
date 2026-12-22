/**
 * Defaults for newly inserted Testimonial blocks only.
 *
 * Changing an attribute default would also change every existing block the
 * next time it is edited, so these values are written to the block instead,
 * once, when a block from the inserter gets its content.
 */
import { useEffect } from "@wordpress/element";
import { useSelect } from "@wordpress/data";

export const NEW_BLOCK_DEFAULTS = {
    // #728: the quote icon goes above the description on mobile.
    quoteStackOnMobile: true,
};

/**
 * Client IDs of blocks inserted from the inserter that have not received
 * the defaults yet: `false` while waiting for the template picker, `true`
 * once the picker was shown. Module scope, because picking a template
 * replaces the block and the edit component can remount.
 */
const pendingBlocks = new Map();

/**
 * Inserter flow: the block mounts without a blockId, BrowseTemplate hides
 * the content (showBlockContent false) for the template picker, then shows
 * it again after a template or "start blank" is chosen. The defaults are
 * written at that last step, so the template's attributes do not replace
 * them. Existing, duplicated and pasted blocks already have a blockId and
 * are left alone.
 *
 * @param {Object}   props
 * @param {string}   props.clientId
 * @param {string}   props.blockId
 * @param {boolean}  props.showBlockContent
 * @param {Function} props.setAttributes
 */
export const useNewBlockDefaults = ( {
    clientId,
    blockId,
    showBlockContent,
    setAttributes,
} ) => {
    const wasJustInserted = useSelect(
        ( select ) =>
            select( "core/block-editor" ).wasBlockJustInserted( clientId ),
        [ clientId ]
    );

    if ( ! blockId && wasJustInserted && ! pendingBlocks.has( clientId ) ) {
        pendingBlocks.set( clientId, false );
    }

    useEffect( () => {
        if ( ! pendingBlocks.has( clientId ) ) {
            return;
        }
        if ( showBlockContent === false ) {
            pendingBlocks.set( clientId, true );
        } else if ( pendingBlocks.get( clientId ) ) {
            pendingBlocks.delete( clientId );
            setAttributes( NEW_BLOCK_DEFAULTS );
        }
    }, [ clientId, showBlockContent ] );
};
