/**
 * Keeps the Accordion's accordionLists attribute in step with its Accordion
 * Item blocks.
 *
 * accordionLists drives the "Individual Accordion Item" sidebar, which is the
 * only place an item can be deleted (items are locked by templateLock
 * "insert"), and each item reads its own entry by itemId for data-clickable,
 * prefix/suffix and image settings. An item block without an entry renders
 * as a blank row and can't be removed. Deletion maps sidebar row n to inner
 * block n, so the list must also follow the block order.
 */
/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";

const toId = (value) => {
    const id = parseInt(value, 10);
    return Number.isFinite(id) && id > 0 ? id : 0;
};

/**
 * A new sidebar entry for item `id`, seeded from the item block's own
 * attributes where it has them.
 *
 * @param {number} id
 * @param {Object} attrs    Accordion Item block attributes.
 * @param {string} imageUrl Placeholder image for the image accordion type.
 * @return {Object} accordionLists entry.
 */
export const buildAccordionListEntry = (id, attrs = {}, imageUrl = "") => ({
    id,
    title:
        attrs.title ||
        sprintf(
            /* translators: %d: accordion item number */
            __("Accordion title %d", "essential-blocks"),
            id,
        ),
    clickable: !!attrs.clickable,
    titlePrefixType: attrs.titlePrefixType || "none",
    titlePrefixIcon:
        attrs.titlePrefixIcon || "dashicon dashicons dashicons-admin-users",
    titlePrefixText: attrs.titlePrefixText || "Prefix",
    titlePrefixColor: attrs.titlePrefixColor || "",
    titlePrefixBGColor: attrs.titlePrefixBGColor || "",
    titlePrefixImgUrl: attrs.titlePrefixImgUrl || "",
    titlePrefixImgId: attrs.titlePrefixImgId || "",
    titlePrefixImgAlt: attrs.titlePrefixImgAlt || "",
    titleSuffixType: attrs.titleSuffixType || "none",
    titleSuffixIcon:
        attrs.titleSuffixIcon || "dashicon dashicons dashicons-admin-site",
    titleSuffixIconColor: attrs.titleSuffixIconColor || "",
    titleSuffixBgColor: attrs.titleSuffixBgColor || "",
    titleSuffixText: attrs.titleSuffixText || "Suffix",
    titleSuffixImgUrl: attrs.titleSuffixImgUrl || "",
    titleSuffixImgId: attrs.titleSuffixImgId || "",
    titleSuffixImgAlt: attrs.titleSuffixImgAlt || "",
    accordionColor: attrs.accordionColor || "",
    titleColor: attrs.titleColor || "",
    iconColor: attrs.iconColor || "",
    imageUrl: attrs.imageUrl || imageUrl,
    imageId: attrs.imageId || "",
    imageAlt: attrs.imageAlt || "",
    isBlockSelected: false,
});

/**
 * Works out what has to change so every item block has exactly one entry,
 * in block order.
 *
 * Existing entries are reused as the same objects (matched by id), so their
 * settings are kept. Entries with no block are dropped. A block with a
 * missing or duplicate itemId gets a fresh one. Empty lists and legacy
 * id-only lists are left to the mount effect in edit.js.
 *
 * @param {Array}  innerBlocks    Accordion Item blocks, in order.
 * @param {Array}  accordionLists Current accordionLists attribute.
 * @param {number} nextItemId     Current nextItemId attribute.
 * @param {string} imageUrl       Placeholder image for new entries.
 * @return {Object|null} null when nothing differs; otherwise the attributes to
 *         set (accordionLists and accordionChildCount only when the list
 *         changed, nextItemId when it must rise) and itemIdFixes, a list of
 *         { clientId, itemId } to write on item blocks.
 */
export const reconcileAccordionLists = (
    innerBlocks,
    accordionLists,
    nextItemId,
    imageUrl = "",
) => {
    if (!Array.isArray(innerBlocks) || innerBlocks.length === 0) {
        return null;
    }
    if (!Array.isArray(accordionLists) || accordionLists.length === 0) {
        return null;
    }
    const isLegacy = accordionLists.every(
        (item) => item && Object.keys(item).length === 1 && "id" in item,
    );
    if (isLegacy) {
        return null;
    }

    const byId = new Map();
    accordionLists.forEach((item) => {
        const id = toId(item?.id);
        if (id && !byId.has(id)) {
            byId.set(id, item);
        }
    });

    let maxId = Math.max(
        0,
        ...innerBlocks.map((b) => toId(b?.attributes?.itemId)),
        ...byId.keys(),
    );
    const seen = new Set();
    const itemIdFixes = [];

    const lists = innerBlocks.map((b) => {
        let id = toId(b?.attributes?.itemId);
        if (!id || seen.has(id)) {
            maxId += 1;
            id = maxId;
            itemIdFixes.push({ clientId: b.clientId, itemId: id });
        }
        seen.add(id);
        return byId.get(id) || buildAccordionListEntry(id, b.attributes, imageUrl);
    });

    const listChanged =
        lists.length !== accordionLists.length ||
        lists.some((item, index) => item !== accordionLists[index]);
    const currentNext = toId(nextItemId) || 1;
    const next = Math.max(currentNext, maxId + 1);

    if (!listChanged && next === currentNext && itemIdFixes.length === 0) {
        return null;
    }

    const result = { itemIdFixes };
    if (listChanged) {
        result.accordionLists = lists;
        result.accordionChildCount = lists.length;
    }
    if (next !== currentNext) {
        result.nextItemId = next;
    }
    return result;
};
