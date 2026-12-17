/**
 * WordPress dependencies
 */
import { useBlockProps } from "@wordpress/block-editor";
import attributes from "./attributes";
import save from "./save";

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

// Saved 6.5.1 – 6.5.x (the save is unchanged since 6.5.1).
const v651Attributes = withDefaultVideoURL(
    "https://www.youtube.com/watch?v=EzPqSzadAkc",
);

// Saved before 6.5.1.
const legacyAttributes = withDefaultVideoURL(
    "https://www.youtube.com/watch?v=PnZx4ZOMyzI",
);

const deprecated = [
    {
        attributes: v651Attributes,
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        save,
    },
    {
        attributes: legacyAttributes,
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        save,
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

export default deprecated;
