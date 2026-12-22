/**
 * Essential Blocks Frontend Sanitization Utilities
 * Comprehensive XSS prevention and data sanitization for frontend JavaScript
 * Optimized for frontend usage with minimal dependencies
 */

/**
 * Sanitize any string input to prevent XSS attacks
 * @param {any} input - The input to sanitize
 * @param {string} type - The type of sanitization ('url', 'attribute', 'text', 'html')
 * @returns {string|null} - Sanitized string or null if invalid
 */
export const sanitize = (input, type = 'text') => {
    if (input === null || input === undefined) {
        return null;
    }

    // Convert to string and trim
    const str = String(input).trim();

    if (!str) {
        return type === 'url' ? null : '';
    }

    switch (type) {
        case 'url':
            return sanitizeURL(str);
        case 'attribute':
            return sanitizeAttribute(str);
        case 'html':
            return sanitizeHTML(str);
        case 'text':
        default:
            return sanitizeText(str);
    }
};

/**
 * Sanitize URL to prevent XSS attacks
 * @param {string} url - The URL to sanitize
 * @returns {string|null} - Sanitized URL or null if invalid
 */
export const sanitizeURL = (url) => {
    if (!url || typeof url !== 'string') {
        return null;
    }

    // Remove dangerous protocols and scripts
    const cleanUrl = url
        .replace(/javascript:/gi, '')
        .replace(/data:/gi, '')
        .replace(/vbscript:/gi, '')
        .replace(/on\w+=/gi, '') // Remove event handlers
        .replace(/<script/gi, '')
        .replace(/<\/script>/gi, '');

    // Allow relative URLs and anchors
    if (cleanUrl.startsWith('/') || cleanUrl.startsWith('#')) {
        return cleanUrl;
    }

    try {
        const urlObject = new URL(cleanUrl);

        // Only allow safe protocols
        const allowedProtocols = [
            'http:', 'https:', 'ftp:', 'ftps:', 'mailto:', 'news:', 'irc:', 'irc6:',
            'ircs:', 'gopher:', 'nntp:', 'feed:', 'telnet:', 'mms:', 'rtsp:',
            'sms:', 'svn:', 'tel:', 'fax:', 'xmpp:', 'webcal:', 'urn:'
        ];

        if (!allowedProtocols.includes(urlObject.protocol)) {
            return null;
        }

        return urlObject.toString();
    } catch (error) {
        return null;
    }
};

/**
 * Sanitize HTML attribute values
 * @param {string} value - The attribute value to sanitize
 * @returns {string} - Sanitized attribute value
 */
export const sanitizeAttribute = (value) => {
    if (!value || typeof value !== 'string') {
        return '';
    }

    return value
        .replace(/[<>'"]/g, '') // Remove HTML characters
        .replace(/javascript:/gi, '') // Remove javascript protocol
        .replace(/on\w+=/gi, '') // Remove event handlers
        .replace(/data:/gi, '') // Remove data protocol
        .replace(/vbscript:/gi, '') // Remove vbscript protocol
        .trim();
};

/**
 * Sanitize text content
 * @param {string} text - The text to sanitize
 * @returns {string} - Sanitized text
 */
export const sanitizeText = (text) => {
    if (!text || typeof text !== 'string') {
        return '';
    }

    return text
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .replace(/javascript:/gi, '') // Remove javascript protocol
        .replace(/on\w+=/gi, '') // Remove event handlers
        .trim();
};

/**
 * Sanitize HTML content (more permissive than text)
 * @param {string} html - The HTML to sanitize
 * @returns {string} - Sanitized HTML
 */
export const sanitizeHTML = (html) => {
    if (!html || typeof html !== 'string') {
        return '';
    }

    // Remove dangerous elements and attributes
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '') // Remove iframe tags
        .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '') // Remove object tags
        .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '') // Remove embed tags
        .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '') // Remove event handlers
        .replace(/javascript:/gi, '') // Remove javascript protocol
        .replace(/vbscript:/gi, '') // Remove vbscript protocol
        .trim();
};

const SVG_NS = 'http://www.w3.org/2000/svg';

// Lowercased local names of the SVG elements an icon may use.
const SVG_ALLOWED_ELEMENTS = new Set([
    'a', 'animate', 'animatemotion', 'animatetransform', 'circle', 'clippath',
    'defs', 'desc', 'ellipse', 'feblend', 'fecolormatrix', 'fecomponenttransfer',
    'fecomposite', 'feconvolvematrix', 'fediffuselighting', 'fedisplacementmap',
    'fedistantlight', 'fedropshadow', 'feflood', 'fefunca', 'fefuncb', 'fefuncg',
    'fefuncr', 'fegaussianblur', 'feimage', 'femerge', 'femergenode',
    'femorphology', 'feoffset', 'fepointlight', 'fespecularlighting',
    'fespotlight', 'fetile', 'feturbulence', 'filter', 'g', 'image', 'line',
    'lineargradient', 'marker', 'mask', 'metadata', 'mpath', 'path', 'pattern',
    'polygon', 'polyline', 'radialgradient', 'rect', 'set', 'stop', 'style',
    'svg', 'switch', 'symbol', 'text', 'textpath', 'title', 'tspan', 'use', 'view',
]);

const SVG_ANIMATION_ELEMENTS = new Set(['animate', 'animatemotion', 'animatetransform', 'set']);

// Browsers ignore whitespace and control characters inside a URL scheme.
const stripUrlNoise = (value) => String(value).replace(/[\u0000- \u007f]+/g, '');

/**
 * Whether an href on an SVG element is a fragment, a relative URL or http(s);
 * mailto/tel are allowed on <a>, raster or SVG data images on <image>/<feImage>.
 *
 * @param {string} value - The href value (entities already decoded)
 * @param {string} tag   - Lowercased local name of the element
 * @return {boolean} Whether the value may stay.
 */
const isSafeSvgHref = (value, tag = '') => {
    const url = stripUrlNoise(value);
    if (url === '' || url[0] === '#') {
        return true;
    }
    const match = url.match(/^([a-z][a-z0-9+.-]*):/i);
    if (!match) {
        return true; // Relative URL.
    }
    const scheme = match[1].toLowerCase();
    if (scheme === 'http' || scheme === 'https') {
        return true;
    }
    if (tag === 'a' && (scheme === 'mailto' || scheme === 'tel')) {
        return true;
    }
    if (scheme === 'data' && (tag === 'image' || tag === 'feimage')) {
        return /^data:image\/(png|jpe?g|gif|webp|bmp|svg\+xml)[;,]/i.test(url);
    }
    return false;
};

const isSafeSvgCss = (css) => {
    const value = stripUrlNoise(css).replace(/\/\*[\s\S]*?\*\//g, '').toLowerCase();
    return !['@import', 'expression(', 'javascript:', 'vbscript:', 'behavior:', '-moz-binding']
        .some((needle) => value.includes(needle));
};

const isLinkAnimation = (el, tag) => {
    if (!SVG_ANIMATION_ELEMENTS.has(tag)) {
        return false;
    }
    const target = (el.getAttribute('attributeName') || el.getAttribute('attributename') || '')
        .trim()
        .toLowerCase()
        .split(':')
        .pop();
    return target === 'href' || target.startsWith('on');
};

const shouldDropSvgElement = (el, allowStyle = true) => {
    const tag = (el.localName || '').toLowerCase();
    return (
        el.namespaceURI !== SVG_NS ||
        !SVG_ALLOWED_ELEMENTS.has(tag) ||
        isLinkAnimation(el, tag) ||
        (tag === 'style' && (!allowStyle || !isSafeSvgCss(el.textContent)))
    );
};

/**
 * Whether an SVG URL is inside this site's uploads (same origin, path under
 * /wp-content/uploads/, no dot segments).
 *
 * @param {string} sourceUrl
 * @return {boolean}
 */
const isOwnUploadUrl = (sourceUrl) => {
    if (typeof window === 'undefined' || typeof sourceUrl !== 'string') {
        return false;
    }
    // The URL parser resolves "." and ".." segments, so check the raw path too.
    if (/(^|\/)\.{1,2}(\/|[?#]|$)/.test(sourceUrl.split(/[?#]/)[0].replace(/%2e/gi, '.'))) {
        return false;
    }
    try {
        const url = new URL(sourceUrl, window.location.href);
        return url.origin === window.location.origin && url.pathname.startsWith('/wp-content/uploads/');
    } catch (e) {
        return false;
    }
};

const cleanSvgAttributes = (el) => {
    const tag = el.localName.toLowerCase();
    Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const isHref = name === 'href' || name === 'xlink:href' || attr.localName === 'href';
        if (
            name.startsWith('on') ||
            name === 'xml:base' ||
            (isHref && !isSafeSvgHref(attr.value, tag)) ||
            (name === 'style' && !isSafeSvgCss(attr.value))
        ) {
            el.removeAttributeNode(attr);
        }
    });
};

/**
 * Return the first <svg> in the markup with only SVG drawing elements left,
 * no event handler attributes and only safe link targets. Parsed in an inert
 * document, so nothing in the input runs or loads while it is checked.
 *
 * Pass the URL the markup was fetched from as `sourceUrl`: <style> is then
 * kept only for this site's uploads, as CSS from another site would apply to
 * the whole page once inlined. Without `sourceUrl` <style> is kept.
 *
 * @param {string} markup              - SVG markup
 * @param {Object} [options]
 * @param {string} [options.sourceUrl] - URL the markup was fetched from
 * @return {string} - Clean SVG markup, or '' when there is no SVG
 */
export const sanitizeSVG = (markup, { sourceUrl } = {}) => {
    if (!markup || typeof markup !== 'string' || typeof DOMParser === 'undefined') {
        return '';
    }

    const doc = new DOMParser().parseFromString(
        `<!DOCTYPE html><html><body>${markup}</body></html>`,
        'text/html'
    );
    const svg = doc.body ? doc.body.querySelector('svg') : null;
    if (!svg || shouldDropSvgElement(svg)) {
        return '';
    }
    const allowStyle = sourceUrl === undefined || isOwnUploadUrl(sourceUrl);

    [svg, ...svg.querySelectorAll('*')].forEach((el) => {
        if (el !== svg && shouldDropSvgElement(el, allowStyle)) {
            el.remove();
            return;
        }
        cleanSvgAttributes(el);
    });

    return svg.outerHTML;
};

/**
 * Validate target attribute values
 * @param {string} target - The target attribute value
 * @returns {string} - Valid target value
 */
export const sanitizeTarget = (target) => {
    if (!target || typeof target !== 'string') {
        return '_self';
    }

    const allowedTargets = ['_self', '_blank', '_parent', '_top'];
    const cleanTarget = sanitizeAttribute(target);

    return allowedTargets.includes(cleanTarget) ? cleanTarget : '_self';
};

/**
 * Safely get and sanitize data attribute
 * @param {Element} element - The DOM element
 * @param {string} attribute - The data attribute name (without 'data-')
 * @param {string} type - The sanitization type
 * @returns {string|null} - Sanitized attribute value
 */
export const getDataAttribute = (element, attribute, type = 'attribute') => {
    if (!element || !attribute) {
        return null;
    }

    const rawValue = element.getAttribute(`data-${attribute}`);
    return sanitize(rawValue, type);
};

/**
 * Safely set data attribute with sanitization
 * @param {Element} element - The DOM element
 * @param {string} attribute - The data attribute name (without 'data-')
 * @param {string} value - The value to set
 * @param {string} type - The sanitization type
 */
export const setDataAttribute = (element, attribute, value, type = 'attribute') => {
    if (!element || !attribute) {
        return;
    }

    const sanitizedValue = sanitize(value, type);
    if (sanitizedValue !== null) {
        element.setAttribute(`data-${attribute}`, sanitizedValue);
    }
};

/**
 * Sanitize CSS values to prevent CSS injection
 * @param {string} cssValue - The CSS value to sanitize
 * @returns {string} - Sanitized CSS value
 */
export const sanitizeCSS = (cssValue) => {
    if (!cssValue || typeof cssValue !== 'string') {
        return '';
    }

    return cssValue
        .replace(/javascript:/gi, '')
        .replace(/expression\s*\(/gi, '')
        .replace(/@import/gi, '')
        .replace(/behavior\s*:/gi, '')
        .replace(/binding\s*:/gi, '')
        .replace(/<[^>]*>/g, '') // Remove HTML tags
        .trim();
};

/**
 * Log security warnings
 * @param {string} message - The warning message
 * @param {any} data - Additional data to log
 */
export const logSecurityWarning = (message, data = null) => {
    console.warn(`[Essential Blocks Security] ${message}`, data || '');
};

/**
 * Validate and sanitize form input
 * @param {string} input - The form input to validate
 * @param {string} type - The input type ('email', 'url', 'text', 'number')
 * @returns {string|null} - Sanitized input or null if invalid
 */
export const sanitizeFormInput = (input, type = 'text') => {
    if (!input || typeof input !== 'string') {
        return null;
    }

    const cleanInput = sanitizeText(input);

    switch (type) {
        case 'email':
            // Basic email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(cleanInput) ? cleanInput : null;
        case 'url':
            return sanitizeURL(cleanInput);
        case 'number':
            const num = parseFloat(cleanInput);
            return !isNaN(num) ? num.toString() : null;
        case 'text':
        default:
            return cleanInput;
    }
};

/**
 * Batch sanitize an object of values
 * @param {Object} data - Object containing key-value pairs to sanitize
 * @param {Object} rules - Object containing sanitization rules for each key
 * @returns {Object} - Sanitized data object
 */
export const sanitizeObject = (data, rules = {}) => {
    if (!data || typeof data !== 'object') {
        return {};
    }

    const sanitized = {};

    for (const [key, value] of Object.entries(data)) {
        const rule = rules[key] || 'text';
        sanitized[key] = sanitize(value, rule);
    }

    return sanitized;
};

/**
 * Sanitize icon values to prevent XSS attacks (Enhanced version of existing function)
 * @param {string} iconValue - The icon value to sanitize
 * @returns {string} - The sanitized icon value
 */
export const sanitizeIconValue = (iconValue) => {
    if (!iconValue) {
        return '';
    }

    // For Font Awesome icons, only allow valid format (fa-* classes)
    if (iconValue.includes('fa-')) {
        // Validate that it only contains allowed characters for Font Awesome classes
        const faRegex = /^(fa[srb]?)\s+(fa-[a-z0-9-]+)(\s+fa-[a-z0-9-]+)*$/;
        return faRegex.test(iconValue) ? iconValue : '';
    }

    // For Dashicons, only allow valid format (dashicons-* classes)
    if (iconValue.includes('dashicons-')) {
        const dashiconRegex = /^dashicons-[a-z0-9-]+$/;
        return dashiconRegex.test(iconValue) ? iconValue : '';
    }

    // If it's neither Font Awesome nor Dashicon, return empty string
    return '';
};
