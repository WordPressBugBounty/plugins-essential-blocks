<?php

namespace EssentialBlocks\Blocks;

use EssentialBlocks\Core\Block;

class Slider extends Block {
    protected $frontend_scripts = array(
        'essential-blocks-slickjs',
        'essential-blocks-slick-lightbox-js',
        'essential-blocks-babel-bundle',
        'essential-blocks-slider-frontend'
     );
    protected $frontend_styles = array( 'essential-blocks-fontawesome', 'essential-blocks-slick-style', 'essential-blocks-common-style', 'essential-blocks-slick-lightbox-style' );

    /**
     * Unique name of the block.
     *
     * @return string
     */
    public function get_name() {
        return 'slider';
    }

    /**
     * Register all other scripts
     *
     * @return void
     */
    public function register_scripts() {
        $this->assets_manager->register(
            'slider-frontend',
            $this->path() . '/frontend.js',
            array( 'essential-blocks-controls-frontend', 'essential-blocks-slick-lightbox-js' )
        );

        // v1 sliders only: React + react-slick (vendor bundle).
        $this->assets_manager->register(
            'slider-frontend-legacy',
            $this->path() . '/frontend-legacy.js',
            array( 'essential-blocks-controls-frontend' )
        );

        $this->assets_manager->register( 'slickjs', 'js/slick.min.js', array( 'jquery' ) );
    }

    /**
     * Load the React runtime only for sliders saved with the v1 markup.
     *
     * v1 sliders are rendered by React; v2+ are plain markup driven by jQuery
     * slick. Until 6.5.4 every page with any Slider loaded React, ReactDOM and
     * the vendor bundle for the v1 path.
     *
     * Blocks saved with any `version` never load the v1 runtime, and lose any
     * `data-images` so that runtime skips them when another v1 slider on the
     * same page loads it.
     *
     * @param array  $attributes Block attributes.
     * @param string $content    Saved block markup.
     * @return string
     */
    public function render_callback( $attributes, $content ) {
        if ( ! is_string( $content ) || false === strpos( $content, 'eb-slider-wrapper' ) ) {
            return $content;
        }

        if ( self::is_v1_markup( $attributes, $content ) ) {
            if ( ! is_admin() ) {
                wp_enqueue_script( 'essential-blocks-slider-frontend-legacy' );
            }
            return $content;
        }

        return false === stripos( $content, 'data-images' ) ? $content : self::strip_slide_data( $content );
    }

    /**
     * Whether a block was saved with the v1 markup.
     *
     * The `version` attribute was added with the v2 markup and is stored by
     * every later save, so v1 blocks have none. Their wrapper has no
     * `data-version` and keeps the slides as JSON in `data-images`.
     *
     * @param array  $attributes Block attributes.
     * @param string $content    Saved block markup.
     * @return bool
     */
    private static function is_v1_markup( $attributes, $content ) {
        if ( ! empty( $attributes['version'] ) ) {
            return false;
        }
        return false === stripos( $content, 'data-version' ) && false !== stripos( $content, 'data-images' );
    }

    /**
     * Remove `data-images` from every tag (only the v1 markup uses it).
     *
     * @param string $content Block markup.
     * @return string
     */
    private static function strip_slide_data( $content ) {
        if ( ! class_exists( 'WP_HTML_Tag_Processor' ) ) {
            return self::strip_slide_data_without_tag_processor( $content );
        }

        $tags = new \WP_HTML_Tag_Processor( $content );
        while ( $tags->next_tag() ) {
            if ( null !== $tags->get_attribute( 'data-images' ) ) {
                $tags->remove_attribute( 'data-images' );
            }
        }
        return $tags->get_updated_html();
    }

    /**
     * Same as strip_slide_data() for WordPress before 6.2. Quoted attribute
     * values may contain ">"; text between tags is left as is.
     *
     * @param string $content Block markup.
     * @return string
     */
    private static function strip_slide_data_without_tag_processor( $content ) {
        $value = '(?:\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s"\'=<>`]+))?';
        $out   = preg_replace_callback(
            '/<[a-zA-Z](?:"[^"]*"|\'[^\']*\'|[^"\'>])*>/',
            function ( $tag ) use ( $value ) {
                return preg_replace( '/\s+data-images' . $value . '(?=[\s\/>])/i', '', $tag[0] );
            },
            $content
        );

        // If the pattern cannot run on this markup, rename the attribute instead.
        return null === $out ? str_ireplace( 'data-images', 'data-eb-images-off', $content ) : $out;
    }
}
