<?php
namespace EssentialBlocks\Blocks;

use EssentialBlocks\Core\Block;

class FlipBox extends Block
{
    protected $frontend_styles = [];

    protected $frontend_scripts = [ 'essential-blocks-flipbox-frontend' ];

    /**
     * Overflow values (Advanced > Visibility Options) that make the faces scroll.
     */
    const FACE_OVERFLOW_VALUES = [ 'auto', 'scroll' ];

    /**
     * Classes click mode adds to `.eb-flipper` while the card is flipped.
     */
    const FLIP_TYPES = [ 'flip-left', 'flip-right', 'flip-up', 'flip-bottom', 'zoom-in', 'zoom-out', 'fade' ];

    protected function __construct()
    {
        add_filter( 'render_block_essential-blocks/flipbox', [ $this, 'add_face_overflow_style' ], 10, 2 );
    }

    /**
     * Register all other scripts
     * @return void
     */
    public function register_scripts()
    {
        $this->assets_manager->register(
            'flipbox-frontend',
            $this->path() . '/frontend.js'
        );
    }

    /**
     * Unique name of the block.
     *
     * @return string
     */
    public function get_name()
    {
        return 'flipbox';
    }

    /**
     * Face overflow rule for Overflow Auto / Scroll.
     *
     * The editor writes this rule into the block's generated CSS
     * (helpers/faceOverflow.js), but blocks saved before it existed keep their
     * old CSS until the post is saved again. The rule is built here from the
     * block attributes so those blocks scroll too. Saved markup is unchanged.
     *
     * The `[data-id]` selector raises specificity above the generated face
     * rule, which sets `align-items` / `justify-content: center`, so the
     * stylesheet order does not matter. It also overrides the
     * `overscroll-behavior: contain` an earlier version of the generated rule
     * stored, which stopped the page scrolling over the card.
     *
     * While the card is flipped the hidden front face stops taking pointer
     * events, so the wheel reaches the back face. Zoom In scales the back
     * face back to the card's size so its scrollbar is not clipped.
     *
     * @param string $block_content Rendered block HTML.
     * @param array  $block         Parsed block.
     * @return string
     */
    public function add_face_overflow_style( $block_content, $block )
    {
        $attrs    = isset( $block[ 'attrs' ] ) && is_array( $block[ 'attrs' ] ) ? $block[ 'attrs' ] : [  ];
        $overflow = isset( $attrs[ 'wrapperOverflow' ] ) ? $attrs[ 'wrapperOverflow' ] : '';
        $block_id = isset( $attrs[ 'blockId' ] ) && is_string( $attrs[ 'blockId' ] ) ? sanitize_html_class( $attrs[ 'blockId' ] ) : '';

        if ( is_admin() || ! is_string( $block_content ) || '' === $block_content || '' === $block_id
            || ! in_array( $overflow, self::FACE_OVERFLOW_VALUES, true ) ) {
            return $block_content;
        }

        $card = '.eb-flipbox-container.' . $block_id . '[data-id]';
        $face = $card . ' .eb-flipper .eb-flipbox-';
        $css  = sprintf(
            '%1$sfront,%1$sback{max-height:100%%;overflow-y:%2$s;overscroll-behavior:auto;align-items:safe center;justify-content:safe center;}',
            $face,
            $overflow
        );

        // Older saves may lack `eb-hover-mode`; this rule is front end only.
        $hover_flipped = $card . ':not(.eb-click-mode):hover .eb-flipper';
        $flipped       = [ $hover_flipped . ' .eb-flipbox-front' ];
        foreach ( self::FLIP_TYPES as $type ) {
            $flipped[] = $card . '.eb-click-mode .eb-flipper.' . $type . ' .eb-flipbox-front';
        }
        $css .= implode( ',', $flipped ) . '{pointer-events:none;}';
        $css .= $hover_flipped . '.zoom-in .eb-flipbox-back,' . $card . '.eb-click-mode .eb-flipper.zoom-in .eb-flipbox-back{transform:scale(0.9091);}';

        return $block_content . '<style>' . $css . '</style>';
    }
}
