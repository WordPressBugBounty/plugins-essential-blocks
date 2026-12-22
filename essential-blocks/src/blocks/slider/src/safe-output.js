/**
 * Slider frontend: content links and slide text.
 */

const LINK_PROTOCOLS = ["http:", "https:", "mailto:", "tel:"];

/**
 * Resolve a link against the page and return it only for http(s), mailto
 * and tel, the same rule the Parallax Slider uses.
 *
 * @param {string|null} raw      Link from saved markup or attributes.
 * @param {string}      fallback Returned when the link is empty or not allowed.
 * @return {string} Absolute URL or the fallback.
 */
export function getSafeLinkUrl(raw, fallback = "") {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) {
        return fallback;
    }
    try {
        const url = new URL(value, window.location.href);
        return LINK_PROTOCOLS.includes(url.protocol) ? url.href : fallback;
    } catch (e) {
        return fallback;
    }
}

// Handle content link clicks for v2+ versions
export function handleContentLinkClick(event) {
    const contentElement = event.currentTarget;
    const contentLink = getSafeLinkUrl(contentElement.getAttribute('data-content-link'));
    const contentTarget = contentElement.getAttribute('data-content-target');

    // Only handle if we have a content link and the click wasn't on a button
    if (contentLink && !event.target.closest('.eb-slider-button-wrapper')) {
        event.preventDefault();

        if (contentTarget === '_blank') {
            window.open(contentLink, '_blank', 'noopener,noreferrer');
        } else {
            window.location.href = contentLink;
        }
    }
}

// Inline formatting a slide title, subtitle or button text may carry.
const TEXT_TAGS = new Set([
    "a", "abbr", "b", "br", "code", "del", "em", "i", "ins", "kbd", "mark",
    "s", "small", "span", "strike", "strong", "sub", "sup", "u",
]);
// Removed together with their content.
const DROP_WITH_CONTENT = new Set([
    "script", "style", "template", "noscript", "iframe", "object", "embed",
    "svg", "math", "textarea", "select", "title",
]);

const cleanTextNode = (doc, node) => {
    Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
            return; // Text.
        }
        if (child.nodeType !== 1) {
            child.remove(); // Comments and the like.
            return;
        }
        const tag = child.localName.toLowerCase();
        if (DROP_WITH_CONTENT.has(tag)) {
            child.remove();
            return;
        }
        cleanTextNode(doc, child);
        if (!TEXT_TAGS.has(tag)) {
            // Keep the text, drop the element.
            child.replaceWith(...Array.from(child.childNodes));
            return;
        }
        Array.from(child.attributes).forEach((attr) => {
            const name = attr.name.toLowerCase();
            let keep = name === "class" || name === "style";
            if (tag === "a" && (name === "target" || name === "rel")) {
                keep = true;
            }
            if (tag === "a" && name === "href") {
                keep = getSafeLinkUrl(attr.value) !== "";
            }
            if (name === "style" && /expression\s*\(|javascript:|url\s*\(/i.test(attr.value)) {
                keep = false;
            }
            if (!keep) {
                child.removeAttribute(attr.name);
            }
        });
    });
};

/**
 * Keep only inline formatting in slide text (titles, subtitles, button
 * labels) read from saved markup. Parsed in an inert document.
 *
 * @param {string} html Slide text.
 * @return {string} Text with only allowed inline elements.
 */
export function sanitizeSlideHTML(html) {
    if (!html || typeof html !== "string") {
        return "";
    }
    if (!/[<&]/.test(html)) {
        return html;
    }
    const doc = new DOMParser().parseFromString(
        `<!DOCTYPE html><html><body>${html}</body></html>`,
        "text/html",
    );
    cleanTextNode(doc, doc.body);
    return doc.body.innerHTML;
}
