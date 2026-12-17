import { sanitizeURL } from "@essential-blocks/controls";

/**
 * Index of the item that is active on load.
 * Mirrors EA: when several items are flagged active, the last one wins.
 * Returns -1 when no item is flagged (nothing shown in the center).
 *
 * @param {Array} items Circle items.
 * @return {number} Active index or -1.
 */
export const getActiveIndex = (items = []) => {
    let active = -1;
    items.forEach((item, index) => {
        if (item?.isActive) {
            active = index;
        }
    });
    return active;
};

/**
 * Safe href for a linked item, or "" when the link is off or invalid.
 * sanitizeURL() turns a rejected URL (javascript:, junk) into "#"; such an
 * item is saved without a link instead of a dead anchor.
 *
 * @param {Object} item Circle item.
 * @return {string} URL or "".
 */
export const getItemLink = (item) => {
    if (!item?.linkOn || !item.link) {
        return "";
    }
    const url = sanitizeURL(item.link);
    return url === "#" && item.link.trim() !== "#" ? "" : url;
};

const TITLE_TAG_WHITELIST = ["h1", "h2", "h3", "h4", "h5", "h6", "p"];
export const getTitleTag = (tag) =>
    TITLE_TAG_WHITELIST.includes(tag) ? tag : "h2";

export const supportsRotation = (preset) => preset !== "preset-2";
export const supportsAutoplay = (preset) =>
    preset === "preset-1" || preset === "preset-2";
// EA hides the event selector while autoplay is on, except on presets 3 & 4.
export const showEventControl = (preset, autoplay) =>
    !autoplay || preset === "preset-3" || preset === "preset-4";

export const getWrapperClasses = (attributes) => {
    const {
        blockId,
        preset,
        event,
        rotate,
        pauseRotateOnHover,
        desktopViewMobile,
    } = attributes;

    const classes = [
        "eb-interactive-circle-wrapper",
        blockId,
        `eb-ic-${preset}`,
        `eb-ic-event-${event}`,
        desktopViewMobile ? "eb-ic-desktop-view" : "eb-ic-responsive-view",
    ];

    if (rotate && supportsRotation(preset)) {
        classes.push("eb-ic-rotate");
        if (pauseRotateOnHover) {
            classes.push("eb-ic-pause-rotate");
        }
    }

    return classes.filter(Boolean).join(" ");
};
