/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
import { memo } from "@wordpress/element";
import { RichText, MediaUpload } from "@wordpress/block-editor";
import { Button } from "@wordpress/components";
import { useSelect } from "@wordpress/data";
/**
 * Internal dependencies
 */
import Inspector from "./inspector";
import { ReactComponent as Icon } from "./icon.svg";
import Templates from '../../../../patterns/testimonial.json'
import defaultAttributes from './attributes';

import {
    BlockProps,
    BrowseTemplate,
    useResolvedImageUrl,
    withBlockContext
} from "@essential-blocks/controls";

import Style from "./style";
import QuoteSVG from "./quoteIconSVG";
import { normalizeRating, RatingStars, RATING_MAX } from "./rating";
import { getAvatarAlt, getAvatarUrlForSize } from "./avatar";
import { useNewBlockDefaults } from "./new-block";

const Edit = (props) => {
    const { attributes, setAttributes, className, clientId, isSelected, name } = props;
    const {
        resOption,
        blockId,
        blockMeta,
        imageId,
        imageUrl,
        userName,
        companyName,
        description,
        enableQuote,
        classHook,
        layoutPreset,
        showRating,
        rating,
        ratingIndivisual,
        showBlockContent,
        avatarAlt,
        avatarDecorative,
        semanticMarkup,
        imageSize,
    } = attributes;

    useNewBlockDefaults({ clientId, blockId, showBlockContent, setAttributes });

    // Media Library alt text, for the same alt order as the frontend.
    const mediaAlt = useSelect(
        (select) =>
            imageId && !avatarDecorative && !avatarAlt
                ? select("core").getMedia(imageId)?.alt_text
                : "",
        [imageId, avatarDecorative, avatarAlt]
    );
    const userNameTag = semanticMarkup ? "cite" : "p";

    const safeRating = normalizeRating(rating);
    const ratingStars = showRating && safeRating !== 0 && (
        <RatingStars
            rating={safeRating}
            label={sprintf(
                /* translators: 1: rating value, 2: highest rating */
                __("Rated %1$s out of %2$s", "essential-blocks"),
                safeRating,
                RATING_MAX
            )}
        />
    );

    const replaceString = (str, find, replace) => {
        if (str === undefined) {
            return "";
        }
        return str.replace(new RegExp(find, "g"), replace);
    };
    attributes.className = replaceString(attributes.className, "eb-testimonial-wrapper", "");
    attributes.className = replaceString(attributes.className, blockId, "");

    // Editor preview only — resolves eb-dynamic-tags/… URLs to real attachment
    // URLs so the avatar's CSS background-image renders correctly in the editor.
    // The raw dynamic-tag string stays in blockMeta so frontend rendering can
    // re-resolve per page load (see Testimonial.php).
    const resolvedAvatarUrl = useResolvedImageUrl(imageUrl);
    const isDynamicAvatar =
        typeof imageUrl === "string" &&
        imageUrl &&
        resolvedAvatarUrl !== imageUrl;

    // you must declare this variable
    const enhancedProps = {
        ...props,
        blockPrefix: 'eb-testimonial',
        style: <Style {...props} />
    };

    return (
        <>
            {isSelected && showBlockContent && <Inspector attributes={attributes} setAttributes={setAttributes} />}
            <BlockProps.Edit {...enhancedProps}>
                <BrowseTemplate
                    {...props}
                    Icon={Icon}
                    title={"Testimonial"}
                    description={"Choose a template for the Testimonial or start blank."}
                    patterns={Templates}
                />
                {showBlockContent && (
                    <>
                        {isDynamicAvatar && resolvedAvatarUrl && (
                            <style>
                                {`.eb-testimonial-wrapper.${blockId} .eb-avatar-style,.eb-testimonial-wrapper.${blockId}.layout-preset-2 .image-container .eb-avatar-style{background-image:url(${resolvedAvatarUrl}) !important;display:block !important;}`}
                            </style>
                        )}
                        <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}>
                            <div className={`eb-testimonial-wrapper ${blockId} ${layoutPreset}`} data-id={blockId}>
                                <div className="eb-testimonial-container">
                                    <div className="eb-avatar-container">
                                        <div className="image-container">
                                            <div className="eb-avatar-style">
                                                {imageUrl && (
                                                    <img
                                                        src={resolvedAvatarUrl || imageUrl}
                                                        alt={getAvatarAlt({
                                                            decorative: avatarDecorative,
                                                            alt: avatarAlt,
                                                            mediaAlt,
                                                            userName,
                                                        })}
                                                    />
                                                )}
                                            </div>
                                            <MediaUpload
                                                onSelect={(media) =>
                                                    setAttributes({
                                                        imageUrl: getAvatarUrlForSize(media, imageSize),
                                                        imageId: media.id,
                                                    })
                                                }
                                                type="image"
                                                value={imageId}
                                                render={({ open }) =>
                                                    !imageUrl && (
                                                        <Button
                                                            className="eb-testimonial-image components-button"
                                                            label={__("Upload Image", "essential-blocks")}
                                                            icon="format-image"
                                                            onClick={open}
                                                        />
                                                    )
                                                }
                                            />
                                        </div>

                                        {layoutPreset !== "layout-preset-3" && (
                                            <div className="eb-userinfo-container">
                                                <RichText
                                                    tagName={userNameTag}
                                                    className="eb-testimonial-username"
                                                    value={userName}
                                                    onChange={(newName) =>
                                                        setAttributes({
                                                            userName: newName,
                                                        })
                                                    }
                                                />

                                                <RichText
                                                    tagName="p"
                                                    className="eb-testimonial-company"
                                                    value={companyName}
                                                    onChange={(newName) =>
                                                        setAttributes({
                                                            companyName: newName,
                                                        })
                                                    }
                                                />

                                                {!ratingIndivisual && ratingStars}
                                            </div>
                                        )}
                                    </div>

                                    <div className="eb-description-container">
                                        {enableQuote && (
                                            <div className="eb-testimonial-quote-style">
                                                <QuoteSVG />
                                            </div>
                                        )}

                                        {semanticMarkup ? (
                                            <blockquote className="eb-testimonial-blockquote">
                                                <RichText
                                                    tagName="p"
                                                    className="eb-testimonial-description"
                                                    value={description}
                                                    onChange={(newText) => setAttributes({ description: newText })}
                                                />
                                            </blockquote>
                                        ) : (
                                            <RichText
                                                tagName="p"
                                                className="eb-testimonial-description"
                                                value={description}
                                                onChange={(newText) => setAttributes({ description: newText })}
                                            />
                                        )}
                                        {ratingIndivisual && ratingStars}
                                    </div>

                                    {layoutPreset == "layout-preset-3" && (
                                        <div className="eb-userinfo-container">
                                            <RichText
                                                tagName={userNameTag}
                                                className="eb-testimonial-username"
                                                value={userName}
                                                onChange={(newName) => setAttributes({ userName: newName })}
                                            />

                                            <RichText
                                                tagName="p"
                                                className="eb-testimonial-company"
                                                value={companyName}
                                                onChange={(newName) =>
                                                    setAttributes({
                                                        companyName: newName,
                                                    })
                                                }
                                            />

                                            {!ratingIndivisual && ratingStars}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </BlockProps.Edit>
        </>
    );
}
export default memo(withBlockContext(defaultAttributes)(Edit))
