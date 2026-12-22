<?php

namespace EssentialBlocks\Blocks;

use EssentialBlocks\Core\Block;

class Testimonial extends Block
{
    protected $frontend_scripts = [  ];
    protected $frontend_styles  = [];

    /**
     * Highest rating the block can show.
     */
    const RATING_MAX = 5;

    /**
     * Allowed schema.org types for the reviewed item. The editor offers the
     * first three; Organization / LocalBusiness are still output for blocks
     * saved with them (the editor warns that they are self-serving reviews).
     */
    const REVIEW_ITEM_TYPES = [ 'Product', 'SoftwareApplication', 'Course', 'Organization', 'LocalBusiness' ];

    /**
     * Item type used when none (or an unknown one) is saved.
     */
    const REVIEW_ITEM_TYPE_DEFAULT = 'Product';

    protected function __construct()
    {
        add_filter( 'render_block_essential-blocks/testimonial', [ $this, 'resolve_inline_dynamic_tags' ], 10, 2 );
        add_filter( 'render_block_essential-blocks/testimonial', [ $this, 'enhance_frontend_markup' ], 10, 2 );
    }

    /**
     * Unique name of the block.
     *
     * @return string
     */
    public function get_name()
    {
        return 'testimonial';
    }

    /**
     * Resolve eb-dynamic-tags strings used as the avatar imageUrl.
     *
     * Why: The avatar is painted as a CSS background-image inside the block's
     * generated stylesheet (blockMeta), not as an <img>. The dynamic-tag string
     * therefore lands in the global CSS as `background-image: url(eb-dynamic-tags/…)`
     * which the browser cannot resolve. We inject an inline <style> after the
     * block markup that overrides the avatar background with the resolved URL
     * via specificity + !important. No-op when pro is inactive.
     */
    public function resolve_inline_dynamic_tags( $block_content, $block )
    {
        $attrs    = isset( $block[ 'attrs' ] ) && is_array( $block[ 'attrs' ] ) ? $block[ 'attrs' ] : [  ];
        $imageUrl = isset( $attrs[ 'imageUrl' ] ) ? $attrs[ 'imageUrl' ] : '';
        $blockId  = isset( $attrs[ 'blockId' ] ) ? $attrs[ 'blockId' ] : '';

        if ( ! $imageUrl || ! $blockId || strpos( $imageUrl, 'eb-dynamic-tags/' ) === false ) {
            return $block_content;
        }

        $resolved = apply_filters( 'eb_dynamic_tag_value', $imageUrl, $imageUrl, true );
        if ( ! is_string( $resolved ) || $resolved === $imageUrl || $resolved === '' ) {
            return $block_content;
        }

        $css = sprintf(
            '<style>.eb-testimonial-wrapper.%1$s .eb-avatar-style,.eb-testimonial-wrapper.%1$s.layout-preset-2 .image-container .eb-avatar-style{background-image:url(%2$s) !important;display:block !important;}</style>',
            esc_attr( $blockId ),
            esc_url( $resolved )
        );

        return $block_content . $css;
    }

    /**
     * Frontend-only additions to the saved markup.
     *
     * These are done here rather than in save() so existing testimonials get
     * them without being re-saved, the saved markup (and block validation)
     * stays the same, and translated strings follow the site language:
     * - avatar <img>: loading/decoding, alt text, srcset/sizes, no download
     *   when Display Avatar is off;
     * - rating: an accessible "Rated X out of 5" label;
     * - user name / company links: href passed through esc_url();
     * - optional Review structured data (JSON-LD).
     *
     * @param string $block_content Rendered block HTML.
     * @param array  $block         Parsed block.
     * @return string
     */
    public function enhance_frontend_markup( $block_content, $block )
    {
        if ( ! is_string( $block_content ) || '' === $block_content || ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
            return $block_content;
        }

        $attrs = isset( $block[ 'attrs' ] ) && is_array( $block[ 'attrs' ] ) ? $block[ 'attrs' ] : [  ];

        $html = $this->enhance_avatar( $block_content, $attrs );
        $html = $this->label_rating( $html, $attrs );
        $html = $this->escape_links( $html );

        return $html . $this->review_schema( $html, $attrs );
    }

    /**
     * Same rounding as normalizeRating() in src/blocks/testimonial/src/rating.js.
     *
     * @param mixed $rating Stored rating attribute.
     * @return float
     */
    public static function normalize_rating( $rating )
    {
        if ( ! is_numeric( $rating ) ) {
            return (float) self::RATING_MAX;
        }
        $value = round( (float) $rating * 2 ) / 2;
        return (float) max( 0, min( self::RATING_MAX, $value ) );
    }

    /**
     * Avatar <img>: lazy loading, alt text, responsive sources.
     *
     * @param string $html  Block HTML.
     * @param array  $attrs Block attributes.
     * @return string
     */
    private function enhance_avatar( $html, $attrs )
    {
        // The avatar <img> is the only child of .eb-avatar-style (save.js).
        if ( ! preg_match( '/<div class="eb-avatar-style">\s*(<img\b[^>]*>)/', $html, $match, PREG_OFFSET_CAPTURE ) ) {
            return $html;
        }

        $img_html = $match[ 1 ][ 0 ];
        $offset   = $match[ 1 ][ 1 ];

        $img = new \WP_HTML_Tag_Processor( $img_html );
        if ( ! $img->next_tag( 'img' ) ) {
            return $html;
        }

        // Display Avatar off hides the image container with CSS; without a
        // src the browser does not download the file either.
        if ( isset( $attrs[ 'displayAvatar' ] ) && false === $attrs[ 'displayAvatar' ] ) {
            $img->remove_attribute( 'src' );
            $img->remove_attribute( 'srcset' );
            return substr_replace( $html, $img->get_updated_html(), $offset, strlen( $img_html ) );
        }

        if ( null === $img->get_attribute( 'loading' ) ) {
            $img->set_attribute( 'loading', 'lazy' );
        }
        if ( null === $img->get_attribute( 'decoding' ) ) {
            $img->set_attribute( 'decoding', 'async' );
        }

        $image_id = isset( $attrs[ 'imageId' ] ) ? absint( $attrs[ 'imageId' ] ) : 0;
        $is_image = $image_id && wp_attachment_is_image( $image_id );

        $img->set_attribute( 'alt', $this->avatar_alt( $attrs, $is_image ? $image_id : 0, $html ) );

        $src = $img->get_attribute( 'src' );

        // Image Size chosen in the editor: serve that size of the attachment.
        // No size saved (the default) keeps the saved URL, as before.
        $size = isset( $attrs[ 'imageSize' ] ) && is_string( $attrs[ 'imageSize' ] ) ? $attrs[ 'imageSize' ] : '';
        if ( $is_image && '' !== $size && is_string( $src ) && false === strpos( $src, 'eb-dynamic-tags/' )
            && ( 'full' === $size || in_array( $size, get_intermediate_image_sizes(), true ) ) ) {
            $sized = wp_get_attachment_image_src( $image_id, $size );
            if ( is_array( $sized ) && ! empty( $sized[ 0 ] ) ) {
                $src = $sized[ 0 ];
                $img->set_attribute( 'src', $src );
            }
        }
        if ( $is_image && is_string( $src ) && '' !== $src && false === strpos( $src, 'eb-dynamic-tags/' ) && null === $img->get_attribute( 'srcset' ) ) {
            $meta       = wp_get_attachment_metadata( $image_id );
            $dimensions = is_array( $meta ) ? wp_image_src_get_dimensions( $src, $meta, $image_id ) : false;
            $width      = $this->avatar_display_width( $attrs );
            if ( $dimensions && $width ) {
                $srcset = wp_calculate_image_srcset( $dimensions, $src, $meta, $image_id );
                if ( $srcset ) {
                    $img->set_attribute( 'srcset', $srcset );
                    $img->set_attribute( 'sizes', $width . 'px' );
                }
                if ( null === $img->get_attribute( 'width' ) && null === $img->get_attribute( 'height' ) ) {
                    $img->set_attribute( 'width', (string) (int) $dimensions[ 0 ] );
                    $img->set_attribute( 'height', (string) (int) $dimensions[ 1 ] );
                }
            }
        }

        return substr_replace( $html, $img->get_updated_html(), $offset, strlen( $img_html ) );
    }

    /**
     * Alt text: empty for a decorative avatar, else the block's Alt Text,
     * else the Media Library alt text, else "Photo of {user name}".
     * Same order as getAvatarAlt() in src/blocks/testimonial/src/avatar.js.
     *
     * @param array  $attrs    Block attributes.
     * @param int    $image_id Attachment ID or 0.
     * @param string $html     Block HTML (the user name is stored there).
     * @return string
     */
    private function avatar_alt( $attrs, $image_id, $html )
    {
        if ( ! empty( $attrs[ 'avatarDecorative' ] ) ) {
            return '';
        }
        if ( isset( $attrs[ 'avatarAlt' ] ) && is_string( $attrs[ 'avatarAlt' ] ) && '' !== trim( $attrs[ 'avatarAlt' ] ) ) {
            return trim( wp_strip_all_tags( $attrs[ 'avatarAlt' ] ) );
        }
        if ( $image_id ) {
            $alt = get_post_meta( $image_id, '_wp_attachment_image_alt', true );
            $alt = is_string( $alt ) ? trim( wp_strip_all_tags( $alt ) ) : '';
            if ( '' !== $alt ) {
                return $alt;
            }
        }
        $name = self::element_text( $html, 'eb-testimonial-username' );
        if ( '' === $name ) {
            return '';
        }
        /* translators: %s: name of the person giving the testimonial */
        return sprintf( __( 'Photo of %s', 'essential-blocks' ), $name );
    }

    /**
     * Largest avatar width in CSS pixels across desktop/tablet/mobile, for
     * the `sizes` attribute. 0 when a non-px unit is used (sizes unknown).
     *
     * @param array $attrs Block attributes.
     * @return int
     */
    private function avatar_display_width( $attrs )
    {
        $preset  = isset( $attrs[ 'layoutPreset' ] ) ? $attrs[ 'layoutPreset' ] : 'layout-preset-1';
        // Defaults from style.scss: 100px, 55px in layout preset 2.
        $default = 'layout-preset-2' === $preset ? 55 : 100;
        $widths  = [  ];

        foreach ( [ '', 'TAB', 'MOB' ] as $device ) {
            $range = isset( $attrs[ $device . 'imgWidth_Range' ] ) ? $attrs[ $device . 'imgWidth_Range' ] : null;
            if ( ! is_numeric( $range ) ) {
                continue;
            }
            $unit = isset( $attrs[ $device . 'imgWidth_Unit' ] ) ? $attrs[ $device . 'imgWidth_Unit' ] : ( isset( $attrs[ 'imgWidth_Unit' ] ) ? $attrs[ 'imgWidth_Unit' ] : 'px' );
            if ( 'px' !== $unit ) {
                return 0;
            }
            $widths[  ] = (int) ceil( (float) $range );
        }

        return $widths ? max( $widths ) : $default;
    }

    /**
     * Accessible label on the star rating; the stars are aria-hidden.
     *
     * @param string $html  Block HTML.
     * @param array  $attrs Block attributes.
     * @return string
     */
    private function label_rating( $html, $attrs )
    {
        if ( false === strpos( $html, 'eb-testimonial-rating' ) ) {
            return $html;
        }

        $rating = self::normalize_rating( isset( $attrs[ 'rating' ] ) ? $attrs[ 'rating' ] : null );
        $label  = sprintf(
            /* translators: 1: rating value, 2: highest rating */
            __( 'Rated %1$s out of %2$s', 'essential-blocks' ),
            number_format_i18n( $rating, floor( $rating ) === $rating ? 0 : 1 ),
            number_format_i18n( self::RATING_MAX )
        );

        $processor = new \WP_HTML_Tag_Processor( $html );
        while ( $processor->next_tag( [ 'class_name' => 'eb-testimonial-rating' ] ) ) {
            // Blocks saved by the old Reset carry `rating-undefined`, which no
            // colour rule matches. Render the normalised class so the stars
            // match the label even before the post is saved again.
            if ( $processor->has_class( 'rating-undefined' ) ) {
                $processor->remove_class( 'rating-undefined' );
                $processor->add_class( 'rating-' . str_replace( '.', '-', (string) $rating ) );
            }
            $processor->set_attribute( 'role', 'img' );
            $processor->set_attribute( 'aria-label', $label );
        }

        return $processor->get_updated_html();
    }

    /**
     * Run user name / company link URLs through esc_url() and make sure a
     * new-tab link carries rel="noopener".
     *
     * @param string $html Block HTML.
     * @return string
     */
    private function escape_links( $html )
    {
        if ( false === strpos( $html, '-link' ) ) {
            return $html;
        }

        $processor = new \WP_HTML_Tag_Processor( $html );
        while ( $processor->next_tag( 'a' ) ) {
            if ( ! $processor->has_class( 'eb-testimonial-username-link' ) && ! $processor->has_class( 'eb-testimonial-company-link' ) ) {
                continue;
            }
            $href = $processor->get_attribute( 'href' );
            $safe = is_string( $href ) ? esc_url( $href ) : '';
            if ( '' === $safe ) {
                $processor->remove_attribute( 'href' );
                $processor->remove_attribute( 'target' );
            } else {
                // set_attribute() encodes the value itself; pass it decoded.
                $processor->set_attribute( 'href', html_entity_decode( $safe, ENT_QUOTES, 'UTF-8' ) );
            }
            if ( '_blank' === $processor->get_attribute( 'target' ) ) {
                $rel = (string) $processor->get_attribute( 'rel' );
                if ( ! preg_match( '/(^|\s)noopener(\s|$)/i', $rel ) ) {
                    $processor->set_attribute( 'rel', trim( $rel . ' noopener' ) );
                }
            }
        }

        return $processor->get_updated_html();
    }

    /**
     * Plain text of the first element in $html with the given class.
     *
     * @param string $html       Block HTML.
     * @param string $class_name Class name.
     * @return string
     */
    private static function element_text( $html, $class_name )
    {
        $pattern = '#<(p|blockquote|cite)\b[^>]*\bclass="[^"]*\b' . preg_quote( $class_name, '#' ) . '\b[^"]*"[^>]*>(.*?)</\1>#s';
        if ( ! preg_match( $pattern, $html, $match ) ) {
            return '';
        }
        $text = html_entity_decode( wp_strip_all_tags( $match[ 2 ] ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
        return trim( preg_replace( '/\s+/u', ' ', $text ) );
    }

    /**
     * Review JSON-LD, only when Review Schema is turned on for the block and
     * the block shows a rating: Google requires reviewRating for review
     * snippets, and structured data must match what is visible on the page.
     *
     * Values come from the rendered text (names and description are stored
     * in the markup, not in the block attributes). The JSON is encoded with
     * JSON_HEX_TAG so no "<" or ">" can end the script element.
     *
     * @param string $html  Block HTML.
     * @param array  $attrs Block attributes.
     * @return string
     */
    private function review_schema( $html, $attrs )
    {
        if ( empty( $attrs[ 'enableReviewSchema' ] ) || empty( $attrs[ 'showRating' ] ) ) {
            return '';
        }
        $rating = self::normalize_rating( isset( $attrs[ 'rating' ] ) ? $attrs[ 'rating' ] : null );
        if ( $rating <= 0 ) {
            return '';
        }

        $author = self::element_text( $html, 'eb-testimonial-username' );
        $item   = isset( $attrs[ 'reviewItemName' ] ) && is_string( $attrs[ 'reviewItemName' ] ) ? trim( wp_strip_all_tags( $attrs[ 'reviewItemName' ] ) ) : '';
        if ( '' === $item ) {
            $item = trim( wp_strip_all_tags( html_entity_decode( get_bloginfo( 'name' ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) ) );
        }
        if ( '' === $author || '' === $item ) {
            return '';
        }

        $type = isset( $attrs[ 'reviewItemType' ] ) && in_array( $attrs[ 'reviewItemType' ], self::REVIEW_ITEM_TYPES, true ) ? $attrs[ 'reviewItemType' ] : self::REVIEW_ITEM_TYPE_DEFAULT;

        $data = [
            '@context'     => 'https://schema.org',
            '@type'        => 'Review',
            'author'       => [
                '@type' => 'Person',
                'name'  => $author,
            ],
            'itemReviewed' => [
                '@type' => $type,
                'name'  => $item,
            ],
        ];

        $body = self::element_text( $html, 'eb-testimonial-description' );
        if ( '' !== $body ) {
            $data[ 'reviewBody' ] = $body;
        }

        $data[ 'reviewRating' ] = [
            '@type'       => 'Rating',
            'ratingValue' => $rating,
            'bestRating'  => self::RATING_MAX,
            'worstRating' => 0,
        ];

        $json = wp_json_encode( $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
        if ( ! $json ) {
            return '';
        }

        return '<script type="application/ld+json">' . $json . '</script>';
    }
}
