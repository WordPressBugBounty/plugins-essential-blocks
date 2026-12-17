import { useEffect } from "@wordpress/element";

/**
 * Calls `onEscape` when Escape is pressed while `active` (an open modal).
 *
 * @param {boolean}  active
 * @param {Function} onEscape
 */
export default function useEscape(active, onEscape) {
    useEffect(() => {
        if (!active) {
            return undefined;
        }
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                onEscape();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [active, onEscape]);
}
