/**
 * Dashboard theme preference: "light" or "dark".
 * With no saved choice (or any other stored value, including the earlier
 * "system"), the OS setting (prefers-color-scheme) decides. views/admin.php carries an inline copy of the read step so the
 * theme is applied before first paint; keep the two in sync.
 *
 * The preference lives in localStorage only (per viewer, no backend).
 * The theme is written to `data-eb-theme` on <body>, the dashboard wrapper
 * and any portaled dashboard surface (`.eb-dash-portal`).
 */
const THEME_STORAGE_KEY = "eb-dashboard-theme";

const WRAPPER_SELECTOR = ".eb-settings-wrap";
const PORTAL_SELECTOR = ".eb-dash-portal";

export const PREFERENCES = ["light", "dark"];

const listeners = new Set();
// Fallback when localStorage is unavailable: keep the choice for this page.
let memoryPreference = null;

const DARK_QUERY = "(prefers-color-scheme: dark)";

const osTheme = () =>
    window.matchMedia && window.matchMedia(DARK_QUERY).matches ? "dark" : "light";

const normalize = (value) =>
    PREFERENCES.includes(value) ? value : "light";

/**
 * Saved choice: "light" | "dark", or null when none is saved.
 *
 * @return {?string} Saved preference.
 */
const getSavedPreference = () => {
    try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        return PREFERENCES.includes(stored) ? stored : null;
    } catch (e) {
        return memoryPreference;
    }
};

/**
 * Preference: the saved choice, else the OS setting.
 *
 * @return {string} Preference.
 */
export const getThemePreference = () => getSavedPreference() || osTheme();

/**
 * Theme shown: "light" | "dark".
 *
 * @return {string} Resolved theme.
 */
export const getResolvedTheme = getThemePreference;

// Back-compat alias: the resolved theme.
export const getTheme = getResolvedTheme;

const applyTheme = (theme) => {
    // body carries it too so page-level rules (#wpcontent background) can follow.
    document.body.setAttribute("data-eb-theme", theme);
    document
        .querySelectorAll(`${WRAPPER_SELECTOR}, ${PORTAL_SELECTOR}`)
        .forEach((el) => el.setAttribute("data-eb-theme", theme));
};

const notify = () => {
    const resolved = getResolvedTheme();
    applyTheme(resolved);
    const preference = getThemePreference();
    listeners.forEach((listener) => listener(resolved, preference));
};

/**
 * Persist a preference and apply it.
 *
 * @param {string} preference "light" | "dark".
 */
export const setTheme = (preference) => {
    const next = normalize(preference);
    try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch (e) {
        memoryPreference = next;
    }
    notify();
};

/**
 * @param {Function} listener Called with (resolved, preference).
 * @return {Function} Unsubscribe.
 */
export const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

/**
 * Apply the stored theme. Call once, before the React root renders.
 */
export const initTheme = () => {
    applyTheme(getResolvedTheme());

    // Keep multiple open dashboard tabs in sync.
    window.addEventListener("storage", (event) => {
        if (event.key === THEME_STORAGE_KEY) {
            notify();
        }
    });

    // Follow OS changes until the user picks a theme.
    const media = window.matchMedia && window.matchMedia(DARK_QUERY);
    if (media && media.addEventListener) {
        media.addEventListener("change", () => {
            if (!getSavedPreference()) {
                notify();
            }
        });
    }
};
