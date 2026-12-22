/**
 * SVG Icon Support Helper Functions
 */
/**
 * Internal dependencies
 */
import { sanitizeSVG, sanitizeIconValue as sanitizeIconClass } from "./EBSanitization";

/**
 * Escape a value for use inside a double-quoted HTML attribute.
 *
 * @param {string} value
 * @return {string} Escaped value.
 */
const escapeAttr = (value) =>
    String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

/**
 * Only fetch icons over http(s), resolved against the current page.
 *
 * @param {string} svgUrl
 * @return {string} - Absolute URL, or '' when the URL is not http(s)
 */
const resolveSvgUrl = (svgUrl) => {
    try {
        const base = typeof window !== "undefined" ? window.location.href : undefined;
        const url = new URL(svgUrl, base);
        return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch (e) {
        return "";
    }
};

/**
 * Check if a value is an SVG URL
 * @param {string} value - The value to check
 * @returns {boolean} - True if the value is an SVG URL
 */
export const isSvgIconValue = (value) => {
    if (!value || typeof value !== "string") return false;
    try {
        const hasSvgExt = /\.svg(\?|#|$)/i.test(value);
        return hasSvgExt;
    } catch (e) {
        return false;
    }
};

/**
 * Check if a string contains inline SVG markup
 * @param {string} value - The value to check
 * @returns {boolean} - True if the value contains inline SVG markup
 */
export const isInlineSvgMarkup = (value) => {
    return typeof value === "string" && /<svg[\s\S]*<\/svg>/i.test(value);
};

/**
 * Fetch SVG file and return sanitized inline SVG markup
 * @param {string} svgUrl - The SVG URL to fetch
 * @returns {Promise<string>} - The sanitized SVG markup
 */
export const fetchSvgAsHTML = async (svgUrl) => {
    if (!isSvgIconValue(svgUrl)) return "";
    const url = resolveSvgUrl(svgUrl);
    if (!url) return "";
    try {
        const res = await fetch(url, { credentials: "omit" });
        if (!res.ok) return "";
        const raw = await res.text();
        // Ensure we only inline the <svg ...>...</svg> fragment
        const match = raw.match(/<svg[\s\S]*?<\/svg>/i);
        const svgOnly = match ? match[0] : raw;

        return sanitizeSVG(svgOnly, { sourceUrl: url });
    } catch (e) {
        return "";
    }
};

/**
 * Function to load SVG icons from URLs
 * @param {HTMLElement} container - The container element to search for SVG icons
 */
export const loadSvgIcons = async (container) => {
    const svgElements = container.querySelectorAll('.eb-svg-icon[data-svg-url]');

    for (const element of svgElements) {
        const svgUrl = element.getAttribute('data-svg-url');
        if (svgUrl) {
            try {
                const svgContent = await fetchSvgAsHTML(svgUrl);
                if (svgContent) {
                    element.innerHTML = svgContent;
                    element.removeAttribute('data-svg-url'); // Clean up
                }
            } catch (error) {
                console.warn('Failed to load SVG icon:', svgUrl, error);
            }
        }
    }
};

export const EBGetIconType = (value) => {
    if (value.includes('fa-')) {
        return 'fontawesome';
    }
    return 'dashicon';
}

export const EBRenderIcon = (iconType, className, icon) => {
    if (iconType === 'dashicon') {
        // Render Dashicon
        return '<span class="dashicon dashicons ' + icon + ' ' + className + '"></span>';
    } else if (iconType === 'fontawesome') {
        // Render FontAwesome icon
        return '<i class="' + icon + ' ' + className + '"></i>';
    }

    // Handle other icon types or return an error message if needed.
    return 'Invalid icon type';
}

export const EBGetIconClass = (value) => {
    if (!value) {
        return ''
    }
    if (!value.includes("fa-")) {
        return "dashicon dashicons " + value;
    }

    return value;
};

/**
 * Enhanced icon rendering with SVG support
 * @param {string} iconValue - The icon value
 * @param {string} className - Additional CSS class name
 * @returns {string} - The rendered icon HTML string
 */
export const EBRenderIconWithSVG = (iconValue, className = "") => {
    if (!iconValue) return "";

    // Handle inline SVG markup
    if (isInlineSvgMarkup(iconValue)) {
        return '<span class="' + escapeAttr(className) + '">' + sanitizeSVG(iconValue) + '</span>';
    }

    // Handle SVG URLs - return a placeholder that will be replaced with actual SVG
    if (isSvgIconValue(iconValue)) {
        return '<span class="eb-svg-icon ' + escapeAttr(className) + '" data-svg-url="' + escapeAttr(iconValue) + '"></span>';
    }

    // Handle FontAwesome and Dashicon icons using existing functions
    const iconType = EBGetIconType(iconValue);
    const sanitizedIconValue = sanitizeIconClass(iconValue);
    const sanitizedClassName = className.replace(/[<>'"]/g, '');

    // Use EBRenderIcon for proper dashicon and fontawesome rendering
    return EBRenderIcon(iconType, sanitizedClassName, sanitizedIconValue);
};

/**
 * Generate arrow HTML with SVG support for different slider versions
 * @param {string} iconValue - The icon value
 * @param {string} direction - The arrow direction ('prev' or 'next')
 * @returns {string} - The generated HTML string
 */
export const generateArrowHTML = (iconValue, direction) => {
    if (isInlineSvgMarkup(iconValue)) {
        return '<div class="slick-' + escapeAttr(direction) + '"><span>' + sanitizeSVG(iconValue) + '</span></div>';
    } else if (isSvgIconValue(iconValue)) {
        return '<div class="slick-' + escapeAttr(direction) + '"><span class="eb-svg-icon" data-svg-url="' + escapeAttr(iconValue) + '"></span></div>';
    } else {
        // Handle FontAwesome and Dashicon icons using existing functions
        const iconType = EBGetIconType(iconValue);
        const sanitizedIconValue = sanitizeIconClass(iconValue);
        const sanitizedDirection = direction.replace(/[<>'"]/g, '');

        // Use EBRenderIcon for proper dashicon and fontawesome rendering
        const iconHTML = EBRenderIcon(iconType, '', sanitizedIconValue);
        return '<div class="slick-' + sanitizedDirection + '">' + iconHTML + '</div>';
    }
};
