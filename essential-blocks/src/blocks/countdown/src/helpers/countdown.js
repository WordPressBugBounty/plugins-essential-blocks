/**
 * Countdown maths shared by the frontend runtime (frontend.js) and the
 * editor preview (edit.js), so both show the same time.
 *
 * Pure: no DOM, no globals. Storage and the clock are passed in.
 */

const MINUTE_IN_SECONDS = 60;
const HOUR_IN_SECONDS = 60 * MINUTE_IN_SECONDS;
const DAY_IN_SECONDS = 24 * HOUR_IN_SECONDS;
const HOUR_IN_MILLISECONDS = HOUR_IN_SECONDS * 1000;

/**
 * Whole, non-negative number from a saved or typed value.
 * Empty, non-numeric and negative values are 0.
 *
 * @param {*} value
 * @return {number} The number, or 0.
 */
export const toNonNegativeInt = (value) => {
    const number = parseInt(value, 10);
    return Number.isFinite(number) && number > 0 ? number : 0;
};

/**
 * Non-negative number (decimals kept) from a saved or typed value.
 * Empty, non-numeric and negative values are 0.
 *
 * @param {*} value
 * @return {number} The number, or 0.
 */
export const toNonNegativeFloat = (value) => {
    const number = parseFloat(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
};

/**
 * Sanitises a number field value while typing: keeps an empty field empty,
 * turns anything else into a non-negative number string.
 *
 * @param {*}       value
 * @param {boolean} allowDecimals
 * @return {string} Sanitised field value.
 */
export const sanitizeNumberField = (value, allowDecimals = false) => {
    if (value === "" || value === null || value === undefined) {
        return "";
    }
    return String(
        allowDecimals ? toNonNegativeFloat(value) : toNonNegativeInt(value)
    );
};

/**
 * Seconds left until `end`, rounded like the countdown always has been.
 *
 * @param {number} end Timestamp in ms.
 * @param {number} now Timestamp in ms.
 * @return {number} Seconds left (negative once passed).
 */
export const getSecondsLeft = (end, now) => Math.round((end - now) / 1000);

/**
 * Splits the remaining seconds into the visible units. A hidden unit's time
 * is carried into the next visible smaller unit, so with Days hidden the
 * hours show the full remaining hours (51, not 3).
 *
 * @param {number} secondsLeft
 * @param {Object} visible     { showDays, showHours, showMinutes }
 * @return {{days: number, hours: number, minutes: number, seconds: number}} Values per unit.
 */
export const splitTime = (secondsLeft, visible = {}) => {
    const { showDays = true, showHours = true, showMinutes = true } = visible;
    let rest = secondsLeft > 0 ? Math.floor(secondsLeft) : 0;
    let days = 0;
    let hours = 0;
    let minutes = 0;

    if (showDays) {
        days = Math.floor(rest / DAY_IN_SECONDS);
        rest -= days * DAY_IN_SECONDS;
    }
    if (showHours) {
        hours = Math.floor(rest / HOUR_IN_SECONDS);
        rest -= hours * HOUR_IN_SECONDS;
    }
    if (showMinutes) {
        minutes = Math.floor(rest / MINUTE_IN_SECONDS);
        rest -= minutes * MINUTE_IN_SECONDS;
    }

    return { days, hours, minutes, seconds: rest };
};

/**
 * Two-digit display value ("05"); longer values are kept ("149").
 *
 * @param {number} value
 * @return {string} Display value.
 */
export const formatDigit = (value) => String(value).padStart(2, "0");

/**
 * Evergreen timer state: each visitor's round starts on their first view and
 * is kept in `storage` under `keyPrefix`. A recurring timer starts a new
 * round once `restartAfter` hours have passed since the last round ended,
 * until `hardDeadline` (ms, 0 = never).
 *
 * @param {Object}   options
 * @param {Object}   options.storage      getItem / setItem, e.g. localStorage.
 * @param {string}   options.keyPrefix    Storage key prefix (the blockId).
 * @param {*}        options.hours        Saved hours value.
 * @param {*}        options.minutes      Saved minutes value.
 * @param {boolean}  options.isRecurring
 * @param {*}        options.restartAfter Saved "restart after" hours value.
 * @param {*}        options.hardDeadline Saved final end timestamp (ms).
 * @param {Function} options.now          Clock, returns ms.
 * @return {{getEnd: Function, isFinished: Function}} Timer.
 */
export const createEvergreenTimer = ({
    storage,
    keyPrefix,
    hours,
    minutes,
    isRecurring = false,
    restartAfter = 0,
    hardDeadline = 0,
    now = () => Date.now(),
}) => {
    const intervalKey = keyPrefix + "_evergreen_interval";
    const timeKey = keyPrefix + "_evergreen_time";
    const duration =
        toNonNegativeInt(hours) * HOUR_IN_SECONDS +
        toNonNegativeInt(minutes) * MINUTE_IN_SECONDS;
    const recurringAfter = toNonNegativeFloat(restartAfter) * HOUR_IN_MILLISECONDS;
    const deadline = toNonNegativeInt(hardDeadline);

    const storedInterval = storage.getItem(intervalKey);
    let end = parseInt(storage.getItem(timeKey), 10);

    // A new visitor, or the timer length changed since the last visit.
    if (
        storedInterval === null ||
        !Number.isFinite(end) ||
        storedInterval != duration // eslint-disable-line eqeqeq
    ) {
        end = now() + duration * 1000;
        storage.setItem(intervalKey, duration);
        storage.setItem(timeKey, end);
    }

    // Start a new round once the restart delay after the last end has passed.
    const restartIfDue = (time) => {
        if (
            isRecurring &&
            end + recurringAfter <= time &&
            (!deadline || time < deadline)
        ) {
            end = time + duration * 1000;
            storage.setItem(timeKey, end);
        }
    };

    return {
        // End of the current round at `time`, capped at the final deadline.
        getEnd(time = now()) {
            restartIfDue(time);
            return isRecurring && deadline && deadline < end ? deadline : end;
        },
        // True once no further round can start.
        isFinished(time = now()) {
            return !isRecurring || Boolean(deadline && time >= deadline);
        },
    };
};

/**
 * In-memory stand-in for localStorage, for the editor preview, so previewing
 * an evergreen timer does not change what the same browser sees on the site.
 *
 * @return {{getItem: Function, setItem: Function}} Storage.
 */
export const createMemoryStorage = () => {
    const items = new Map();
    return {
        getItem: (key) => (items.has(key) ? items.get(key) : null),
        setItem: (key, value) => {
            items.set(key, String(value));
        },
    };
};

/**
 * Redirect target for the "Redirect to URL" expire action, or null.
 * Only http(s) and relative URLs are allowed; `javascript:`, `data:` and
 * other schemes are rejected.
 *
 * @param {string} value Saved URL.
 * @param {string} base  Current page URL, to resolve relative URLs.
 * @return {string|null} Absolute URL, or null when not allowed.
 */
export const getSafeRedirectUrl = (value, base) => {
    if (typeof value !== "string" || !value.trim()) {
        return null;
    }
    let url;
    try {
        url = new URL(value.trim(), base);
    } catch (e) {
        return null;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
        return null;
    }
    return url.href;
};

/**
 * Default end time for a new date picker value: `days` from now, on the
 * next whole minute.
 *
 * @param {number} now  Timestamp in ms.
 * @param {number} days
 * @return {number} Timestamp in ms.
 */
export const getDefaultEndTime = (now = Date.now(), days = 7) =>
    Math.ceil(now / 60000) * 60000 + days * DAY_IN_SECONDS * 1000;
