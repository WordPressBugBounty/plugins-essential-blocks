/**
 * Whether a connected service counts as Connected on the Integrations tab.
 *
 * A service may set `isConnected( value )` to say what a usable saved value is
 * (Pro reCAPTCHA needs both keys). Without it, any saved value counts, except
 * the string "undefined" that older saves left for an empty key.
 *
 * @param {Object} service Service entry, as filtered by `eb_admin_option_integrations`.
 * @param {*}      value   Its saved value from eb_settings.
 * @return {boolean} True when the service is connected.
 */
export default function isServiceConnected( service, value ) {
	if ( service && typeof service.isConnected === 'function' ) {
		return !! service.isConnected( value );
	}
	if ( typeof value === 'string' ) {
		const trimmed = value.trim();
		return trimmed !== '' && trimmed !== 'undefined';
	}
	return !! value;
}

/**
 * Pro reCAPTCHA saves JSON `{ recaptchaType, siteKey, secretKey }`; it only
 * works with both keys, so the type alone is not a connection.
 *
 * @param {*} value Saved reCaptcha value (JSON string or object).
 * @return {boolean} True when both keys are filled.
 */
export function hasRecaptchaKeys( value ) {
	let data = value;
	if ( typeof value === 'string' ) {
		try {
			data = JSON.parse( value );
		} catch ( e ) {
			return false;
		}
	}
	if ( ! data || typeof data !== 'object' ) {
		return false;
	}
	const filled = ( key ) => typeof data[ key ] === 'string' && data[ key ].trim() !== '';
	return filled( 'siteKey' ) && filled( 'secretKey' );
}
