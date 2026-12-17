/**
 * Block Defaults popup state helpers.
 *
 * The popup edits a local copy of every block's defaults. These helpers decide
 * whether the open block differs from what is saved, so Save stays off until
 * the user changed something and a closed popup can drop what was not saved.
 */

/**
 * JSON with object keys sorted, so key order never counts as a change.
 * Keys holding undefined or "" are left out: some controls write "" for an
 * empty value when the panel mounts, which is not a change.
 *
 * @param {*} value Value to serialise.
 * @return {string} JSON with sorted keys.
 */
export const stableStringify = (value) =>
    JSON.stringify(value, (key, item) => {
        if (item === "" && key !== "") {
            return undefined;
        }
        if (item && typeof item === "object" && !Array.isArray(item)) {
            return Object.keys(item)
                .sort()
                .reduce((sorted, name) => {
                    sorted[name] = item[name];
                    return sorted;
                }, {});
        }
        return item;
    });

/**
 * Values the open block starts from: its saved defaults, or, for a block
 * with nothing saved yet, the attribute defaults the panel seeded. Values a
 * control wrote on its own while mounting (see writeModeForEvent) are part of
 * the start, so they never count as a change.
 *
 * @param {Object} saved   Saved defaults of every block (the store).
 * @param {Object} seeded  Defaults the panel seeded, keyed by block.
 * @param {string} block   Open block key.
 * @param {Object} mounted Values written on mount, keyed by block.
 * @return {Object} The baseline values.
 */
export const blockDefaultBaseline = (saved, seeded, block, mounted) => {
    let base = {};
    if (saved && typeof saved === "object" && saved[block]) {
        base = saved[block];
    } else if (seeded && typeof seeded === "object" && seeded[block]) {
        base = seeded[block];
    }
    const written = mounted && typeof mounted === "object" && mounted[block];
    return written ? { ...base, ...written } : base;
};

/**
 * Whether the open block's local values differ from its baseline.
 *
 * @param {Object} local   Local copy of every block's defaults.
 * @param {Object} saved   Saved defaults of every block (the store).
 * @param {Object} seeded  Defaults the panel seeded, keyed by block.
 * @param {string} block   Open block key.
 * @param {Object} mounted Values written on mount, keyed by block.
 * @return {boolean} Whether Save should be on.
 */
export const isBlockDefaultChanged = (local, saved, seeded, block, mounted) => {
    if (!block) {
        return false;
    }
    const current = (local && local[block]) || {};
    return stableStringify(current) !== stableStringify(blockDefaultBaseline(saved, seeded, block, mounted));
};

/**
 * Local copy with `values` written into one block. Pure, so it can run as a
 * state updater: two controls that write in the same render both keep their
 * value (a copy taken from the render dropped the first write).
 *
 * @param {Object} local  Local copy of every block's defaults.
 * @param {string} block  Block key.
 * @param {Object} values Attribute values to write.
 * @return {Object} The new local copy.
 */
export const mergeBlockDefault = (local, block, values) => ({
    ...local,
    [block]: { ...((local && local[block]) || {}), ...values },
});

// Elements that only show or hide controls: a panel header, a dropdown or
// popover toggle (a button with aria-expanded), a tab. Opening one mounts
// controls, and some write a value as they mount (Typography's FontSource,
// imageSize, imagePosition, Post Grid's loadMoreOptions).
const DISCLOSURE = '.components-panel__body-toggle, button[aria-expanded], [role="tab"]';

/**
 * Whether writes after this event are the controls' own (mount) or the user's.
 *
 * A press on a disclosure element starts "mount": what controls write next is
 * them mounting. Any other press, key or input in the controls is the user
 * editing, so later writes are changes.
 *
 * @param {Event} event DOM or React synthetic event from the popup's controls.
 * @return {"mount"|"user"|null} null when the event says nothing.
 */
export const writeModeForEvent = (event) => {
    const target = event && event.target;
    if (!target || typeof target.closest !== "function") {
        return null;
    }
    if (event.type === "input" || event.type === "change") {
        return "user";
    }
    return target.closest(DISCLOSURE) ? "mount" : "user";
};
