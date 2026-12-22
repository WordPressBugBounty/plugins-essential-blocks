/**
 * WordPress dependencies
 */
import { RichText, useBlockProps } from "@wordpress/block-editor";
import { BlockProps } from "@essential-blocks/controls";

import attributes from "./attributes";
import QuoteSVG from "./quoteIconSVG";
import { normalizeRating, RatingStars } from "./rating";
import { MaybeLink } from "./links";
const { omit } = lodash;

const Deprecated = [
    {
        attributes: { ...attributes },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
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
                showBlockContent
            } = attributes;

            if (!showBlockContent) {
                return
            }

            const replaceString = (str, find, replace) => {
                if (!str) {
                    return "";
                }
                return str.replace(new RegExp(find, "g"), replace);
            };

            const blockProps = { ...useBlockProps.save() };
            const { className } = blockProps;
            const updatedClassName = replaceString(className, "eb-testimonial-wrapper " + blockId, "").trim();
            const finalProps = { ...useBlockProps.save(), className: updatedClassName };

            return (
                <div {...finalProps}>
                    <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}>
                        <div className={`eb-testimonial-wrapper ${blockId} ${layoutPreset}`} data-id={blockId}>
                            <div className="eb-testimonial-container">
                                <div className={`eb-avatar-container ${avatarInline ? "avatar-inline" : "avatar-basic"} `}>
                                    {imageUrl && (
                                        <div className="image-container">
                                            <div className="eb-avatar-style" />
                                        </div>
                                    )}

                                    {layoutPreset !== "layout-preset-3" && (
                                        <div className="eb-userinfo-container">
                                            <RichText.Content
                                                tagName="p"
                                                className="eb-testimonial-username"
                                                value={userName}
                                            />

                                            <RichText.Content
                                                tagName="p"
                                                className="eb-testimonial-company"
                                                value={companyName}
                                            />

                                            {showRating && !ratingIndivisual && rating != 0 && (
                                                <div className={`eb-testimonial-rating rating-${rating}`}>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="eb-description-container">
                                    {enableQuote && (
                                        <div className="eb-testimonial-quote-style">
                                            <QuoteSVG />
                                        </div>
                                    )}
                                    <RichText.Content tagName="p" className="eb-testimonial-description" value={description} />
                                    {showRating && ratingIndivisual && rating != 0 && (
                                        <div className={`eb-testimonial-rating rating-${rating}`}>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                        </div>
                                    )}
                                </div>

                                {layoutPreset == "layout-preset-3" && (
                                    <div className="eb-userinfo-container">
                                        <RichText.Content tagName="p" className="eb-testimonial-username" value={userName} />

                                        <RichText.Content tagName="p" className="eb-testimonial-company" value={companyName} />

                                        {showRating && !ratingIndivisual && rating != 0 && (
                                            <div className={`eb-testimonial-rating rating-${rating}`}>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: {
            ...omit({ ...attributes }, [
                "layoutPreset",
                "imageOverlayColor",
                "showRating",
                "rating",
                "ratingIndivisual",
            ]),
        },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
            const {
                blockId,
                avatarInline,
                userName,
                companyName,
                description,
                enableQuote,
                classHook,
            } = attributes;

            const replaceString = (str, find, replace) => {
                if (!str) {
                    return "";
                }
                return str.replace(new RegExp(find, "g"), replace);
            };

            const blockProps = { ...useBlockProps.save() };

            const { className } = blockProps;

            const updatedClassName = replaceString(
                className,
                "eb-testimonial-wrapper " + blockId,
                ""
            ).trim();

            const finalProps = {
                ...useBlockProps.save(),
                className: updatedClassName,
            };

            return (
                <div {...finalProps}>
                    <div
                        className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}
                    >
                        <div
                            className={`eb-testimonial-wrapper ${blockId}`}
                            data-id={blockId}
                        >
                            <div className="eb-testimonial-container">
                                <div
                                    className={`eb-avatar-container ${avatarInline
                                        ? "avatar-inline"
                                        : "avatar-basic"
                                        } `}
                                >
                                    <div className="image-container">
                                        <div className="eb-avatar-style" />
                                    </div>
                                    <div className="eb-userinfo-container">
                                        <RichText.Content
                                            tagName="p"
                                            className="eb-testimonial-username"
                                            value={userName}
                                        />

                                        <RichText.Content
                                            tagName="p"
                                            className="eb-testimonial-company"
                                            value={companyName}
                                        />
                                    </div>
                                </div>

                                <div className="eb-description-container">
                                    {enableQuote && (
                                        <div className="eb-testimonial-quote-style">
                                            <QuoteSVG />
                                        </div>
                                    )}
                                    <RichText.Content
                                        tagName="p"
                                        className="eb-testimonial-description"
                                        value={description}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: { ...attributes },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
            const {
                blockId,
                avatarInline,
                userName,
                companyName,
                description,
                enableQuote,
            } = attributes;

            return (
                <div
                    className={`eb-testimonial-wrapper ${blockId}`}
                    data-id={blockId}
                >
                    <div className="eb-testimonial-container">
                        <div
                            className={`eb-avatar-container ${avatarInline ? "avatar-inline" : "avatar-basic"
                                } `}
                        >
                            <div className="image-container">
                                <div className="eb-avatar-style" />
                            </div>
                            <div className="eb-userinfo-container">
                                <RichText.Content
                                    tagName="p"
                                    className="eb-testimonial-username"
                                    value={userName}
                                />

                                <RichText.Content
                                    tagName="p"
                                    className="eb-testimonial-company"
                                    value={companyName}
                                />
                            </div>
                        </div>

                        <div className="eb-description-container">
                            {enableQuote && (
                                <div className="eb-testimonial-quote-style">
                                    <QuoteSVG />
                                </div>
                            )}
                            <RichText.Content
                                tagName="p"
                                className="eb-testimonial-description"
                                value={description}
                            />
                        </div>
                    </div>
                </div>
            );
        },
    },
    // Entry #4 — captures the avatar-as-empty-div save (CSS background-image
    // on `.eb-avatar-style`). The latest save now embeds a real <img> inside
    // that div so the morphing runtime can wrap/animate it; existing posts
    // saved against the empty-div markup continue to validate here.
    {
        attributes: { ...attributes },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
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
            } = attributes;

            if (!showBlockContent) {
                return;
            }

            const replaceString = (str, find, replace) => {
                if (!str) {
                    return "";
                }
                return str.replace(new RegExp(find, "g"), replace);
            };
            attributes.className = replaceString(
                attributes.className,
                "eb-testimonial-wrapper " + blockId,
                ""
            ).trim();

            return (
                <BlockProps.Save attributes={attributes}>
                    <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ''}`}>
                        <div className={`eb-testimonial-wrapper ${blockId} ${layoutPreset}`} data-id={blockId}>
                            <div className="eb-testimonial-container">
                                <div className={`eb-avatar-container ${avatarInline ? "avatar-inline" : "avatar-basic"} `}>
                                    {imageUrl && (
                                        <div className="image-container">
                                            <div className="eb-avatar-style" />
                                        </div>
                                    )}

                                    {layoutPreset !== "layout-preset-3" && (
                                        <div className="eb-userinfo-container">
                                            <RichText.Content tagName="p" className="eb-testimonial-username" value={userName} />
                                            <RichText.Content tagName="p" className="eb-testimonial-company" value={companyName} />
                                            {showRating && !ratingIndivisual && rating != 0 && (
                                                <div className={`eb-testimonial-rating rating-${rating}`}>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                    <i className="fa fa-star" aria-hidden="true"></i>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                <div className="eb-description-container">
                                    {enableQuote && (
                                        <div className="eb-testimonial-quote-style">
                                            <QuoteSVG />
                                        </div>
                                    )}
                                    <RichText.Content tagName="p" className="eb-testimonial-description" value={description} />
                                    {showRating && ratingIndivisual && rating != 0 && (
                                        <div className={`eb-testimonial-rating rating-${rating}`}>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                            <i className="fa fa-star" aria-hidden="true"></i>
                                        </div>
                                    )}
                                </div>

                                {layoutPreset == "layout-preset-3" && (
                                    <div className="eb-userinfo-container">
                                        <RichText.Content tagName="p" className="eb-testimonial-username" value={userName} />
                                        <RichText.Content tagName="p" className="eb-testimonial-company" value={companyName} />
                                        {showRating && !ratingIndivisual && rating != 0 && (
                                            <div className={`eb-testimonial-rating rating-${rating}`}>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                                <i className="fa fa-star" aria-hidden="true"></i>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </BlockProps.Save>
            );
        },
    },
    // Entry #5 — img avatar save as it was before rating normalisation.
    // Its only difference from the current save is that a missing rating
    // renders `rating-undefined`; it exists so the reset-rating variants
    // below can reproduce that markup.
    {
        attributes: { ...attributes },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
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
                showBlockContent
            } = attributes;

            if (!showBlockContent) {
                return
            }

            const replaceString = (str, find, replace) => {
                if (!str) {
                    return "";
                }
                return str.replace(new RegExp(find, "g"), replace);
            };
            attributes.className = replaceString(attributes.className, "eb-testimonial-wrapper " + blockId, "").trim();

            const stars = (
                <div className={`eb-testimonial-rating rating-${rating}`}>
                    <i className="fa fa-star" aria-hidden="true"></i>
                    <i className="fa fa-star" aria-hidden="true"></i>
                    <i className="fa fa-star" aria-hidden="true"></i>
                    <i className="fa fa-star" aria-hidden="true"></i>
                    <i className="fa fa-star" aria-hidden="true"></i>
                </div>
            );

            const userInfo = (
                <div className="eb-userinfo-container">
                    <RichText.Content tagName="p" className="eb-testimonial-username" value={userName} />
                    <RichText.Content tagName="p" className="eb-testimonial-company" value={companyName} />
                    {showRating && !ratingIndivisual && rating != 0 && stars}
                </div>
            );

            return (
                <BlockProps.Save attributes={attributes}>
                    <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ''}`}>
                        <div className={`eb-testimonial-wrapper ${blockId} ${layoutPreset}`} data-id={blockId}>
                            <div className="eb-testimonial-container">
                                <div className={`eb-avatar-container ${avatarInline ? "avatar-inline" : "avatar-basic"} `}>
                                    {imageUrl && (
                                        <div className="image-container">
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
                                    <RichText.Content tagName="p" className="eb-testimonial-description" value={description} />
                                    {showRating && ratingIndivisual && rating != 0 && stars}
                                </div>

                                {layoutPreset == "layout-preset-3" && userInfo}
                            </div>
                        </div>
                    </div>
                </BlockProps.Save>
            );
        },
    },
    // Entry #6 — save before the user name became <cite> with semantic
    // markup on (#728). Only differs from the current save for blocks with
    // semanticMarkup: the user name was a <p>.
    {
        attributes: { ...attributes },
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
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

            const safeRating = normalizeRating(rating);
            const ratingStars = showRating && safeRating !== 0 && <RatingStars rating={safeRating} />;

            const userInfo = (
                <div className="eb-userinfo-container">
                    <MaybeLink url={userNameUrl} newTab={linkNewTab} className="eb-testimonial-username-link">
                        <RichText.Content tagName="p" className="eb-testimonial-username" value={userName} />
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
                                    <RichText.Content
                                        tagName={semanticMarkup ? "blockquote" : "p"}
                                        className="eb-testimonial-description"
                                        value={description}
                                    />
                                    {ratingIndivisual && ratingStars}
                                </div>

                                {layoutPreset === "layout-preset-3" && userInfo}
                            </div>
                        </div>
                    </div>
                </BlockProps.Save>
            );
        },
    },
    // Entry #7 — save before the description paragraph moved inside the
    // <blockquote>. With semantic markup on, the description was the
    // <blockquote> itself, so the paragraph spacing was lost.
    {
        attributes: { ...attributes },
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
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
                                    <RichText.Content
                                        tagName={semanticMarkup ? "blockquote" : "p"}
                                        className="eb-testimonial-description"
                                        value={description}
                                    />
                                    {ratingIndivisual && ratingStars}
                                </div>

                                {layoutPreset === "layout-preset-3" && userInfo}
                            </div>
                        </div>
                    </div>
                </BlockProps.Save>
            );
        },
    },
];

/**
 * Reset-rating recovery (#724).
 *
 * The Rating control's Reset stored `rating: undefined`. The comment
 * delimiter then had no rating, so the block parsed with the default (5)
 * while the saved markup said `rating-undefined`, and validation failed.
 *
 * Each variant below re-runs an earlier save with `rating` declared without
 * a default, so a missing rating renders `rating-undefined` again and the
 * stored markup validates. migrate() then sets the rating to the default.
 * They go last so normal content is matched by the entries above first.
 *
 * @param {Object} entry Deprecation entry whose save prints `rating-${rating}`.
 * @return {Object} The same entry with a default-less rating and a migrate().
 */
const withResetRating = (entry) => ({
    ...entry,
    attributes: {
        ...entry.attributes,
        rating: { type: "number" },
    },
    migrate: (attrs) => ({
        ...attrs,
        rating: normalizeRating(attrs.rating),
    }),
});

// Entries whose save prints `rating-${rating}` (#1 useBlockProps, #4 empty
// div, #5 img). #2 and #3 have no rating markup.
const resetRatingVariants = [Deprecated[4], Deprecated[3], Deprecated[0]].map(withResetRating);

export default [...Deprecated, ...resetRatingVariants];
