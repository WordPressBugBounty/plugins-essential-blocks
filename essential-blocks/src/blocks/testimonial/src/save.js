/**
 * WordPress dependencies
 */
import { RichText } from "@wordpress/block-editor";
import QuoteSVG from "./quoteIconSVG";
import {
BlockProps
} from "@essential-blocks/controls";
import { normalizeRating, RatingStars } from "./rating";
import { MaybeLink } from "./links";

const Save = ({ attributes }) => {
    const {
        blockId,
        avatarInline,
        userName,
        companyName,
        description,
        enableQuote,
        classHook,
        layoutPreset,
        showRating,
        rating,
        ratingIndivisual,
        imageUrl,
        showBlockContent,
        userNameUrl,
        companyUrl,
        linkNewTab,
        semanticMarkup,
    } = attributes;

    if (!showBlockContent) {
        return
    }

    // A reset Rating control stored `undefined`; render the default instead
    // of `rating-undefined` so the block stays valid after reload.
    const safeRating = normalizeRating(rating);
    const ratingStars = showRating && safeRating !== 0 && <RatingStars rating={safeRating} />;

    const userInfo = (
        <div className="eb-userinfo-container">
            <MaybeLink url={userNameUrl} newTab={linkNewTab} className="eb-testimonial-username-link">
                <RichText.Content
                    tagName={semanticMarkup ? "cite" : "p"}
                    className="eb-testimonial-username"
                    value={userName}
                />
            </MaybeLink>
            <MaybeLink url={companyUrl} newTab={linkNewTab} className="eb-testimonial-company-link">
                <RichText.Content tagName="p" className="eb-testimonial-company" value={companyName} />
            </MaybeLink>
            {!ratingIndivisual && ratingStars}
        </div>
    );

    const replaceString = (str, find, replace) => {
        if (!str) {
            return "";
        }
        return str.replace(new RegExp(find, "g"), replace);
    };
    attributes.className = replaceString(attributes.className, "eb-testimonial-wrapper " + blockId, "").trim();

    return (
        <BlockProps.Save attributes={attributes}>
            <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ''}`}>
                <div className={`eb-testimonial-wrapper ${blockId} ${layoutPreset}`} data-id={blockId}>
                    <div className="eb-testimonial-container">
                        <div className={`eb-avatar-container ${avatarInline ? "avatar-inline" : "avatar-basic"} `}>
                            {imageUrl && (
                                <div className="image-container">
                                    {/* Render the avatar as a real <img>
                                        (was a CSS background on an empty
                                        div) so Pro's morphing runtime can
                                        wrap/animate it. The bg-image CSS
                                        for `.eb-avatar-style:empty` still
                                        renders the avatar for legacy
                                        un-resaved posts. */}
                                    <div className="eb-avatar-style">
                                        <img src={imageUrl} alt="" />
                                    </div>
                                </div>
                            )}

                            {layoutPreset !== "layout-preset-3" && userInfo}
                        </div>

                        <div className="eb-description-container">
                            {enableQuote && (
                                <div className="eb-testimonial-quote-style">
                                    <QuoteSVG />
                                </div>
                            )}
                            {semanticMarkup ? (
                                // The paragraph stays inside, so the option
                                // changes markup only, not the spacing.
                                <blockquote className="eb-testimonial-blockquote">
                                    <RichText.Content
                                        tagName="p"
                                        className="eb-testimonial-description"
                                        value={description}
                                    />
                                </blockquote>
                            ) : (
                                <RichText.Content
                                    tagName="p"
                                    className="eb-testimonial-description"
                                    value={description}
                                />
                            )}
                            {ratingIndivisual && ratingStars}
                        </div>

                        {layoutPreset === "layout-preset-3" && userInfo}
                    </div>
                </div>
            </div>
        </BlockProps.Save>
    );
};

export default Save;
