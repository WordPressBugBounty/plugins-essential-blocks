/**
 * Conversion between saved timestamps and DateTimePicker values.
 *
 * The picker is given and returns a timezone-less string. Every
 * DateTimePicker version shows such a string as is, so it always shows the
 * site-timezone wall clock built here, and the value it returns is read back
 * in the site timezone. A Date passed instead is shown in the site timezone
 * by newer pickers and in the browser timezone by older ones, and the
 * returned string was parsed in the browser timezone: the saved time moved
 * by the gap between the two on every change.
 */

/**
 * WordPress dependencies
 */
import { date, getDate } from "@wordpress/date";

const PICKER_FORMAT = "Y-m-d\\TH:i:s";

/**
 * Timestamp (ms) for a value returned by DateTimePicker.
 *
 * @param {string} value Timezone-less date string, in site time.
 * @return {number|undefined} Timestamp in ms, undefined when empty.
 */
export const pickerValueToTimestamp = (value) => {
    if (!value) {
        return undefined;
    }
    const timestamp = getDate(value).getTime();
    return Number.isFinite(timestamp) ? timestamp : undefined;
};

/**
 * DateTimePicker `currentDate` for a saved timestamp.
 *
 * @param {number} timestamp Timestamp in ms.
 * @return {string} Timezone-less date string, in site time.
 */
export const timestampToPickerValue = (timestamp) =>
    date(PICKER_FORMAT, new Date(timestamp));
