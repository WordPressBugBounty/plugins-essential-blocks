// Clicks on these keep their own action and do not flip the card.
const INTERACTIVE_SELECTOR =
    "a, button, input, select, textarea, label, summary, [role='button']";

const borderWidth = (style, side) =>
    parseFloat(style[`border${side}Width`]) || 0;

/**
 * Whether a pointer event landed on the target's own scrollbar.
 *
 * offsetX/offsetY are relative to the padding edge; clientWidth/clientHeight
 * exclude the scrollbar, so a point past them (before them in RTL, where the
 * vertical bar sits on the left) and within the bar's width is on the bar.
 * Overlay scrollbars have no width and are caught by the scroll check instead.
 *
 * @param {MouseEvent} event Pointer or click event.
 * @return {boolean} True when the point is on the target's scrollbar.
 */
const isOnScrollbar = (event) => {
    const el = event.target;
    if (!(el instanceof Element) || !el.clientWidth || !el.clientHeight) {
        return false;
    }

    const style = window.getComputedStyle(el);
    const x = event.offsetX;
    const y = event.offsetY;

    const barWidth =
        el.offsetWidth -
        el.clientWidth -
        borderWidth(style, "Left") -
        borderWidth(style, "Right");
    if (barWidth > 0) {
        const onBar =
            "rtl" === style.direction
                ? x < 0 && x >= -barWidth
                : x >= el.clientWidth && x < el.clientWidth + barWidth;
        if (onBar) {
            return true;
        }
    }

    const barHeight =
        el.offsetHeight -
        el.clientHeight -
        borderWidth(style, "Top") -
        borderWidth(style, "Bottom");

    return barHeight > 0 && y >= el.clientHeight && y < el.clientHeight + barHeight;
};

const scrollPositions = (faces) =>
    faces.map((face) => `${face.scrollTop},${face.scrollLeft}`).join("|");

window.addEventListener("DOMContentLoaded", () => {
    const allFlipbox = document.querySelectorAll(".eb-flipbox-container");
    if (allFlipbox.length === 0) return false;

    allFlipbox.forEach((item, index) => {
        let flipMode = item.getAttribute("data-flip-mode");
        let flipType = item.getAttribute("data-flip-type");
        let flipMouseLeave = item.getAttribute("data-flip-mouseleave");
        let flipper = item.querySelector(".eb-flipper");

        // flip on click
        if (flipper && "click" === flipMode) {
            const faces = Array.from(
                flipper.querySelectorAll(".eb-flipbox-front, .eb-flipbox-back")
            );
            // State of the press that ends in the next click.
            let pressOnScrollbar = false;
            let scrollAtPress = null;

            flipper.addEventListener("pointerdown", function (event) {
                pressOnScrollbar = isOnScrollbar(event);
                scrollAtPress = scrollPositions(faces);
            });

            flipper.addEventListener("click", function (event) {
                // A scrollbar press, or a press during which a face scrolled
                // (thumb drag, track click, overlay scrollbar), is scrolling.
                const scrolled =
                    pressOnScrollbar ||
                    isOnScrollbar(event) ||
                    (null !== scrollAtPress &&
                        scrollAtPress !== scrollPositions(faces));
                pressOnScrollbar = false;
                scrollAtPress = null;

                if (scrolled) {
                    return;
                }

                const control =
                    event.target instanceof Element
                        ? event.target.closest(INTERACTIVE_SELECTOR)
                        : null;
                if (control && flipper.contains(control)) {
                    return;
                }

                if (flipper.classList.contains(flipType)) {
                    flipper.classList.remove(flipType);
                } else {
                    flipper.classList.add(flipType);
                }
            });

            // use mouse leave event
            if ("true" === flipMouseLeave) {
                flipper.addEventListener("mouseleave", function (event) {
                    if (flipper.classList.contains(flipType)) {
                        flipper.classList.remove(flipType);
                    }
                });
            }
        }
    });
});
