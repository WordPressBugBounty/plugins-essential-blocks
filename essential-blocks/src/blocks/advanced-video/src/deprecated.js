/**
 * WordPress dependencies
 */
import { useBlockProps } from "@wordpress/block-editor";
import { applyFilters } from "@wordpress/hooks";
import { BlockProps, EBDisplayIconSave } from "@essential-blocks/controls";
import attributes from "./attributes";
import { DEFAULT_IMAGE, isLegacyDefaultImage, isLegacyDefaultPlayIcon } from "./play-icon";

// save() before the default images became host-free: it saved them as
// absolute plugin URLs.
const saveAbsoluteDefaults = ({ attributes }) => {

    const {
        resOption,
        blockId,
        blockMeta,
        videoConfig,
        showBar,
        videoURL,
        videoOptions,
        placeholderImage,
        placeholderPlayIconURL,
        stickyPosition,
        imageOverlay,
        previewImage,
        lightboxPlayIcon,
        customPlayIcon,
        customPlayIconURL,
        classHook,
        lightboxPlayIconType,
        lightboxPlayIconlib,
        customPlayIconlib,
        placeholderCustomPlayIconType,
        stickyVisibilityOption,
        TABstickyVisibilityOption,
        MOBstickyVisibilityOption,
        showDownload,
    } = attributes;

    return (
        <BlockProps.Save attributes={attributes}>
            <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ''}`}>
                <div className={`eb-advanced-video-wrapper ${blockId} ${videoOptions}`} data-id={blockId}>
                    {videoOptions != "lightbox" && (
                        <div className={`eb-player-wrapper ${blockId}`}>
                            <div
                                className={`eb-player-option ${videoOptions} ${stickyPosition}`}
                                data-id={blockId}
                                data-url={videoURL}
                                data-option={videoOptions}
                                data-controls={showBar}
                                data-loop={videoConfig.loop}
                                data-muted={videoConfig.muted}
                                data-playing={videoConfig.autoplay}
                                data-overlay={imageOverlay}
                                data-light={previewImage && previewImage.length > 0 ? previewImage : false}
                                data-customPlayIconType={placeholderCustomPlayIconType}
                                data-customPlayIconLib={customPlayIconlib}
                                data-customPlayIcon={customPlayIcon}
                                data-playicon={
                                    customPlayIconURL && customPlayIconURL.length > 0 ? customPlayIconURL : null
                                }
                                data-stickyVisibility={stickyVisibilityOption}
                                data-stickyVisibilityTAB={TABstickyVisibilityOption}
                                data-stickyVisibilityMOB={MOBstickyVisibilityOption}
                                data-download={showDownload}
                            ></div>
                        </div>
                    )}

                    {videoOptions === "lightbox" && (
                        <>
                            <div
                                id={`myBtn-${blockId}`}
                                className="player-placeholder"
                                style={{
                                    backgroundImage: "url( " + placeholderImage + ")",
                                }}
                            >
                                {lightboxPlayIcon && (
                                    <>
                                        {lightboxPlayIconType == "icon" && <EBDisplayIconSave icon={lightboxPlayIconlib} />}
                                        {lightboxPlayIconType == "image" && placeholderPlayIconURL && (
                                            <img src={placeholderPlayIconURL} alt="" />
                                        )}
                                    </>
                                )}
                            </div>

                            <div id={`eb-modal-${blockId}`} className="eb-modal-player">
                                <div className="eb-player-wrapper">
                                    <span id={`close-${blockId}`} className="eb-modal-close">
                                        &times;
                                    </span>
                                    <div
                                        className={`eb-player-option ${videoOptions}`}
                                        data-id={blockId}
                                        data-url={videoURL}
                                        data-option={videoOptions}
                                        data-loop={videoConfig.loop}
                                        data-muted={videoConfig.muted}
                                        data-playing={false}
                                        data-overlay={imageOverlay}
                                        data-controls={showBar}
                                        data-autoplay="true"
                                    ></div>
                                </div>
                            </div>
                        </>
                    )}
                    {applyFilters("eb_advanced_video_pro_overlay_content_save", "", attributes)}
                </div>
            </div>
        </BlockProps.Save>
    );
};

/*
 * Earlier versions saved the default placeholder image and play icon as
 * absolute URLs of the plugin (`data-light`, `data-playicon`, the lightbox
 * button's background and <img>), and the attributes left them out of the
 * block comment as defaults. Now the defaults are DEFAULT_IMAGE / "" and
 * resolved at runtime, so those blocks need a deprecation, and it must accept
 * any host: the site URL may have changed since. The URLs are read from the
 * saved markup into helper attributes and used in place of the defaults when
 * the old save() is rebuilt. migrate() drops the helpers and maps absolute
 * defaults stored in the comment to the runtime defaults; custom images are
 * kept as they are.
 */
const LEGACY_DEFAULT_SOURCES = {
    ebLegacyLight: {
        type: "string",
        source: "attribute",
        selector: ".eb-player-option",
        attribute: "data-light",
    },
    ebLegacyPlayIcon: {
        type: "string",
        source: "attribute",
        selector: ".eb-player-option",
        attribute: "data-playicon",
    },
    ebLegacyPlaceholderStyle: {
        type: "string",
        source: "attribute",
        selector: ".player-placeholder",
        attribute: "style",
    },
    ebLegacyLightboxIcon: {
        type: "string",
        source: "attribute",
        selector: ".player-placeholder > img",
        attribute: "src",
    },
};

const legacyBackground = (style) => {
    const match = typeof style === "string" ? /^background-image:url\( (.*)\)$/.exec(style) : null;
    return match ? match[1] : undefined;
};

const withSavedDefaults = (attrs) => {
    const background = legacyBackground(attrs.ebLegacyPlaceholderStyle);
    return {
        ...attrs,
        previewImage:
            attrs.previewImage === DEFAULT_IMAGE && attrs.ebLegacyLight !== undefined
                ? attrs.ebLegacyLight
                : attrs.previewImage,
        placeholderImage:
            attrs.placeholderImage === DEFAULT_IMAGE && background !== undefined ? background : attrs.placeholderImage,
        customPlayIconURL:
            !attrs.customPlayIconURL && attrs.ebLegacyPlayIcon !== undefined
                ? attrs.ebLegacyPlayIcon
                : attrs.customPlayIconURL,
        placeholderPlayIconURL:
            !attrs.placeholderPlayIconURL && attrs.ebLegacyLightboxIcon !== undefined
                ? attrs.ebLegacyLightboxIcon
                : attrs.placeholderPlayIconURL,
    };
};

const migrateDefaultImages = (attrs) => {
    const { ebLegacyLight, ebLegacyPlayIcon, ebLegacyPlaceholderStyle, ebLegacyLightboxIcon, ...rest } = attrs;
    return {
        ...rest,
        previewImage: isLegacyDefaultImage(rest.previewImage) ? DEFAULT_IMAGE : rest.previewImage,
        placeholderImage: isLegacyDefaultImage(rest.placeholderImage) ? DEFAULT_IMAGE : rest.placeholderImage,
        customPlayIconURL: isLegacyDefaultPlayIcon(rest.customPlayIconURL) ? "" : rest.customPlayIconURL,
        placeholderPlayIconURL: isLegacyDefaultPlayIcon(rest.placeholderPlayIconURL) ? "" : rest.placeholderPlayIconURL,
    };
};

const acceptSavedDefaults = (entry) => ({
    ...entry,
    attributes: { ...entry.attributes, ...LEGACY_DEFAULT_SOURCES },
    save: (props) => entry.save({ ...props, attributes: withSavedDefaults(props.attributes) }),
    migrate: migrateDefaultImages,
});

// The default videoURL changed in 6.5.1 and again in 6.6.0. A block that kept
// a default never stored videoURL, so its saved markup holds the URL that was
// the default when it was saved. Parse it with that default so it still
// validates and keeps its video.
const withDefaultVideoURL = (url) => ({
    ...attributes,
    videoURL: {
        type: "string",
        default: url,
    },
});

// Saved 6.5.1 – 6.5.x.
const v651Attributes = withDefaultVideoURL(
    "https://www.youtube.com/watch?v=EzPqSzadAkc",
);

// Saved before 6.5.1.
const legacyAttributes = withDefaultVideoURL(
    "https://www.youtube.com/watch?v=PnZx4ZOMyzI",
);

const deprecated = [
    {
        // Saved in 6.6.0: the current default video, absolute default images.
        attributes,
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        save: saveAbsoluteDefaults,
    },
    {
        attributes: v651Attributes,
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        save: saveAbsoluteDefaults,
    },
    {
        attributes: legacyAttributes,
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        save: saveAbsoluteDefaults,
    },
    {
        attributes: { ...legacyAttributes },
        supports: {
            anchor: true,
        },
        save: (props) => {
            const { attributes } = props;
            const {
                resOption,
                blockId,
                blockMeta,
                videoConfig,
                showBar,
                videoURL,
                videoOptions,
                placeholderImage,
                placeholderPlayIconURL,
                stickyPosition,
                imageOverlay,
                previewImage,
                lightboxPlayIcon,
                customPlayIcon,
                customPlayIconURL,
                classHook,
                lightboxPlayIconType,
                lightboxPlayIconlib,
                customPlayIconlib,
                placeholderCustomPlayIconType,
                stickyVisibilityOption,
                TABstickyVisibilityOption,
                MOBstickyVisibilityOption,
                showDownload,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}>
                        <div className={`eb-advanced-video-wrapper ${blockId} ${videoOptions}`} data-id={blockId}>
                            {videoOptions != "lightbox" && (
                                <div className={`eb-player-wrapper ${blockId}`}>
                                    <div
                                        className={`eb-player-option ${videoOptions} ${stickyPosition}`}
                                        data-id={blockId}
                                        data-url={videoURL}
                                        data-option={videoOptions}
                                        data-controls={showBar}
                                        data-loop={videoConfig.loop}
                                        data-muted={videoConfig.muted}
                                        data-playing={videoConfig.autoplay}
                                        data-overlay={imageOverlay}
                                        data-light={previewImage && previewImage.length > 0 ? previewImage : false}
                                        data-customPlayIconType={placeholderCustomPlayIconType}
                                        data-customPlayIconLib={customPlayIconlib}
                                        data-customPlayIcon={customPlayIcon}
                                        data-playicon={
                                            customPlayIconURL && customPlayIconURL.length > 0 ? customPlayIconURL : null
                                        }
                                        data-stickyVisibility={stickyVisibilityOption}
                                        data-stickyVisibilityTAB={TABstickyVisibilityOption}
                                        data-stickyVisibilityMOB={MOBstickyVisibilityOption}
                                        data-download={showDownload}
                                    ></div>
                                </div>
                            )}

                            {videoOptions === "lightbox" && (
                                <>
                                    <div
                                        id={`myBtn-${blockId}`}
                                        className="player-placeholder"
                                        style={{
                                            backgroundImage: "url( " + placeholderImage + ")",
                                        }}
                                    >
                                        {lightboxPlayIcon && (
                                            <>
                                                {lightboxPlayIconType == "icon" && <i className={lightboxPlayIconlib} />}
                                                {lightboxPlayIconType == "image" && placeholderPlayIconURL && (
                                                    <img src={placeholderPlayIconURL} alt="" />
                                                )}
                                            </>
                                        )}
                                    </div>

                                    <div id={`eb-modal-${blockId}`} className="eb-modal-player">
                                        <div className="eb-player-wrapper">
                                            <span id={`close-${blockId}`} className="eb-modal-close">
                                                &times;
                                            </span>
                                            <div
                                                className={`eb-player-option ${videoOptions}`}
                                                data-id={blockId}
                                                data-url={videoURL}
                                                data-option={videoOptions}
                                                data-loop={videoConfig.loop}
                                                data-muted={videoConfig.muted}
                                                data-playing={false}
                                                data-overlay={imageOverlay}
                                                data-controls={showBar}
                                                data-autoplay="true"
                                            ></div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: { ...legacyAttributes },
        supports: {
            anchor: true,
        },
        save: (props) => {
            const { attributes } = props;
            const {
                resOption,
                blockId,
                blockMeta,
                videoConfig,
                showBar,
                videoURL,
                videoOptions,
                placeholderImage,
                placeholderPlayIconURL,
                stickyPosition,
                imageOverlay,
                previewImage,
                lightboxPlayIcon,
                customPlayIcon,
                customPlayIconURL,
                classHook,
                lightboxPlayIconType,
                lightboxPlayIconlib,
                customPlayIconlib,
                placeholderCustomPlayIconType,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}>
                        <div className={`eb-advanced-video-wrapper ${blockId} ${videoOptions}`} data-id={blockId}>
                            {videoOptions != "lightbox" && (
                                <div className={`eb-player-wrapper ${blockId}`}>
                                    <div
                                        className={`eb-player-option ${videoOptions} ${stickyPosition}`}
                                        data-id={blockId}
                                        data-url={videoURL}
                                        data-option={videoOptions}
                                        data-controls={showBar}
                                        data-loop={videoConfig.loop}
                                        data-muted={videoConfig.muted}
                                        data-playing={videoConfig.autoplay}
                                        data-overlay={imageOverlay}
                                        data-light={previewImage && previewImage.length > 0 ? previewImage : false}
                                        data-customPlayIconType={placeholderCustomPlayIconType}
                                        data-customPlayIconLib={customPlayIconlib}
                                        data-customPlayIcon={customPlayIcon}
                                        data-playicon={
                                            customPlayIconURL && customPlayIconURL.length > 0 ? customPlayIconURL : null
                                        }
                                    ></div>
                                </div>
                            )}

                            {videoOptions === "lightbox" && (
                                <>
                                    <div
                                        id={`myBtn-${blockId}`}
                                        className="player-placeholder"
                                        style={{
                                            backgroundImage: "url( " + placeholderImage + ")",
                                        }}
                                    >
                                        {lightboxPlayIcon && (
                                            <>
                                                {lightboxPlayIconType == "icon" && (
                                                    <i className={lightboxPlayIconlib} />
                                                )}
                                                {lightboxPlayIconType == "image" && placeholderPlayIconURL && (
                                                    <img src={placeholderPlayIconURL} alt="" />
                                                )}
                                            </>
                                        )}
                                    </div>

                                    <div id={`eb-modal-${blockId}`} className="eb-modal-player">
                                        <div className="eb-player-wrapper">
                                            <span id={`close-${blockId}`} className="eb-modal-close">
                                                &times;
                                            </span>
                                            <div
                                                className={`eb-player-option ${videoOptions}`}
                                                data-id={blockId}
                                                data-url={videoURL}
                                                data-option={videoOptions}
                                                data-loop={videoConfig.loop}
                                                data-muted={videoConfig.muted}
                                                data-playing={false}
                                                data-overlay={imageOverlay}
                                                data-controls={showBar}
                                                data-autoplay="true"
                                            ></div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: {
            ...legacyAttributes,
        },
        supports: {
            anchor: true,
        },
        save: (props) => {
            const { attributes } = props;

            const {
                resOption,
                blockId,
                blockMeta,
                videoConfig,
                showBar,
                videoURL,
                videoOptions,
                placeholderImage,
                placeholderPlayIconURL,
                stickyPosition,
                imageOverlay,
                previewImage,
                lightboxPlayIcon,
                customPlayIcon,
                customPlayIconURL,
                classHook,
                lightboxPlayIconType,
                lightboxPlayIconlib,
                customPlayIconlib,
                placeholderCustomPlayIconType,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}>
                        <div className={`eb-advanced-video-wrapper ${blockId} ${videoOptions}`} data-id={blockId}>
                            {videoOptions != "lightbox" && (
                                <div className={`eb-player-wrapper ${blockId}`}>
                                    <div
                                        className={`eb-player-option ${videoOptions} ${stickyPosition}`}
                                        data-id={blockId}
                                        data-url={videoURL}
                                        data-option={videoOptions}
                                        data-controls={showBar}
                                        data-loop={videoConfig.loop}
                                        data-muted={videoConfig.muted}
                                        data-playing={videoConfig.autoplay}
                                        data-overlay={imageOverlay}
                                        data-light={previewImage && previewImage.length > 0 ? previewImage : false}
                                        data-customPlayIconType={placeholderCustomPlayIconType}
                                        data-customPlayIconLib={customPlayIconlib}
                                        data-customPlayIcon={customPlayIcon}
                                        data-playicon={
                                            customPlayIconURL && customPlayIconURL.length > 0 ? customPlayIconURL : null
                                        }
                                    ></div>
                                </div>
                            )}

                            {videoOptions === "lightbox" && (
                                <>
                                    <div
                                        id={`myBtn-${blockId}`}
                                        className="player-placeholder"
                                        style={{
                                            backgroundImage: "url( " + placeholderImage + ")",
                                        }}
                                    >
                                        {lightboxPlayIcon && (
                                            <>
                                                {lightboxPlayIconType == "icon" && (
                                                    <i className={lightboxPlayIconlib} />
                                                )}
                                                {lightboxPlayIconType == "image" && placeholderPlayIconURL && (
                                                    <img src={placeholderPlayIconURL} alt="" />
                                                )}
                                            </>
                                        )}
                                    </div>

                                    <div id={`eb-modal-${blockId}`} className="eb-modal-player">
                                        <div className="eb-player-wrapper">
                                            <span id={`close-${blockId}`} className="eb-modal-close">
                                                &times;
                                            </span>
                                            <div
                                                className={`eb-player-option ${videoOptions}`}
                                                data-id={blockId}
                                                data-url={videoURL}
                                                data-option={videoOptions}
                                                data-loop={videoConfig.loop}
                                                data-muted={videoConfig.muted}
                                                data-playing={false}
                                                data-overlay={imageOverlay}
                                                data-controls={showBar}
                                                data-autoplay="true"
                                            ></div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: {
            ...legacyAttributes,
            videoURL: {
                type: "string",
                default: "http://www.youtube.com/watch?v=PnZx4ZOMyzI",
            },
            previewImage: {
                type: "string",
                default: "https://essential-blocks.com/wp-content/uploads/2022/05/adv-video-placeholder.png",
            },
            placeholderImage: {
                type: "string",
                default: "https://essential-blocks.com/wp-content/uploads/2022/05/adv-video-placeholder.png",
            },
            customPlayIconURL: {
                type: "string",
                default: "https://essential-blocks.com/wp-content/uploads/2022/05/adv-video-playicon.svg",
            },
            placeholderPlayIconURL: {
                type: "string",
                default: "https://essential-blocks.com/wp-content/uploads/2022/05/adv-video-playicon.svg",
            },
        },
        supports: {
            anchor: true,
        },
        save: (props) => {
            const { attributes } = props;
            const {
                resOption,
                blockId,
                blockMeta,
                videoConfig,
                showBar,
                videoURL,
                videoOptions,
                placeholderImage,
                placeholderPlayIconURL,
                stickyPosition,
                imageOverlay,
                previewImage,
                lightboxPlayIcon,
                customPlayIcon,
                customPlayIconURL,
                classHook,
                lightboxPlayIconType,
                lightboxPlayIconlib,
                customPlayIconlib,
                placeholderCustomPlayIconType,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}>
                        <div className={`eb-advanced-video-wrapper ${blockId} ${videoOptions}`} data-id={blockId}>
                            {videoOptions != "lightbox" && (
                                <div className={`eb-player-wrapper ${blockId}`}>
                                    <div
                                        className={`eb-player-option ${videoOptions} ${stickyPosition}`}
                                        data-id={blockId}
                                        data-url={videoURL}
                                        data-option={videoOptions}
                                        data-controls={showBar}
                                        data-loop={videoConfig.loop}
                                        data-muted={videoConfig.muted}
                                        data-playing={videoConfig.autoplay}
                                        data-overlay={imageOverlay}
                                        data-light={previewImage && previewImage.length > 0 ? previewImage : false}
                                        data-customPlayIconType={placeholderCustomPlayIconType}
                                        data-customPlayIconLib={customPlayIconlib}
                                        data-customPlayIcon={customPlayIcon}
                                        data-playicon={
                                            customPlayIconURL && customPlayIconURL.length > 0 ? customPlayIconURL : null
                                        }
                                    ></div>
                                </div>
                            )}

                            {videoOptions === "lightbox" && (
                                <>
                                    <div
                                        id={`myBtn-${blockId}`}
                                        className="player-placeholder"
                                        style={{
                                            backgroundImage: "url( " + placeholderImage + ")",
                                        }}
                                    >
                                        {lightboxPlayIcon && (
                                            <>
                                                {lightboxPlayIconType == "icon" && (
                                                    <i className={lightboxPlayIconlib} />
                                                )}
                                                {lightboxPlayIconType == "image" && placeholderPlayIconURL && (
                                                    <img src={placeholderPlayIconURL} alt="" />
                                                )}
                                            </>
                                        )}
                                    </div>

                                    <div id={`eb-modal-${blockId}`} className="eb-modal-player">
                                        <div className="eb-player-wrapper">
                                            <span id={`close-${blockId}`} className="eb-modal-close">
                                                &times;
                                            </span>
                                            <div
                                                className={`eb-player-option ${videoOptions}`}
                                                data-id={blockId}
                                                data-url={videoURL}
                                                data-option={videoOptions}
                                                data-loop={videoConfig.loop}
                                                data-muted={videoConfig.muted}
                                                data-playing={false}
                                                data-overlay={imageOverlay}
                                                data-controls={showBar}
                                                data-autoplay="true"
                                            ></div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            );
        },
    },
];

// Every entry but the last saved the plugin's own default images. The last
// one predates them: its defaults were fixed essential-blocks.com URLs.
export default deprecated.map((entry, index) =>
    index < deprecated.length - 1 ? acceptSavedDefaults(entry) : entry
);
