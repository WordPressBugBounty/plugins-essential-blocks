/**
 * WordPress dependencies
 */
import { useEffect, useRef, useState } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
/**
 * Internal dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { EB_LINKS } from "../../../controls/src/helpers/ebLinks";

import EBLoader from './Loader';
import {
	getRouteParams,
} from '../routing';
import { useEbSettings, isSettingOn } from '../context/SettingsContext';
import { useToast } from '../context/ToastContext';
import PageHeader from './ui/PageHeader';
import Toggle from './ui/Toggle';
import Button from './ui/Button';
import { Section } from './ui/Page';
import LoadErrorState from './ui/LoadErrorState';
import BreakpointsSection from './settings/BreakpointsSection';
import { useConfirm } from './ui/ConfirmDialog';
import { regenerateAssets as requestRegenerateAssets } from '../api/actions';

/**
 * 24px "regenerate" icon for the Asset Regeneration row (lucide refresh-cw).
 *
 * @return {JSX.Element} Icon.
 */
const RegenerateIcon = () => (
	<svg
		width="24"
		height="24"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.5"
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		focusable="false"
	>
		<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
		<path d="M21 3v5h-5" />
		<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
		<path d="M8 16H3v5" />
	</svg>
);

const ArrowIcon = () => (
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
		<path d="M7 17 17 7M7 7h10v10" />
	</svg>
);

// Unfiltered file uploads (Figma Advanced row): file-upload, 24px grid.
const UploadFileIcon = () => (
	<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
		<path d="M14 3V7C14 7.26522 14.1054 7.51957 14.2929 7.70711C14.4804 7.89464 14.7348 8 15 8H19" />
		<path d="M17 21H7C6.46957 21 5.96086 20.7893 5.58579 20.4142C5.21071 20.0391 5 19.5304 5 19V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H14L19 8V19C19 19.5304 18.7893 20.0391 18.4142 20.4142C18.0391 20.7893 17.5304 21 17 21Z" />
		<path d="M12 11V17" />
		<path d="M9.5 13.5L12 11L14.5 13.5" />
	</svg>
);

const InfoIcon = () => (
	<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
		<circle cx="12" cy="12" r="10" />
		<path d="M12 16v-4M12 8h.01" />
	</svg>
);

/**
 * Toast for an `eb_regenerate_assets` result.
 *
 * @param {Object} res EbAjaxResult.
 * @return {Object} Toast props.
 */
const regenerateToast = ( res ) => {
	if ( res.ok ) {
		return { message: __( 'Assets regenerated', 'essential-blocks' ) };
	}
	if ( res.code === 'nonce' ) {
		return {
			type: 'error',
			message: __(
				"Couldn't regenerate assets: your session has expired. Reload the page and try again.",
				'essential-blocks'
			),
		};
	}
	if ( res.code === 'network' ) {
		return {
			type: 'error',
			message: __(
				"Couldn't regenerate assets. Check your connection and try again.",
				'essential-blocks'
			),
		};
	}
	if ( res.code === 'server' ) {
		const msg =
			( typeof res.data?.messsage === 'string' && res.data.messsage ) ||
			( typeof res.data?.message === 'string' && res.data.message ) ||
			res.error;
		if ( msg ) {
			return {
				type: 'error',
				message: sprintf(
					/* translators: %s: server error message. */
					__( "Couldn't regenerate assets: %s", 'essential-blocks' ),
					msg
				),
			};
		}
	}
	return {
		type: 'error',
		message: __(
			"Couldn't regenerate assets. Please try again.",
			'essential-blocks'
		),
	};
};

/**
 * Settings tab (id "options").
 *
 * @return {JSX.Element} Settings screen.
 */
export default function TabOptions() {
	// eb_settings comes from the shared, cached SettingsProvider.
	const {
		settings: settingsData,
		loading,
		status,
		retry,
		setSetting,
	} = useEbSettings();
	const { show } = useToast();
	// Legacy overlay state (EBLoader stays mounted; nothing triggers it now).
	const [ loaderData ] = useState( {
		loading: false,
		response: false,
		message: '',
	} );

	const optimizations = {
		googleFont: {
			logo: `${ EssentialBlocksLocalize.image_url }/admin/logo-google-font.png`,
			title: 'Google Fonts',
			description: __(
				'Use 1,400+ Google Fonts in Essential Blocks typography controls. Turn off if your theme already loads fonts.',
				'essential-blocks'
			),
			doc: EB_LINKS.docs.googleFonts,
			default: true,
		},
		enableFontawesome: {
			logo: `${ EssentialBlocksLocalize.image_url }/admin/logo-fontawesome.png`,
			title: 'Font Awesome',
			description: __(
				"Use 2,000+ Font Awesome icons in Essential Blocks. Turn off to load fewer files if you don't use them.",
				'essential-blocks'
			),
			default: true,
		},
	};



	const settings = applyFilters( 'eb_admin_option_settings', {
		unfilteredFile: {
			logo: `${ EssentialBlocksLocalize.image_url }/admin/unfiltered-file-icon.svg`,
			icon: <UploadFileIcon />,
			title: __( 'Unfiltered file uploads', 'essential-blocks' ),
			description: __(
				'Allow SVG and JSON uploads. Essential Blocks sanitizes these files, but they can still carry security risks.',
				'essential-blocks'
			),
			warning: __(
				'Only turn this on if you trust everyone who can upload files',
				'essential-blocks'
			),
			doc: EB_LINKS.docs.unfilteredUploads,
			default: false,
		},
		enablePatterns: {
			logo: `${ EssentialBlocksLocalize.image_url }/admin/pattern-icon.svg`,
			title: __( 'Block patterns', 'essential-blocks' ),
			description: __(
				'Show Essential Blocks patterns in the block editor, so you can start pages from ready-made designs.',
				'essential-blocks'
			),
			doc: EB_LINKS.docs.blockPatterns,
			default: true,
		},
	} );

	/**
	 * Open the configuration modal of an integration.
	 *
	 * @param {string} item       Setting key.
	 * @param {Object} clickedObj Integrations map holding the modal component.
	 */


	/**
	 * Toggle an eb_settings flag (optimistic, reverts on failure).
	 *
	 * @param {string}  item  Setting key.
	 * @param {boolean} value New value.
	 * @param {string}  title Setting name for the notification.
	 */
	const handleOptimizationSwitch = ( item, value, title ) => {
		setSetting( item, value ).then( ( ok ) =>
			show(
				ok
					? {
							message: value
								? /* translators: %s: setting name. */
								  sprintf( __( '%s enabled', 'essential-blocks' ), title )
								: /* translators: %s: setting name. */
								  sprintf( __( '%s disabled', 'essential-blocks' ), title ),
					  }
					: {
							type: 'error',
							message: __( "Couldn't save the setting. Please try again.", 'essential-blocks' ),
					  }
			)
		);
	};



	// Guards against a second click while the request is running.
	const regenerating = useRef( false );
	const [ regenBusy, setRegenBusy ] = useState( false );
	const [ regenStatus, setRegenStatus ] = useState( '' );
	const confirm = useConfirm();

	// Enabling unfiltered uploads is a security trade-off: confirm first.
	// Checked by key, after eb_admin_option_settings ran, so a filtered
	// title/description still gets the confirmation.
	const requestToggle = async ( item, checked, config ) => {
		if ( item === 'unfilteredFile' && checked ) {
			const ok = await confirm( {
				title: __( 'Allow unfiltered file uploads?', 'essential-blocks' ),
				message: [ config?.description, config?.warning ]
					.filter( Boolean )
					.map( ( text ) => String( text ).replace( /<[^>]*>/g, '' ) )
					.join( ' ' ),
				confirmLabel: __( 'Enable', 'essential-blocks' ),
				tone: 'danger',
			} );
			if ( ! ok ) {
				return;
			}
		}
		handleOptimizationSwitch( item, checked, config?.title );
	};

	const regenerateAssets = async () => {
		if ( regenerating.current ) {
			return;
		}
		const ok = await confirm( {
			title: __( 'Regenerate assets?', 'essential-blocks' ),
			message: __(
				'This deletes the generated CSS and JS files in your Uploads folder. They are rebuilt the next time each page loads, so the first visit may be slower.',
				'essential-blocks'
			),
			confirmLabel: __( 'Regenerate', 'essential-blocks' ),
		} );
		if ( ! ok || regenerating.current ) {
			return;
		}
		regenerating.current = true;
		setRegenBusy( true );
		setRegenStatus( __( 'Regenerating assets…', 'essential-blocks' ) );
		let toast;
		try {
			toast = regenerateToast( await requestRegenerateAssets() );
		} catch ( e ) {
			toast = {
				type: 'error',
				message: __( "Couldn't regenerate assets. Please try again.", 'essential-blocks' ),
			};
		} finally {
			regenerating.current = false;
			setRegenBusy( false );
		}
		show( toast );
		setRegenStatus( toast.message );
	};

	const isOn = ( item, defaultValue ) =>
		isSettingOn( settingsData, item, !! defaultValue );

	// One setting row (Figma "Rows" item): icon tile, title, description,
	// Documentation link, switch; an optional warning bar under the row
	// (Unfiltered uploads). Pro rows may still send HTML descriptions.
	const renderSettingRow = ( item, config, { html = false } = {} ) => {
		const titleId = `eb-setting-${ item }`;
		const descriptionId = `eb-setting-${ item }-description`;
		const warningId = `eb-setting-${ item }-warning`;
		const describedBy = [
			config.description ? descriptionId : null,
			config.warning ? warningId : null,
		]
			.filter( Boolean )
			.join( ' ' );
		return (
			<div className="eb-option-row" key={ item }>
				<div className="eb-option-row__main">
					<span className="eb-option-row__icon">
						{ config.icon || <img src={ config.logo } alt="" width="20" height="20" /> }
					</span>
					<div className="eb-option-row__text">
						<h3 className="eb-option-row__title" id={ titleId }>
							{ config.title }
						</h3>
						{ config.description &&
							( html ? (
								<p
									className="eb-option-row__description"
									id={ descriptionId }
									dangerouslySetInnerHTML={ { __html: config.description } }
								/>
							) : (
								<p className="eb-option-row__description" id={ descriptionId }>
									{ config.description }
								</p>
							) ) }
						{ config.doc && (
							<a
								target="_blank"
								href={ config.doc }
								className="eb-option-row__link"
								rel="noopener noreferrer"
								aria-label={ sprintf(
									/* translators: %s: setting name. */
									__( '%s documentation (opens in a new tab)', 'essential-blocks' ),
									config.title
								) }
							>
								{ __( 'Documentation', 'essential-blocks' ) }
								<ArrowIcon />
							</a>
						) }
					</div>
					<Toggle
						className="eb-option-row__switch"
						checked={ isOn( item, config.default ) }
						disabled={ loading }
						onChange={ ( checked ) =>
							requestToggle( item, checked, config )
						}
						labelledBy={ titleId }
						describedBy={ describedBy || undefined }
					/>
				</div>
				{ config.warning && (
					<p className="eb-option-row__warning" id={ warningId }>
						<InfoIcon />
						<span>{ config.warning }</span>
					</p>
				) }
			</div>
		);
	};

	// Settings sections, deep-linkable with &section=.
	const sections = [
		{ id: 'general', label: __( 'General', 'essential-blocks' ) },
		{ id: 'performance', label: __( 'Optimization', 'essential-blocks' ) },
		{ id: 'breakpoints', label: __( 'Responsive breakpoints', 'essential-blocks' ) },
		{ id: 'advanced', label: __( 'Advanced', 'essential-blocks' ) },
	];
	const sectionIds = sections.map( ( section ) => section.id );

	// Deep link target (&section=): scroll to the card and focus its title.
	const goToSection = ( id ) => {
		const el = document.getElementById( `eb-settings-${ id }` );
		if ( ! el ) {
			return;
		}
		const reduce =
			window.matchMedia &&
			window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
		el.scrollIntoView( { behavior: reduce ? 'auto' : 'smooth', block: 'start' } );
		document.getElementById( `eb-settings-${ id }-title` )?.focus( { preventScroll: true } );
	};

	// Deep link (&section=) on mount: scroll + focus once the tab rendered.
	useEffect( () => {
		const fromUrl = getRouteParams().section;
		if ( sectionIds.includes( fromUrl ) ) {
			window.requestAnimationFrame( () => goToSection( fromUrl ) );
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	// eb_admin_option_settings runs once with its usual defaults; the result
	// is split after filtering: unfilteredFile → Advanced, the rest → General.
	const generalSettings = Object.keys( settings ).filter(
		( item ) => item !== 'unfilteredFile'
	);
	const advancedSettings = Object.keys( settings ).filter(
		( item ) => item === 'unfilteredFile'
	);

	return (
		<>
			<EBLoader settings={ loaderData } />

			<PageHeader title={ __( 'Settings', 'essential-blocks' ) } />

			{ /* A failed fetch must not look like a fresh install (defaults). */ }
			{ status === 'error' ? (
				<LoadErrorState onRetry={ retry } />
			) : (
			<div className="eb-settings-layout">
				<div className="eb-settings-layout__sections">
					<Section
						id="eb-settings-general"
						title={ __( 'General', 'essential-blocks' ) }
						description={ __(
							'Editor features and where your other settings live.',
							'essential-blocks'
						) }
					>
						<div className="eb-option-group">
							{ generalSettings.map( ( item ) =>
								renderSettingRow( item, settings[ item ], { html: true } )
							) }
						</div>
					</Section>

					<Section
						id="eb-settings-performance"
						title={ __( 'Optimization', 'essential-blocks' ) }
						description={ __(
							'Control which assets Essential Blocks loads on your site.',
							'essential-blocks'
						) }
					>
						<div className="eb-option-group">
							{ Object.keys( optimizations ).map( ( item ) =>
								renderSettingRow( item, optimizations[ item ] )
							) }
						</div>
						<div className="eb-option-group">
							<div className="eb-option-row eb-option-row--action">
								<div className="eb-option-row__main">
									<span className="eb-option-row__icon">
										<RegenerateIcon />
									</span>
									<div className="eb-option-row__text">
										<h3 className="eb-option-row__title">
											{ __( 'Regenerate assets', 'essential-blocks' ) }
										</h3>
										<p className="eb-option-row__description">
											{ __(
												'Essential Blocks saves its styles and scripts in your uploads folder. Clear and rebuild them if styles look out of date.',
												'essential-blocks'
											) }
										</p>
									</div>
									<Button
										variant="outline"
										size="sm"
										loading={ regenBusy }
										disabled={ regenBusy }
										onClick={ regenerateAssets }
									>
										{ regenBusy
											? __( 'Regenerating…', 'essential-blocks' )
											: __( 'Regenerate assets', 'essential-blocks' ) }
									</Button>
								</div>
								<span className="eb-visually-hidden" role="status">
									{ regenStatus }
								</span>
							</div>
						</div>
					</Section>

					<Section
						id="eb-settings-breakpoints"
						title={ __( 'Responsive breakpoints', 'essential-blocks' ) }
						description={ __(
							'The screen widths where your blocks switch to tablet and mobile layouts.',
							'essential-blocks'
						) }
					>
						<BreakpointsSection />
					</Section>

					<Section
						id="eb-settings-advanced"
						title={ __( 'Advanced', 'essential-blocks' ) }
						description={ __(
							'Options for experienced users. Change these only if you know you need them.',
							'essential-blocks'
						) }
					>
						<div className="eb-option-group">
							{ advancedSettings.map( ( item ) =>
								renderSettingRow( item, settings[ item ], { html: true } )
							) }
						</div>
					</Section>
				</div>
			</div>
			) }
		</>
	);
}
