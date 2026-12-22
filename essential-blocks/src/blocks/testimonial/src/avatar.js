/**
 * Avatar helpers shared by edit.js and inspector.js.
 */
import { __, sprintf } from "@wordpress/i18n";
import { decodeEntities } from "@wordpress/html-entities";

/**
 * Plain text of a RichText value.
 *
 * @param {*} value RichText HTML string.
 * @return {string} Text without tags, entities decoded, whitespace collapsed.
 */
const toPlainText = ( value ) =>
    decodeEntities( String( value ?? "" ).replace( /<[^>]*>/g, "" ) )
        .replace( /\s+/g, " " )
        .trim();

/**
 * Avatar alt text, in the same order as Testimonial.php::avatar_alt():
 * Decorative -> Alt Text field -> Media Library alt -> "Photo of {name}".
 *
 * @param {Object}  args
 * @param {boolean} args.decorative Decorative Image toggle.
 * @param {string}  args.alt        Alt Text field.
 * @param {string}  args.mediaAlt   Media Library alt text.
 * @param {string}  args.userName   User name (RichText HTML).
 * @return {string} Alt text, "" for a decorative avatar.
 */
export const getAvatarAlt = ( { decorative, alt, mediaAlt, userName } ) => {
    if ( decorative ) {
        return "";
    }
    const field = toPlainText( alt );
    if ( field ) {
        return field;
    }
    const media = toPlainText( mediaAlt );
    if ( media ) {
        return media;
    }
    const name = toPlainText( userName );
    return name
        ? sprintf(
              /* translators: %s: name of the person giving the testimonial */
              __( "Photo of %s", "essential-blocks" ),
              name
          )
        : "";
};

/**
 * URL of the chosen image size. No size (the default) keeps the full image,
 * as before; a size this image does not have also falls back to it.
 *
 * @param {Object} media     Media modal selection or core-data media object.
 * @param {string} imageSize Registered image size slug, or "".
 * @return {string} Image URL.
 */
export const getAvatarUrlForSize = ( media, imageSize ) => {
    if ( media?.media_details ) {
        return (
            ( imageSize && media.media_details.sizes?.[ imageSize ]?.source_url ) ||
            media.source_url
        );
    }
    return ( imageSize && media?.sizes?.[ imageSize ]?.url ) || media?.url;
};
