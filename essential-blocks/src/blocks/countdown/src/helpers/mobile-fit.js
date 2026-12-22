/**
 * Narrow-screen sizes for a Countdown row on a phone.
 *
 * Four boxes with 40px+ digits, 18px labels and a 30px gap are wider than a
 * 375px phone screen and the wrapper clips the overflow. These rules go in
 * the mobile CSS only, so desktop output is unchanged, and only for a size
 * with no tablet or mobile value set, in px. Default sizes always get them;
 * larger sizes (such as the template layouts set) get them when three or
 * four boxes share the row. Mirrored for blocks saved before by
 * CountDown::get_mobile_fit_rules() (PHP); both return the same strings.
 */

/**
 * Internal dependencies
 */
import {
    typoPrefix_digits,
    typoPrefix_labels,
    typoPrefix_separator,
} from "../constants/typographyPrefixConstants";
import { boxsSpaceConst } from "../constants/rangeNames";

const isUnset = (value) => value === undefined || value === null || value === "";

/**
 * @param {Object} attributes Block attributes (defaults filled in).
 * @return {string} CSS for the mobile breakpoint.
 */
export const getMobileFitStyles = (attributes) => {
    const {
        blockId,
        flexDirection = "row",
        contentsDirection = "column",
        showSeparator,
    } = attributes;

    // Only the row (grid) layout puts the boxes side by side.
    if (!blockId || !/^[A-Za-z0-9_-]+$/.test(blockId) || flexDirection !== "row") {
        return "";
    }

    // Desktop size in px with no tablet / mobile value, or null.
    const desktopPx = (prefix, isRange, defaultValue) => {
        const key = `${prefix}${isRange ? "Range" : "FontSize"}`;
        if (!isUnset(attributes[`TAB${key}`]) || !isUnset(attributes[`MOB${key}`])) {
            return null;
        }
        const unit = attributes[`${prefix}SizeUnit`];
        if (!isRange && !isUnset(unit) && unit !== "px") {
            return null;
        }
        const value = parseFloat(attributes[key]);
        return Number.isNaN(value) ? defaultValue : value;
    };

    const visible = ["showDays", "showHours", "showMinutes", "showSeconds"].filter(
        (key) => attributes[key] !== false
    ).length;
    const crowded = visible >= 3;
    const separator = !!showSeparator;
    const uppercase = attributes[`${typoPrefix_labels}TextTransform`] === "uppercase";
    const stacked = String(contentsDirection).startsWith("row");

    const box = `.${blockId}.eb-cd-wrapper .eb-cd-inner .box`;
    // [ attribute prefix, is a range, default, phone size, rule ]
    const sizes = [
        [typoPrefix_digits, false, 40, 30, (px) => `${box} span.eb-cd-digit{font-size:${px}px}`],
        [typoPrefix_labels, false, 18, uppercase ? 12 : 14, (px) => `${box} span.eb-cd-label{font-size:${px}px}`],
        // The separator sits in the gap, so a gap with one stays wider.
        [boxsSpaceConst, true, 30, separator ? 16 : 12, (px) => `${box} + .box{margin-left:${px}px}`],
    ];
    if (separator) {
        sizes.push([typoPrefix_separator, false, 44, 24, (px) => `${box} + .box:before{font-size:${px}px}`]);
    }

    let css = "";
    sizes.forEach(([prefix, isRange, defaultValue, phone, rule]) => {
        const desktop = desktopPx(prefix, isRange, defaultValue);
        if (desktop === null || desktop <= phone) {
            return;
        }
        // Default sizes always got the phone size (separator gap excepted).
        const isDefault =
            desktop === defaultValue && !(separator && prefix === boxsSpaceConst);
        if (isDefault || crowded) {
            css += rule(phone);
        }
    });
    // Digit beside label is too wide for four boxes; stack them.
    if (stacked && crowded) {
        css += `${box}{flex-direction:column;align-items:center}`;
    }

    return css;
};
