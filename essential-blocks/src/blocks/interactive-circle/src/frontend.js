/**
 * Interactive Circle — frontend behaviour.
 *
 * Feature parity with the EA widget: click/hover activation, autoplay that
 * waits after user interaction, and a one-shot entry animation when the block
 * scrolls into view. Vanilla JS, scoped per block instance.
 */
import domReady from "@wordpress/dom-ready";

const AUTOPLAY_SWITCH_DELAY = 300;
const AUTOPLAY_USER_PAUSE = 5000;

const prefersReducedMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initCircle(wrapper) {
    if (wrapper.dataset.ebIcInit === "1") {
        return;
    }
    wrapper.dataset.ebIcInit = "1";

    const inner = wrapper.querySelector(".eb-ic-inner");
    if (!inner) {
        return;
    }
    // Tabs and panels are separate lists (a tablist may only own tabs).
    const buttons = Array.from(inner.querySelectorAll(".eb-ic-tabs > .eb-ic-item > .eb-ic-btn"));
    if (!buttons.length) {
        return;
    }
    const panels = buttons.map((btn) => {
        const id = btn.getAttribute("aria-controls");
        return id ? document.getElementById(id) : null;
    });

    const eventType = wrapper.dataset.event === "hover" ? "hover" : "click";
    let lastUserInteraction = 0;
    // Autoplay's pending switch; a visitor's choice cancels it.
    let switchTimer = null;
    const markUserInteraction = () => {
        lastUserInteraction = Date.now();
        window.clearTimeout(switchTimer);
    };

    const getActiveIndex = () => buttons.findIndex((btn) => btn && btn.classList.contains("active"));

    const activate = (index, { focus = false } = {}) => {
        buttons.forEach((btn, i) => {
            if (!btn) return;
            const isActive = i === index;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", isActive ? "true" : "false");
            btn.setAttribute("tabindex", isActive ? "0" : "-1");
        });
        panels.forEach((panel, i) => {
            if (panel) panel.classList.toggle("active", i === index);
        });
        if (focus && buttons[index]) {
            buttons[index].focus();
        }
    };

    // EA parity: if several items are flagged active, only the last one stays active.
    const flagged = buttons.reduce((acc, btn, i) => (btn && btn.classList.contains("active") ? i : acc), -1);
    if (flagged !== -1) {
        activate(flagged);
    } else {
        // Nothing active: keep the first item tabbable for keyboard users.
        buttons.forEach((btn, i) => btn && btn.setAttribute("tabindex", i === 0 ? "0" : "-1"));
    }

    const onUserActivate = (index) => {
        markUserInteraction();
        if (getActiveIndex() !== index) {
            activate(index);
        }
    };

    buttons.forEach((btn, index) => {
        if (!btn) return;

        if (eventType === "hover") {
            btn.addEventListener("mouseenter", () => onUserActivate(index));
            btn.addEventListener("focus", () => onUserActivate(index));
        } else {
            btn.addEventListener("click", () => onUserActivate(index));
        }

        btn.addEventListener("keydown", (e) => {
            const count = buttons.length;
            let target = null;

            switch (e.key) {
                case "Enter":
                case " ":
                    e.preventDefault();
                    // Linked items: Enter follows the link (same as a click).
                    if (e.key === "Enter" && btn.matches("a[href]")) {
                        btn.click();
                        return;
                    }
                    onUserActivate(index);
                    return;
                case "ArrowRight":
                case "ArrowDown":
                    target = (index + 1) % count;
                    break;
                case "ArrowLeft":
                case "ArrowUp":
                    target = (index - 1 + count) % count;
                    break;
                case "Home":
                    target = 0;
                    break;
                case "End":
                    target = count - 1;
                    break;
                default:
                    return;
            }

            e.preventDefault();
            markUserInteraction();
            activate(target, { focus: true });
        });
    });

    // Autoplay (presets 1 & 2 only — enforced in save via data-autoplay).
    if (wrapper.dataset.autoplay === "1" && buttons.length > 1 && !prefersReducedMotion()) {
        const interval = Math.max(parseInt(wrapper.dataset.autoplayInterval, 10) || 2000, 500);

        const timer = window.setInterval(() => {
            if (!document.body.contains(wrapper)) {
                window.clearInterval(timer);
                window.clearTimeout(switchTimer);
                return;
            }
            // Wait after the visitor interacts before taking over again.
            if (Date.now() - lastUserInteraction < AUTOPLAY_USER_PAUSE) {
                return;
            }
            const current = getActiveIndex();
            const next = (current + 1) % buttons.length;
            switchTimer = window.setTimeout(() => activate(next), AUTOPLAY_SWITCH_DELAY);
        }, interval);
    }

    // Entry animation, once, when the circle scrolls into view.
    const animation = wrapper.dataset.animation;
    if (animation && animation !== "0" && !prefersReducedMotion()) {
        const animClass = `eb-ic-animation-${animation}`;
        if ("IntersectionObserver" in window) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            wrapper.classList.add(animClass);
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.2 }
            );
            observer.observe(wrapper);
        } else {
            wrapper.classList.add(animClass);
        }
    }
}

domReady(() => {
    document
        .querySelectorAll(".eb-interactive-circle-wrapper")
        .forEach((wrapper) => initCircle(wrapper));
});
