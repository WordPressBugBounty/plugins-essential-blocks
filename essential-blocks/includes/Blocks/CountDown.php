<?php
namespace EssentialBlocks\Blocks;

use EssentialBlocks\Core\Block;

class CountDown extends Block
{
    protected $frontend_scripts = [ 'essential-blocks-countdown-block-frontend' ];

    protected function __construct()
    {
        add_filter( 'eb_block_meta_css', [ $this, 'add_mobile_fit_css' ], 10, 2 );
        add_filter( 'render_block_essential-blocks/countdown', [ $this, 'filter_saved_markup' ], 10, 2 );
    }

    /**
     * Corrects saved markup that older versions wrote differently.
     *
     * @param string $block_content Saved block HTML.
     * @param array  $block         Parsed block.
     * @return string
     */
    public function filter_saved_markup( $block_content, $block )
    {
        if ( ! is_string( $block_content ) || '' === $block_content ) {
            return $block_content;
        }
        $attrs = isset( $block[ 'attrs' ] ) && is_array( $block[ 'attrs' ] ) ? $block[ 'attrs' ] : [];

        $block_content = self::fix_empty_evergreen_fields( $block_content, $attrs );

        return self::render_expired_state( $block_content, $attrs );
    }

    /**
     * Expired state of a fixed-date timer whose due date has passed.
     *
     * Why: frontend.js applies On Expire only after it runs, so visitors
     * without JavaScript and crawlers saw a 00 timer. Show message unhides
     * the saved message and hides the boxes (the script, if it runs, does
     * the same); Hide block outputs nothing. Redirect stays with the script,
     * and evergreen timers end per visitor, so both keep the saved markup.
     * Only saved markup is changed; no attribute is printed.
     *
     * @param string $html  Saved block HTML.
     * @param array  $attrs Saved block attributes.
     * @return string
     */
    public static function render_expired_state( $html, $attrs )
    {
        $action = isset( $attrs[ 'expireAction' ] ) ? $attrs[ 'expireAction' ] : '';
        if ( ( 'message' !== $action && 'hide' !== $action ) || ! empty( $attrs[ 'isEvergreenTimer' ] ) ) {
            return $html;
        }
        $end = isset( $attrs[ 'endTimeStamp' ] ) && is_numeric( $attrs[ 'endTimeStamp' ] ) ? (float) $attrs[ 'endTimeStamp' ] : 0;
        if ( $end <= 0 || $end > microtime( true ) * 1000 ) {
            return $html;
        }

        if ( 'hide' === $action ) {
            return '';
        }

        $shown = preg_replace( '/(<div class="eb-cd-expire-message")\s+hidden(?:=(?:""|"hidden"))?/', '$1', $html, 1, $count );
        // Without a saved message there is nothing to show instead.
        if ( ! $count ) {
            return $html;
        }

        return preg_replace( '/<div class="eb-cd-inner"/', '<div class="eb-cd-inner" style="display:none"', $shown, 1 );
    }

    /**
     * An emptied evergreen Hours / Minutes field means 0.
     *
     * Why: 6.5.x saved an empty field as "" in the block comment but printed
     * the default (11 hours / 59 minutes) in the data attribute, so those
     * posts kept the default until re-saved. An unset attribute keeps the
     * default.
     *
     * @param string $html  Saved block HTML.
     * @param array  $attrs Saved block attributes.
     * @return string
     */
    public static function fix_empty_evergreen_fields( $html, $attrs )
    {
        $fields = [
            'evergreenTimerHours'   => 'data-evergreen-time-hours',
            'evergreenTimerMinutes' => 'data-evergreen-time-minutes',
        ];
        foreach ( $fields as $attr => $data_attr ) {
            if ( isset( $attrs[ $attr ] ) && '' === $attrs[ $attr ] ) {
                $html = preg_replace( '/(\s' . $data_attr . '=)"[^"]*"/', '$1"0"', $html, 1 );
            }
        }

        return $html;
    }

    /**
     * Unique name of the block.
     *
     * @return string
     */
    public function get_name()
    {
        return 'countdown';
    }

    /**
     * Register all other scripts
     *
     * @return void
     */
    public function register_scripts()
    {
        $this->assets_manager->register(
            'countdown-block-frontend',
            $this->path() . '/frontend.js'
        );
    }

    /**
     * Narrow-screen sizes for a Countdown that keeps the default sizes.
     *
     * Why: the default digits (40px), labels (18px) and box gap (30px) are
     * wider than a 375px phone screen, and the wrapper clips the overflow.
     * The editor now writes smaller mobile sizes (helpers/mobile-fit.js);
     * this adds the same rules to blocks saved before, so existing pages are
     * fixed when their CSS file is regenerated. A value the user changed on
     * any device is left as it is.
     *
     * @param array|string $block_meta Saved CSS ( desktop / tab / mobile ).
     * @param array        $block      Parsed block.
     * @return array|string
     */
    public function add_mobile_fit_css( $block_meta, $block )
    {
        if (
            ! isset( $block[ 'blockName' ] ) || 'essential-blocks/countdown' !== $block[ 'blockName' ]
            || ! is_array( $block_meta )
        ) {
            return $block_meta;
        }

        $attrs = isset( $block[ 'attrs' ] ) && is_array( $block[ 'attrs' ] ) ? $block[ 'attrs' ] : [];
        $rules = self::get_mobile_fit_rules( $attrs );
        if ( empty( $rules ) ) {
            return $block_meta;
        }

        $mobile  = isset( $block_meta[ 'mobile' ] ) && is_string( $block_meta[ 'mobile' ] ) ? $block_meta[ 'mobile' ] : '';
        $compact = preg_replace( '/\s+/', '', $mobile );
        foreach ( $rules as $rule ) {
            // Blocks saved after the fix already carry the rule.
            if ( false === strpos( $compact, preg_replace( '/\s+/', '', $rule ) ) ) {
                $mobile .= $rule;
            }
        }
        $block_meta[ 'mobile' ] = $mobile;

        return $block_meta;
    }

    /**
     * Mobile rules that fit a row of boxes on a phone screen. Mirrors
     * getMobileFitStyles() in src/blocks/countdown/src/helpers/mobile-fit.js;
     * both must return the same strings.
     *
     * A size gets a rule only while no tablet or mobile value is set and it is
     * in px. Default sizes always get it (as before); larger sizes, such as the
     * template layouts set, get it when three or four boxes share the row.
     * Saved block attributes omit default values, so an absent attribute is
     * the default.
     *
     * @param array $attrs Saved block attributes.
     * @return string[]
     */
    public static function get_mobile_fit_rules( $attrs )
    {
        $block_id = isset( $attrs[ 'blockId' ] ) ? (string) $attrs[ 'blockId' ] : '';
        if ( '' === $block_id || ! preg_match( '/^[A-Za-z0-9_-]+$/', $block_id ) ) {
            return [];
        }
        // Only the row (grid) layout puts the boxes side by side.
        if ( isset( $attrs[ 'flexDirection' ] ) && 'row' !== $attrs[ 'flexDirection' ] ) {
            return [];
        }

        $is_set = function ( $key ) use ( $attrs ) {
            return isset( $attrs[ $key ] ) && '' !== $attrs[ $key ];
        };
        $value = function ( $key, $default ) use ( $attrs, $is_set ) {
            return $is_set( $key ) && is_numeric( $attrs[ $key ] ) ? (float) $attrs[ $key ] : (float) $default;
        };
        // Desktop size in px with no tablet / mobile value, or null.
        $desktop_px = function ( $prefix, $range, $default ) use ( $attrs, $is_set, $value ) {
            $suffix = $range ? 'Range' : 'FontSize';
            if ( $is_set( 'TAB' . $prefix . $suffix ) || $is_set( 'MOB' . $prefix . $suffix ) ) {
                return null;
            }
            if ( ! $range && $is_set( $prefix . 'SizeUnit' ) && 'px' !== $attrs[ $prefix . 'SizeUnit' ] ) {
                return null;
            }
            return $value( $prefix . $suffix, $default );
        };

        $visible = 0;
        foreach ( [ 'showDays', 'showHours', 'showMinutes', 'showSeconds' ] as $key ) {
            if ( ! isset( $attrs[ $key ] ) || false !== $attrs[ $key ] ) {
                $visible++;
            }
        }
        $crowded   = $visible >= 3;
        $separator = ! empty( $attrs[ 'showSeparator' ] );
        $uppercase = isset( $attrs[ 'lb_TextTransform' ] ) && 'uppercase' === $attrs[ 'lb_TextTransform' ];
        $stacked   = isset( $attrs[ 'contentsDirection' ] ) && 0 === strpos( (string) $attrs[ 'contentsDirection' ], 'row' );

        // [ attribute prefix, is a range, default, phone size, selector + property ]
        $box   = '.' . $block_id . '.eb-cd-wrapper .eb-cd-inner .box';
        $sizes = [
            [ 'dg_', false, 40, 30, $box . ' span.eb-cd-digit{font-size:%spx}' ],
            [ 'lb_', false, 18, $uppercase ? 12 : 14, $box . ' span.eb-cd-label{font-size:%spx}' ],
            // The separator sits in the gap, so a gap with one stays wider.
            [ 'boxsSpb_', true, 30, $separator ? 16 : 12, $box . ' + .box{margin-left:%spx}' ],
        ];
        if ( $separator ) {
            $sizes[] = [ 'sp_', false, 44, 24, $box . ' + .box:before{font-size:%spx}' ];
        }

        $rules = [];
        foreach ( $sizes as $size ) {
            list( $prefix, $range, $default, $phone, $rule ) = $size;
            $desktop = $desktop_px( $prefix, $range, $default );
            if ( null === $desktop || $desktop <= $phone ) {
                continue;
            }
            // Default sizes always got the phone size (separator gap excepted).
            $is_default = (float) $default === $desktop && ! ( $separator && 'boxsSpb_' === $prefix );
            if ( $is_default || $crowded ) {
                $rules[] = sprintf( $rule, $phone );
            }
        }
        // Digit beside label is too wide for four boxes; stack them.
        if ( $stacked && $crowded ) {
            $rules[] = $box . '{flex-direction:column;align-items:center}';
        }

        return $rules;
    }
}
