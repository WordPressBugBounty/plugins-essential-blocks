<?php
namespace EssentialBlocks\Blocks;

use EssentialBlocks\Core\Block;

class InteractiveCircle extends Block
{
    /**
     * EA parity: ACF repeater rows beyond this are ignored.
     */
    const MAX_ITEMS = 8;

    protected $frontend_scripts = [
        'essential-blocks-interactive-circle-frontend'
     ];

    protected $frontend_styles = [
        'essential-blocks-fontawesome'
     ];

    protected function __construct()
    {
        add_filter( 'render_block_essential-blocks/interactive-circle', [ $this, 'render_acf_items' ], 10, 2 );
    }

    /**
     * Unique name of the block.
     *
     * @return string
     */
    public function get_name()
    {
        return 'interactive-circle';
    }

    /**
     * Register all other scripts
     *
     * @return void
     */
    public function register_scripts()
    {
        $this->assets_manager->register(
            'interactive-circle-frontend',
            $this->path() . '/frontend.js',
            [ 'essential-blocks-controls-frontend' ]
        );
    }

    /**
     * ACF Repeater data source: the saved markup has an empty item list,
     * fill it with rows from the current post.
     *
     * @param string $block_content
     * @param array  $block
     * @return string
     */
    public function render_acf_items( $block_content, $block )
    {
        $attrs = isset( $block[ 'attrs' ] ) && is_array( $block[ 'attrs' ] ) ? $block[ 'attrs' ] : [  ];

        if ( ! isset( $attrs[ 'dataSource' ] ) || 'acf' !== $attrs[ 'dataSource' ] ) {
            return $block_content;
        }

        $post_id = get_the_ID();
        if ( ! $post_id ) {
            $post_id = get_queried_object_id();
        }

        $items = self::get_acf_items( $attrs, $post_id );
        if ( empty( $items ) ) {
            // No rows (or no ACF): show nothing rather than an empty ring.
            return '';
        }

        $markup = $this->build_items_markup( $attrs, $items );

        // Fill the empty tab and panel lists emitted by save.js.
        $pattern = '/<div class="eb-ic-inner" data-items="0"><div class="eb-ic-tabs" role="tablist"><\/div><div class="eb-ic-panels"><\/div><\/div>/';
        if ( ! preg_match( $pattern, $block_content ) ) {
            return $block_content;
        }

        return preg_replace_callback(
            $pattern,
            function () use ( $items, $markup ) {
                return sprintf(
                    '<div class="eb-ic-inner" data-items="%1$d"><div class="eb-ic-tabs" role="tablist">%2$s</div><div class="eb-ic-panels">%3$s</div></div>',
                    count( $items ),
                    $markup[ 'tabs' ],
                    $markup[ 'panels' ]
                );
            },
            $block_content,
            1
        );
    }

    /**
     * Read and normalise ACF repeater rows for a post.
     * Shared by the frontend render and the editor preview REST route.
     *
     * @param array $attrs   Block attributes (acf* mapping keys).
     * @param int   $post_id Post to read the repeater from.
     * @return array List of [ title, content, link, link_new_tab, icon_image, extras[] ].
     */
    public static function get_acf_items( $attrs, $post_id )
    {
        if ( ! function_exists( 'get_field' ) || ! $post_id ) {
            return [  ];
        }

        $repeater = isset( $attrs[ 'acfRepeater' ] ) ? sanitize_text_field( (string) $attrs[ 'acfRepeater' ] ) : '';
        if ( ! $repeater ) {
            return [  ];
        }

        $rows = get_field( $repeater, $post_id );
        if ( ! is_array( $rows ) || empty( $rows ) ) {
            return [  ];
        }

        $map = [
            'title'      => isset( $attrs[ 'acfTitleField' ] ) ? (string) $attrs[ 'acfTitleField' ] : '',
            'content'    => isset( $attrs[ 'acfContentField' ] ) ? (string) $attrs[ 'acfContentField' ] : '',
            'link'       => isset( $attrs[ 'acfLinkField' ] ) ? (string) $attrs[ 'acfLinkField' ] : '',
            'icon_image' => isset( $attrs[ 'acfIconImageField' ] ) ? (string) $attrs[ 'acfIconImageField' ] : ''
         ];
        $extras = isset( $attrs[ 'acfExtraFields' ] ) && is_array( $attrs[ 'acfExtraFields' ] ) ? $attrs[ 'acfExtraFields' ] : [  ];

        $items = [  ];
        foreach ( array_slice( array_values( $rows ), 0, self::MAX_ITEMS ) as $row ) {
            if ( ! is_array( $row ) ) {
                continue;
            }

            $link         = '';
            $link_new_tab = false;
            $raw_link     = $map[ 'link' ] && isset( $row[ $map[ 'link' ] ] ) ? $row[ $map[ 'link' ] ] : '';
            if ( is_array( $raw_link ) ) {
                $link         = isset( $raw_link[ 'url' ] ) ? $raw_link[ 'url' ] : '';
                $link_new_tab = isset( $raw_link[ 'target' ] ) && '_blank' === $raw_link[ 'target' ];
            } elseif ( is_string( $raw_link ) ) {
                $link = $raw_link;
            }

            $extra_values = [  ];
            foreach ( $extras as $extra_key ) {
                if ( ! is_string( $extra_key ) || ! isset( $row[ $extra_key ] ) ) {
                    continue;
                }
                $value = self::stringify_acf_value( $row[ $extra_key ] );
                if ( '' !== $value ) {
                    $extra_values[  ] = $value;
                }
            }

            $items[  ] = [
                'title'        => $map[ 'title' ] && isset( $row[ $map[ 'title' ] ] ) ? self::stringify_acf_value( $row[ $map[ 'title' ] ] ) : '',
                'content'      => $map[ 'content' ] && isset( $row[ $map[ 'content' ] ] ) ? self::stringify_acf_value( $row[ $map[ 'content' ] ] ) : '',
                'link'         => $link,
                'link_new_tab' => $link_new_tab,
                'icon_image'   => $map[ 'icon_image' ] && isset( $row[ $map[ 'icon_image' ] ] ) ? self::resolve_image_url( $row[ $map[ 'icon_image' ] ] ) : '',
                'extras'       => $extra_values
             ];
        }

        return $items;
    }

    /**
     * Image field value can be an ACF image array, attachment ID or URL.
     *
     * @param mixed $value
     * @return string
     */
    private static function resolve_image_url( $value )
    {
        if ( is_array( $value ) ) {
            if ( ! empty( $value[ 'url' ] ) ) {
                return (string) $value[ 'url' ];
            }
            if ( ! empty( $value[ 'ID' ] ) ) {
                $value = (int) $value[ 'ID' ];
            }
        }
        if ( is_numeric( $value ) ) {
            $url = wp_get_attachment_image_url( (int) $value, 'thumbnail' );
            return $url ? $url : '';
        }
        return is_string( $value ) ? $value : '';
    }

    /**
     * @param mixed $value
     * @return string
     */
    private static function stringify_acf_value( $value )
    {
        if ( is_array( $value ) ) {
            if ( isset( $value[ 'title' ] ) && is_string( $value[ 'title' ] ) ) {
                return $value[ 'title' ];
            }
            if ( isset( $value[ 'label' ] ) && is_string( $value[ 'label' ] ) ) {
                return $value[ 'label' ];
            }
            $flat = array_filter( array_map( [ __CLASS__, 'stringify_acf_value' ], $value ), 'strlen' );
            return implode( ', ', $flat );
        }
        if ( is_bool( $value ) ) {
            return $value ? '1' : '';
        }
        return is_scalar( $value ) ? (string) $value : '';
    }

    /**
     * Item markup — must mirror components/save.js.
     *
     * @param array $attrs
     * @param array $items
     * @return array{tabs: string, panels: string}
     */
    private function build_items_markup( $attrs, $items )
    {
        $block_id     = isset( $attrs[ 'blockId' ] ) ? sanitize_html_class( $attrs[ 'blockId' ] ) : '';
        $preset       = isset( $attrs[ 'preset' ] ) ? $attrs[ 'preset' ] : 'preset-1';
        $show_icon    = isset( $attrs[ 'showBtnIcon' ] ) ? (bool) $attrs[ 'showBtnIcon' ] : true;
        $show_text    = isset( $attrs[ 'showBtnText' ] ) ? (bool) $attrs[ 'showBtnText' ] : true;
        $show_c_icon  = isset( $attrs[ 'showContentIcon' ] ) ? (bool) $attrs[ 'showContentIcon' ] : false;
        $default_icon = isset( $attrs[ 'acfDefaultIcon' ] ) ? (string) $attrs[ 'acfDefaultIcon' ] : 'fas fa-home';

        $tabs   = '';
        $panels = '';
        foreach ( $items as $index => $item ) {
            $k         = $index + 1;
            $is_active = 0 === $index; // EA: first ACF row is active.
            $tab_id    = $block_id . '-tab-' . $k;
            $panel_id  = $block_id . '-panel-' . $k;

            $icon_html = $item[ 'icon_image' ]
                ? sprintf( '<img class="eb-ic-acf-icon" src="%1$s" alt="%2$s" />', esc_url( $item[ 'icon_image' ] ), esc_attr( wp_strip_all_tags( $item[ 'title' ] ) ) )
                : $this->icon_markup( $default_icon, 'eb-ic-btn-icon-el' );

            $icon_block = '<div class="eb-ic-btn-icon"><div class="eb-ic-icon-inner">';
            if ( $show_icon ) {
                $icon_block .= $icon_html;
            }
            if ( $show_text ) {
                $icon_block .= '<span class="eb-ic-btn-text">' . wp_kses_post( $item[ 'title' ] ) . '</span>';
            }
            $icon_block .= '</div></div>';

            // esc_url() empties a rejected URL (javascript:, junk): no link then.
            // A linked item's tab is the <a> itself (a tab may not contain
            // another focusable element).
            $link     = $item[ 'link' ] ? esc_url( $item[ 'link' ] ) : '';
            $tab_tag  = $link ? 'a' : 'div';
            $tab_attr = $link
                ? sprintf( ' href="%1$s"%2$s', $link, $item[ 'link_new_tab' ] ? ' target="_blank" rel="noopener noreferrer"' : '' )
                : '';

            $shapes = 'preset-1' !== $preset
                ? '<div class="eb-ic-shapes"><div class="eb-ic-shape-1"></div><div class="eb-ic-shape-2"></div></div>'
                : '';

            $content = '';
            if ( 'preset-2' === $preset && $show_c_icon ) {
                $content_icon = $item[ 'icon_image' ] ? $icon_html : $this->icon_markup( $default_icon );
                $content     .= '<div class="eb-ic-content-icon">' . $content_icon . '</div>';
            }
            $content .= '<div class="eb-ic-content-text">' . wp_kses_post( $item[ 'content' ] ) . '</div>';
            if ( ! empty( $item[ 'extras' ] ) ) {
                $content .= '<ul class="eb-ic-extras">';
                foreach ( $item[ 'extras' ] as $extra ) {
                    $content .= '<li class="eb-ic-extra">' . wp_kses_post( $extra ) . '</li>';
                }
                $content .= '</ul>';
            }

            $tabs .= sprintf(
                '<div class="eb-ic-item eb-ic-item-%1$d"><%9$s class="eb-ic-btn%2$s" id="%3$s" role="tab" tabindex="%4$s" aria-selected="%5$s" aria-controls="%6$s"%10$s>%7$s%8$s</%9$s></div>',
                $k,
                ( $link ? ' eb-ic-btn-link' : '' ) . ( $is_active ? ' active' : '' ),
                esc_attr( $tab_id ),
                $is_active ? '0' : '-1',
                $is_active ? 'true' : 'false',
                esc_attr( $panel_id ),
                $shapes,
                $icon_block,
                $tab_tag,
                $tab_attr
            );

            $panels .= sprintf(
                '<div class="eb-ic-btn-content%1$s" id="%2$s" role="tabpanel" aria-labelledby="%3$s"><div class="eb-ic-content">%4$s</div></div>',
                $is_active ? ' active' : '',
                esc_attr( $panel_id ),
                esc_attr( $tab_id ),
                $content
            );
        }

        return [ 'tabs' => $tabs, 'panels' => $panels ];
    }

    /**
     * @param string $icon Icon class list or SVG URL.
     * @return string
     */
    private function icon_markup( $icon, $extra_class = '' )
    {
        if ( ! $icon ) {
            return '';
        }
        if ( preg_match( '/\.svg(\?|#|$)/i', $icon ) ) {
            return sprintf(
                '<span class="eb-display-icon-svg" data-svg-url="%1$s" data-class-name="%2$s"></span>',
                esc_url( $icon ),
                esc_attr( $extra_class )
            );
        }
        $parts = preg_split( '/\s+/', trim( $icon ) );
        // Dashicons need the base class, mirroring the JS icon renderer.
        if ( 0 === strpos( $parts[ 0 ], 'dashicons-' ) ) {
            array_unshift( $parts, 'dashicons' );
        }
        if ( $extra_class ) {
            $parts[  ] = $extra_class;
        }
        $classes = implode( ' ', array_map( 'sanitize_html_class', array_unique( $parts ) ) );
        return sprintf( '<i class="%s"></i>', esc_attr( $classes ) );
    }
}
