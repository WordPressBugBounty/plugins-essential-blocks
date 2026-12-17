/**
 * Labels for the status and plan filters shared by the Blocks and
 * Extensions tabs. Functions so translations resolve at render time.
 */
/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";

export const STATUS_LABELS = {
    all: () => __("All", "essential-blocks"),
    enabled: () => __("Enabled", "essential-blocks"),
    disabled: () => __("Disabled", "essential-blocks"),
    locked: () => __("Locked", "essential-blocks"),
};

/**
 * Status filter values. "Locked" (Pro items while Pro is inactive) is its
 * own filter, so "Disabled" only counts items the user switched off.
 *
 * @param {boolean} hasLocked Whether any item is locked.
 * @return {string[]} Filter values.
 */
export const statusValues = (hasLocked) =>
    hasLocked ? ["all", "enabled", "disabled", "locked"] : ["all", "enabled", "disabled"];

/**
 * @param {boolean} locked  Item needs Pro, which is inactive.
 * @param {boolean} enabled Item is switched on.
 * @param {string}  value   Status filter value.
 * @return {boolean} Whether the item matches the filter.
 */
export const matchesStatus = (locked, enabled, value) => {
    switch (value) {
        case "enabled":
            return !locked && enabled;
        case "disabled":
            return !locked && !enabled;
        case "locked":
            return locked;
        default:
            return true;
    }
};

export const TIER_LABELS = {
    all: () => __("All", "essential-blocks"),
    free: () => __("Free", "essential-blocks"),
    pro: () => __("Pro", "essential-blocks"),
};
