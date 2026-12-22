/**
 * Link helpers for the optional user name / company links.
 */

const ALLOWED_PROTOCOLS = [ "http:", "https:", "mailto:", "tel:" ];

/**
 * Return the URL when it is safe to put in an href, otherwise "".
 *
 * Accepts http(s), mailto and tel URLs, relative paths (not
 * protocol-relative "//host"), query strings and fragments. Anything else (javascript:, data:,
 * vbscript:, ...) is dropped. The frontend runs the href through esc_url()
 * again in Testimonial.php.
 *
 * @param {*} url Raw URL from the attribute.
 * @return {string} Safe URL or empty string.
 */
const sanitizeLinkUrl = ( url ) => {
    if ( typeof url !== "string" ) {
        return "";
    }
    const trimmed = url.trim();
    if ( ! trimmed ) {
        return "";
    }
    // Strip whitespace and control characters browsers ignore inside a scheme.
    // eslint-disable-next-line no-control-regex
    const compact = trimmed.replace( /[\u0000-\u0020]/g, "" );
    const scheme = compact.match( /^([a-z][a-z0-9+.-]*):/i );
    if ( scheme ) {
        return ALLOWED_PROTOCOLS.includes( scheme[ 1 ].toLowerCase() + ":" )
            ? trimmed
            : "";
    }
    if ( compact.startsWith( "//" ) ) {
        return "";
    }
    return trimmed;
};

/**
 * Wrap children in a link when a safe URL is set; otherwise return them as is
 * so the saved markup stays the same as before for blocks without links.
 *
 * @param {Object}  props
 * @param {string}  props.url       Raw URL attribute.
 * @param {boolean} props.newTab    Open in a new tab.
 * @param {string}  props.className Link class.
 * @param {*}       props.children  Wrapped content.
 */
export const MaybeLink = ( { url, newTab, className, children } ) => {
    const href = sanitizeLinkUrl( url );
    if ( ! href ) {
        return children;
    }
    return (
        <a
            className={ className }
            href={ href }
            { ...( newTab ? { target: "_blank", rel: "noopener" } : {} ) }
        >
            { children }
        </a>
    );
};
