<?php

namespace EssentialBlocks\Core;

use EssentialBlocks\Modules\StyleHandler;
use EssentialBlocks\Traits\HasSingletone;

class Maintenance
{
    use HasSingletone;

    /**
     * Transient holding the ID of the user who just activated the plugin for
     * the first time; read once to send that user to the Quick Setup page.
     */
    const QUICK_SETUP_REDIRECT = 'essential_blocks_quick_setup_redirect';

    public function __construct()
    {
        add_action( 'admin_init', [ $this, 'update_actions' ], 5 );
        add_action( 'admin_init', [ $this, 'maybe_redirect_to_quick_setup' ], 6 );

        $this->init( ESSENTIAL_BLOCKS_PLUGIN_BASENAME );
    }

    public function update_actions()
    {
        $_version        = get_option( 'essential_blocks_version' );
        $_code_version   = ESSENTIAL_BLOCKS_VERSION;
        $requires_update = version_compare( $_version, $_code_version, '<' );

        if ( ! $_version ) {
            update_option( 'essential_blocks_user_type', 'new' );
        }
        if ( $requires_update ) {
            // Version Updated in DB.
            $this->update_version();

            if ( get_option( 'essential_blocks_user_type' ) !== 'new' ) {
                update_option( 'essential_blocks_user_type', 'old' );
            }

            // Update Related Works
            if ( ESSENTIAL_BLOCKS_WHATSNEW_REDIRECT !== 'none' ) {
                set_transient( 'essential_block_maybe_whatsnew_redirect', true, MINUTE_IN_SECONDS * 10 );
            } else if ( self::whats_new_enabled() ) {
                set_transient( 'essential_block_whats_new_notice', true, MINUTE_IN_SECONDS * 10 );
            }

            //Create Table on Plugin Update
            self::db_create_tables();

            //update all blocks in db
            update_option( 'essential_all_blocks', Blocks::all() );
            update_option( 'essential_quick_toolbar_allowed_blocks', Blocks::quick_toolbar_blocks() );

            // Regenerate Assets. Until 6.4.7 this called remove_frontend_assets()
            // with no arguments, which resolves to non-existent filenames and
            // deleted nothing — so fixes to CSS generation never reached pages
            // that already had a generated file. Every generated file is now
            // marked stale and rewritten lazily on its next render; files are
            // kept so page-cached HTML never links a missing stylesheet.
            StyleHandler::init()->regenerate_all_assets();
        }
    }

    /**
     * Whether this release shows the "What's New" popup after an update.
     * EB_SHOW_WHATS_NEW_NOTICE is 1 to show it; 0 (what release.sh writes
     * when the notice is disabled) or 'none' turn it off.
     *
     * @return bool
     */
    public static function whats_new_enabled()
    {
        return defined( 'EB_SHOW_WHATS_NEW_NOTICE' ) && EB_SHOW_WHATS_NEW_NOTICE && 'none' !== EB_SHOW_WHATS_NEW_NOTICE;
    }

    /**
     * Send the user who just activated the plugin for the first time to the
     * Quick Setup page, once. Runs after update_actions() (priority 5) so
     * the first-run work is done before the redirect.
     *
     * The flag is set only by flag_quick_setup_redirect() and is used up on
     * the activating user's first admin page load, so updates and later
     * visits never redirect.
     *
     * @return void
     */
    public function maybe_redirect_to_quick_setup()
    {
        $user_id = get_transient( self::QUICK_SETUP_REDIRECT );
        if ( false === $user_id || wp_doing_ajax() || (int) $user_id !== get_current_user_id() ) {
            return;
        }

        delete_transient( self::QUICK_SETUP_REDIRECT );

        // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only flag set by core after a bulk activation.
        if ( is_network_admin() || isset( $_GET[ 'activate-multi' ] ) || ! current_user_can( 'manage_options' ) ) {
            return;
        }
        if ( get_option( 'essential_blocks_quick_setup_shown' ) || class_exists( 'EssentialBlocks\Pro\Plugin' ) ) {
            return;
        }

        wp_safe_redirect( admin_url( 'admin.php?page=eb-quick-setup' ) );
        exit;
    }

    /**
     * Flag one Quick Setup redirect for the current user, only for a first
     * install (no stored version yet) activated on its own from wp-admin.
     * Network-wide, bulk, AJAX, REST and WP-CLI activations set nothing.
     *
     * @param bool $network_wide Whether the plugin is being network-activated.
     * @return void
     */
    public static function flag_quick_setup_redirect( $network_wide = false )
    {
        if ( $network_wide || false !== get_option( 'essential_blocks_version' ) ) {
            return;
        }
        if ( wp_doing_ajax() || ( defined( 'WP_CLI' ) && WP_CLI ) || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
            return;
        }
        // phpcs:disable WordPress.Security.NonceVerification.Recommended -- core verified the bulk-action nonce before activating.
        $action  = isset( $_REQUEST[ 'action' ] ) ? sanitize_key( wp_unslash( $_REQUEST[ 'action' ] ) ) : '';
        $action2 = isset( $_REQUEST[ 'action2' ] ) ? sanitize_key( wp_unslash( $_REQUEST[ 'action2' ] ) ) : '';
        // phpcs:enable WordPress.Security.NonceVerification.Recommended
        if ( 'activate-selected' === $action || 'activate-selected' === $action2 ) {
            return;
        }

        set_transient( self::QUICK_SETUP_REDIRECT, get_current_user_id(), MINUTE_IN_SECONDS );
    }

    /**
     * Update WC version to current.
     */
    private function update_version()
    {
        update_option( 'essential_blocks_version', ESSENTIAL_BLOCKS_VERSION );
    }

    /**
     * Init Maintenance
     *
     * @since 2.0.1
     * @return void
     */
    public function init( $plguin_basename )
    {
        register_activation_hook( $plguin_basename, [ __CLASS__, 'activation' ] );
        register_deactivation_hook( $plguin_basename, [ __CLASS__, 'deactivation' ] );
        register_uninstall_hook( $plguin_basename, [ __CLASS__, 'uninstall' ] );
    }

    /**
     * Runs on activation
     *
     * @since 2.0.1
     * @return void
     */
    public static function activation( $network_wide = false )
    {
        update_option( 'essential_all_blocks', Blocks::all() );
        update_option( 'essential_quick_toolbar_allowed_blocks', Blocks::quick_toolbar_blocks() );

        self::db_create_tables();

        self::flag_quick_setup_redirect( $network_wide );
    }

    /**
     * Runs on deactivation
     *
     * @since 5.5.3
     * @return void
     */
    public static function deactivation()
    {
        // Clean up AI job manager scheduled events
        if ( class_exists( 'EssentialBlocks\Integrations\AI\JobManager' ) ) {
            \EssentialBlocks\Integrations\AI\JobManager::cleanup_hooks();
        }
    }

    /**
     * Runs on uninstallation.
     *
     * @since 2.0.1
     * @return void
     */
    public static function uninstall()
    {
        // Clean up AI job manager scheduled events and data
        if ( class_exists( 'EssentialBlocks\Integrations\AI\JobManager' ) ) {
            \EssentialBlocks\Integrations\AI\JobManager::cleanup_hooks();
            \EssentialBlocks\Integrations\AI\JobManager::cleanup_expired_jobs();
        }
    }

    private static function db_create_tables()
    {
        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        global $wpdb;
        $charset_collate = $wpdb->get_charset_collate();

        //Create Table "eb_form_settings"
        $sql = 'CREATE TABLE ' . ESSENTIAL_BLOCKS_FORM_SETTINGS_TABLE . ' (
                    id INT AUTO_INCREMENT,
                    block_id VARCHAR(24) NOT NULL,
                    title TEXT NOT NULL,
                    fields TEXT NOT NULL,
                    form_options TEXT NOT NULL,
                    settings TEXT NOT NULL,
                    created_by INT NOT NULL,
                    updated_at DATETIME NOT NULL,
                    PRIMARY KEY (id),
                    UNIQUE (block_id)
                )' . $charset_collate;
        // dbDelta( $sql );
        $create = maybe_create_table( ESSENTIAL_BLOCKS_FORM_SETTINGS_TABLE, $sql );
        if ( ! $create ) {
            error_log( 'Table "' . ESSENTIAL_BLOCKS_FORM_SETTINGS_TABLE . '" couldn\'t be created for Essential Blocks. Please contact with plugin author.' );
        }
    }
}
