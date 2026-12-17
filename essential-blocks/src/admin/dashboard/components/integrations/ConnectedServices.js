/**
 * Connected services: API-key cards and their configure modals (Google
 * Maps, Instagram, Facebook, OpenSea, Openverse, plus anything added via
 * `eb_admin_option_integrations`, e.g. Pro's reCAPTCHA and Mailchimp).
 *
 * Moved from the Settings tab unchanged: same filter (applied at render),
 * same item shape {logo, title, description, doc, component}, same modal
 * props {setTrigger, settingsKey, settingsData, setSettingsData(full)}.
 */

/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { EB_LINKS } from "../../../../controls/src/helpers/ebLinks";
import { useRef, useState } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';

/**
 * Internal dependencies
 */
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import Segmented from '../ui/Segmented';
import { useEbSettings } from '../../context/SettingsContext';
import isServiceConnected, { hasRecaptchaKeys } from './isServiceConnected';
import Facebook from '../modal/facebook';
import GoogleMaps from '../modal/googleMaps';
import Instagram from '../modal/instagram';
import OpenseaNft from '../modal/openseaNft';
import Openverse from '../modal/openverse';

/**
 * The 5 free services, in their historical order.
 *
 * @return {Object} Services keyed by eb_settings key.
 */
export const getDefaultConnectedServices = () => ( {
	facebookToken: {
		// Stopgap SVG — design to ship logo-facebook.png matching the other integration logos.
		logo: `${ EssentialBlocksLocalize.image_url }/admin/logo-facebook.svg`,
		title: __( 'Facebook', 'essential-blocks' ),
		description: __(
			'Show your Facebook Page feed on your site with a Page Access Token and Page ID.',
			'essential-blocks'
		),
		doc: EB_LINKS.docs.facebookToken,
		component: Facebook,
	},
	googleMapApi: {
		logo: `${ EssentialBlocksLocalize.image_url }/admin/logo-google-map.png`,
		title: __( 'Google Maps', 'essential-blocks' ),
		description: __(
			'Add a Google Maps API key to show interactive maps with the Google Maps block.',
			'essential-blocks'
		),
		doc: EB_LINKS.docs.googleMapsApi,
		component: GoogleMaps,
	},
	instagramToken: {
		logo: `${ EssentialBlocksLocalize.image_url }/admin/logo-instagram.png`,
		title: __( 'Instagram', 'essential-blocks' ),
		description: __(
			'Show your Instagram feed on your site by adding an Instagram access token.',
			'essential-blocks'
		),
		doc: EB_LINKS.docs.instagramToken,
		component: Instagram,
	},
	openseaApi: {
		logo: `${ EssentialBlocksLocalize.image_url }/admin/logo-opensea.png`,
		title: 'OpenSea NFT',
		description: __(
			'Display OpenSea NFT items, collections and wallets by adding your API key.',
			'essential-blocks'
		),
		doc: EB_LINKS.docs.openseaApi,
		component: OpenseaNft,
	},
	openverseApi: {
		logo: `${ EssentialBlocksLocalize.image_url }/admin/logo-openverse.png`,
		title: 'Openverse',
		description: __(
			'Get unlimited Openverse images with an API key from your email and project name.',
			'essential-blocks'
		),
		doc: EB_LINKS.docs.openverseApi,
		component: Openverse,
	},
} );

// Logos with black artwork: they get a light chip in the dark theme.
const DARK_ART_LOGOS = [ 'openverseApi', 'mailchimp' ];

// Figma copy for the services Pro adds through the filter.
const PRO_COPY = () => ( {
	reCaptcha: {
		title: 'reCAPTCHA',
		description: __(
			'Protect the Form block from spam with your reCAPTCHA site key and secret key.',
			'essential-blocks'
		),
		isConnected: hasRecaptchaKeys,
	},
	mailchimp: {
		title: 'Mailchimp',
		description: __(
			'Collect subscribers from the Form block by adding your Mailchimp API key.',
			'essential-blocks'
		),
	},
} );

const ArrowIcon = () => (
	<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
		<path d="M7 17 17 7M7 7h10v10" />
	</svg>
);

/**
 * @return {JSX.Element} Service cards + configure modal.
 */
export default function ConnectedServices() {
	const { settings: settingsData, loading, setLocal } = useEbSettings();
	const setSettingsData = ( next ) => setLocal( next ?? {}, { replace: true } );

	// Filter applied at render, so Pro (loaded after this bundle) is included.
	const filtered = applyFilters(
		'eb_admin_option_integrations',
		getDefaultConnectedServices()
	);
	const copy = PRO_COPY();
	const services = Object.fromEntries(
		Object.entries( filtered ).map( ( [ key, item ] ) => [
			key,
			copy[ key ] ? { ...item, ...copy[ key ] } : item,
		] )
	);

	// Filter: All / Connected / Not connected, with live counts.
	const [ filter, setFilter ] = useState( 'all' );
	const isConnected = ( key ) =>
		! loading && isServiceConnected( services[ key ], settingsData?.[ key ] );
	const keys = Object.keys( services );
	const connectedCount = keys.filter( isConnected ).length;
	const visible = keys.filter( ( key ) => {
		if ( filter === 'connected' ) {
			return isConnected( key );
		}
		if ( filter === 'disconnected' ) {
			return ! isConnected( key );
		}
		return true;
	} );

	const [ open, setOpen ] = useState( false );
	const [ activeKey, setActiveKey ] = useState( '' );
	// Keep the item object: Pro components stay usable even if the filter
	// output changes between renders.
	const [ activeItem, setActiveItem ] = useState( null );
	const opener = useRef( null );

	const openModal = ( key, event ) => {
		opener.current = event?.currentTarget || null;
		setActiveKey( key );
		setActiveItem( services[ key ] );
		setOpen( true );
	};

	// setTrigger( false ) from a modal closes it; focus returns to the
	// Configure button that opened it.
	const setTrigger = ( value ) => {
		setOpen( !! value );
		if ( ! value ) {
			window.requestAnimationFrame( () => opener.current?.focus() );
		}
	};

	const ActiveComponent = activeItem?.component;

	return (
		<>
			<Segmented
				className="eb-integrations__filter"
				label={ __( 'Filter services', 'essential-blocks' ) }
				value={ filter }
				onChange={ setFilter }
				options={ [
					{ value: 'all', label: __( 'All', 'essential-blocks' ), count: keys.length },
					{ value: 'connected', label: __( 'Connected', 'essential-blocks' ), count: connectedCount },
					{
						value: 'disconnected',
						label: __( 'Not connected', 'essential-blocks' ),
						count: keys.length - connectedCount,
					},
				] }
			/>

			{ visible.length === 0 ? (
				<p className="eb-connected-services__empty">
					{ filter === 'connected'
						? __( 'No services connected yet.', 'essential-blocks' )
						: __( 'All services are connected.', 'essential-blocks' ) }
				</p>
			) : (
				<div className="eb-card-grid eb-connected-services">
					{ visible.map( ( item ) => {
						const integration = services[ item ];
						const connected = isConnected( item );
						const titleId = `eb-service-${ item }`;
						return (
							<div
								className="eb-card eb-service-card"
								key={ item }
								role="group"
								aria-labelledby={ titleId }
							>
								<div className="eb-service-card__head">
									<span
										className={ `eb-service-card__icon${
											DARK_ART_LOGOS.includes( item ) ? ' eb-service-card__icon--dark-art' : ''
										}` }
									>
										<img src={ integration.logo } alt="" width="20" height="20" />
									</span>
									<h3 className="eb-service-card__title" id={ titleId }>
										{ integration.title }
									</h3>
									{ connected && (
										<Badge
											tone="active"
											className="eb-service-card__badge"
											icon={ <span className="eb-service-card__dot" aria-hidden="true" /> }
										>
											{ __( 'Connected', 'essential-blocks' ) }
										</Badge>
									) }
								</div>
								<p className="eb-service-card__text">{ integration.description }</p>
								<div className="eb-service-card__footer">
									{ integration.doc ? (
										<a
											target="_blank"
											href={ integration.doc }
											className="eb-service-card__link"
											rel="noopener noreferrer"
											aria-label={ sprintf(
												/* translators: %s: integration name. */
												__( '%s API docs (opens in a new tab)', 'essential-blocks' ),
												integration.title
											) }
										>
											{ __( 'API docs', 'essential-blocks' ) }
											<ArrowIcon />
										</a>
									) : (
										<span />
									) }
									{ integration.component && (
										<Button
											variant={ connected ? 'outline' : 'primary' }
											size="sm"
											disabled={ loading }
											onClick={ ( event ) => openModal( item, event ) }
											aria-label={ sprintf(
												/* translators: %s: integration name. */
												connected
													? __( 'Manage %s', 'essential-blocks' )
													: __( 'Connect %s', 'essential-blocks' ),
												integration.title
											) }
										>
											{ connected
												? __( 'Manage', 'essential-blocks' )
												: __( 'Connect', 'essential-blocks' ) }
										</Button>
									) }
								</div>
							</div>
						);
					} ) }
				</div>
			) }

			{ open && ActiveComponent && (
				<Modal
					title={ activeItem?.title }
					onClose={ () => setTrigger( false ) }
					className="option-modal-compat"
				>
					<ActiveComponent
						setTrigger={ setTrigger }
						settingsKey={ activeKey }
						settingsData={ settingsData }
						setSettingsData={ setSettingsData }
					/>
				</Modal>
			) }
		</>
	);
}
