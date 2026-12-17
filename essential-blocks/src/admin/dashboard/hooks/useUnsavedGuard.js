/**
 * Unsaved-changes guard for dashboard forms.
 *
 * While `isDirty`:
 * - reloading or closing the page shows the browser's native leave prompt;
 * - plain left clicks on links to another dashboard tab are caught in the
 *   capture phase (before React's handlers) and confirmed first. Modified
 *   and middle clicks open a new browser tab and are left alone;
 * - browser Back/Forward to another dashboard tab is caught before the
 *   shell switches tabs (the shell's popstate handler calls
 *   `blockPopState()` first): the URL is put back and the same dialog
 *   asks first.
 *
 * Forms may also use `drafts` to keep their edits for the page session.
 * No listener stays attached while the form is clean.
 */

/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import { useEffect, useRef } from "@wordpress/element";

/**
 * Internal dependencies
 */
import { useConfirm } from "../components/ui/ConfirmDialog";
import { navigateToTab } from "../routing";

// Page-session only: no storage, no eb_settings write.
const draftStore = new Map();

export const drafts = {
    get: (key) => draftStore.get(key),
    set: (key, value) => draftStore.set(key, value),
    clear: (key) => draftStore.delete(key),
};

// Back/Forward guards of the dirty forms on screen.
const popGuards = new Set();

/**
 * Called by the shell's popstate handler before it switches tabs. A window
 * listener of our own would run after the shell's (registration order), by
 * which time the form, and its guard, have unmounted.
 *
 * @param {PopStateEvent} event The popstate event.
 * @return {boolean} True when a dirty form kept the user on its tab.
 */
export const blockPopState = (event) => {
    for (const guard of popGuards) {
        if (guard(event)) {
            return true;
        }
    }
    return false;
};

const currentTab = () =>
    new URLSearchParams(window.location.search).get("tab") || "general";

// Dashboard tab a link points to, or null for anything else.
const targetTab = (anchor) => {
    try {
        const url = new URL(anchor.href, window.location.href);
        if (
            url.origin !== window.location.origin ||
            url.searchParams.get("page") !== "essential-blocks"
        ) {
            return null;
        }
        return url.searchParams.get("tab") || "general";
    } catch (e) {
        return null;
    }
};

/**
 * @param {boolean}  isDirty             Form has unsaved changes.
 * @param {Object}   opts
 * @param {string}   opts.message        Dialog body (translated).
 * @param {Function} opts.onConfirmLeave Called before leaving (mark clean).
 */
export default function useUnsavedGuard(isDirty, opts = {}) {
    const confirm = useConfirm();
    const optsRef = useRef(opts);
    optsRef.current = opts;

    useEffect(() => {
        if (!isDirty) {
            return undefined;
        }

        const onBeforeUnload = (event) => {
            event.preventDefault();
            event.returnValue = "";
        };

        const askToLeave = () =>
            confirm({
                title: __("Leave without saving?", "essential-blocks"),
                message: optsRef.current.message,
                confirmLabel: __("Leave", "essential-blocks"),
                cancelLabel: __("Stay", "essential-blocks"),
            });

        const leaveTo = (href) => {
            optsRef.current.onConfirmLeave?.();
            const url = new URL(href, window.location.href);
            const navOpts = {};
            ["section", "focus"].forEach((param) => {
                if (url.searchParams.get(param)) {
                    navOpts[param] = url.searchParams.get(param);
                }
            });
            navigateToTab(url.searchParams.get("tab") || "general", navOpts);
        };

        // Where the form lives; Back/Forward is undone to here while asking.
        const stayTab = currentTab();
        const stayUrl = window.location.href;
        const stayState = window.history.state;
        let asking = false;

        // Only the browser's own Back/Forward is trusted: navigateToTab()
        // dispatches an untrusted popstate after a link was already
        // confirmed, and that one must pass.
        const onPopState = (event) => {
            if (!event.isTrusted || currentTab() === stayTab) {
                return false;
            }
            const leaveUrl = window.location.href;
            window.history.pushState(stayState, "", stayUrl);
            if (!asking) {
                asking = true;
                askToLeave().then((leave) => {
                    asking = false;
                    if (leave) {
                        leaveTo(leaveUrl);
                    }
                });
            }
            return true;
        };

        const onClick = (event) => {
            if (
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }
            const anchor = event.target.closest?.("a[href]");
            if (!anchor || (anchor.target && anchor.target !== "_self")) {
                return;
            }
            const tab = targetTab(anchor);
            if (!tab || tab === currentTab()) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            askToLeave().then((leave) => {
                if (leave) {
                    leaveTo(anchor.href);
                }
            });
        };

        window.addEventListener("beforeunload", onBeforeUnload);
        popGuards.add(onPopState);
        document.addEventListener("click", onClick, true);
        return () => {
            window.removeEventListener("beforeunload", onBeforeUnload);
            popGuards.delete(onPopState);
            document.removeEventListener("click", onClick, true);
        };
    }, [isDirty, confirm]);
}
