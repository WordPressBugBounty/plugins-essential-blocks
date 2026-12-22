/**
 * Rating helpers shared by edit.js, save.js and deprecated.js.
 */
export const RATING_MAX = 5;
export const RATING_DEFAULT = 5;

/**
 * Turn a stored rating into a value save() can render.
 *
 * A missing or non-numeric rating (the Rating control's Reset used to store
 * `undefined`) falls back to the attribute default, so the markup never
 * contains `rating-undefined`. Values are clamped to 0-5 and rounded to the
 * nearest half star.
 *
 * @param {*} rating Stored rating attribute.
 * @return {number} Rating between 0 and 5 in steps of 0.5.
 */
export const normalizeRating = ( rating ) => {
    if ( rating === undefined || rating === null || rating === "" ) {
        return RATING_DEFAULT;
    }
    const value = Number( rating );
    if ( ! Number.isFinite( value ) ) {
        return RATING_DEFAULT;
    }
    return Math.min( RATING_MAX, Math.max( 0, Math.round( value * 2 ) / 2 ) );
};

/**
 * Class suffix for a rating: 4 -> "rating-4", 4.5 -> "rating-4-5".
 *
 * Whole ratings keep the class they always had.
 *
 * @param {number} rating Normalised rating.
 * @return {string} Class name.
 */
const ratingClassName = ( rating ) =>
    `rating-${ String( rating ).replace( ".", "-" ) }`;

/**
 * Icon classes for the five stars. Whole ratings use five `fa fa-star`
 * icons, exactly as before; a half rating swaps the star after the last full
 * one for a half star.
 *
 * @param {number} rating Normalised rating.
 * @return {string[]} Five icon class strings.
 */
const ratingStarIcons = ( rating ) => {
    const full = Math.floor( rating );
    const hasHalf = rating - full === 0.5;
    return Array.from( { length: RATING_MAX }, ( _, index ) =>
        hasHalf && index === full ? "fa fa-star-half-stroke" : "fa fa-star"
    );
};

/**
 * Star markup used by edit and save.
 *
 * The editor passes `label`; the frontend label is added in PHP so it
 * follows the site language without changing the saved markup.
 *
 * @param {Object} props        Component props.
 * @param {number} props.rating Normalised rating.
 * @param {string} props.label  Optional accessible label.
 */
export const RatingStars = ( { rating, label } ) => (
    <div
        className={ `eb-testimonial-rating ${ ratingClassName( rating ) }` }
        { ...( label ? { role: "img", "aria-label": label } : {} ) }
    >
        { ratingStarIcons( rating ).map( ( icon, index ) => (
            <i key={ index } className={ icon } aria-hidden="true"></i>
        ) ) }
    </div>
);
