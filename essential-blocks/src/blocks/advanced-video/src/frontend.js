import { createRoot, useRef, useState } from "@wordpress/element";
import ReactPlayer from "react-player";
import { initStickyPlayer } from "./sticky";

/*
 * react-player classifies the URL itself at mount; these mirror its patterns,
 * so a branch here (the cursor shield below) agrees with what the player
 * actually renders — a <video> element for these, an iframe for the rest.
 */
import { isDirectMediaUrl, isStreamingUrl } from "./media-source";
import { playIconUrl, imageUrl } from "./play-icon";

/**
 * Is the Pro overlay cropping YouTube's chrome on this player?
 *
 * `avOverlayEnabled` is never serialised into a data-attribute, so the overlay's
 * own markup is the signal. Must stay in step with the identical condition in
 * Pro's overlay/styles.js — if the two disagree, the embed parameters set here
 * and the crop apply to different players.
 */
const cropsYouTubeChromeFor = (playerOption) => {
    const wrapperEl = playerOption.closest(".eb-advanced-video-wrapper");

    return (
        !!(wrapperEl && wrapperEl.querySelector(".eb-av-overlay")) &&
        /youtube\.com|youtu\.be/i.test(playerOption.getAttribute("data-url") || "") &&
        playerOption.getAttribute("data-controls") !== "true"
    );
};

/**
 * Resolve any SVG icon placeholders a render just produced. Same delay the
 * existing call sites use — the markup has to be in the DOM first.
 */
const queueSvgIcons = (playerOption) => {
    if (!loadSvgIcons) {
        return;
    }
    setTimeout(() => loadSvgIcons(playerOption), 100);
};

/**
 * Run `start` once the page has loaded and `el` is on or about one screen
 * from the viewport — native.js's autoplay timing, so video never competes
 * with the page's own assets.
 */
const whenLoadedAndVisible = (el, start) => {
    const watch = () => {
        if (!("IntersectionObserver" in window)) {
            start();
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    observer.disconnect();
                    start();
                }
            },
            { rootMargin: "100% 0px" }
        );
        observer.observe(el);
    };
    if (document.readyState === "complete") {
        watch();
    } else {
        window.addEventListener("load", watch, { once: true });
    }
};

/**
 * Bind the Pro overlay's media buttons.
 *
 * Pro emits the markup and the CSS; it ships no frontend JavaScript, so the
 * behaviour lives here, on the side that owns react-player. Returns null when
 * the overlay is absent or the author left the controls off, which is the same
 * markup-as-signal approach `cropsYouTubeChromeFor` uses.
 *
 * State is held in this closure rather than React state: every other prop
 * change in this file already flows through an external `root.render(...)`, and
 * adding component state would strand the props those call sites pass.
 */
const createMediaControls = (playerOption, onCommand, posterUp = false) => {
    const wrapperEl = playerOption.closest(".eb-advanced-video-wrapper");
    const host = wrapperEl && wrapperEl.querySelector(".eb-av-overlay-media");
    if (!host) {
        return null;
    }

    const playBtn = host.querySelector(".is-playpause");
    const muteBtn = host.querySelector(".is-mute");

    const state = {
        // An Image Overlay poster holds playback back until it is dismissed
        // (with Autoplay, once the player is on screen), so the button starts
        // as Play.
        playing: !posterUp && playerOption.getAttribute("data-playing") === "true",
        muted: playerOption.getAttribute("data-muted") === "true",
    };

    const paint = () => {
        host.classList.toggle("is-playing", state.playing);
        host.classList.toggle("is-sound-muted", state.muted);
    };

    const controls = {
        state,

        /**
         * Playback changed on its own — via native controls, a loop restarting,
         * or the video ending. Repaint, do not re-render.
         */
        report(next) {
            Object.assign(state, next);
            paint();
        },
    };

    if (playBtn) {
        playBtn.addEventListener("click", () => {
            state.playing = !state.playing;
            paint();
            onCommand(state);
        });
    }

    if (muteBtn) {
        muteBtn.addEventListener("click", () => {
            state.muted = !state.muted;
            paint();
            onCommand(state);
        });
    }

    paint();

    return controls;
};

/**
 * Does this player need a shield for Pro's Custom Cursor?
 *
 * A cross-origin embed (YouTube, Vimeo, …) swallows every pointer event over
 * it, so a cursor effect on the block goes dead the moment the pointer is over
 * the video. A transparent layer above the iframe keeps the events in the page
 * while the video is idle; clicking it starts playback and gets out of the way
 * so the provider's own controls work. Pro marks the block root with
 * `data-eb-cursor` server-side, so it is already there when this mounts.
 *
 * Not needed for a <video> element (events reach the page), in a lightbox (the
 * effect is clipped to the block, not the modal), or when Pro's overlay already
 * sets the iframe to `pointer-events: none`.
 */
const needsCursorShieldFor = (playerOption, url, isLightbox, cropsYouTubeChrome) =>
    !!playerOption.closest("[data-eb-cursor]") &&
    !!url &&
    !isDirectMediaUrl(url) &&
    !isStreamingUrl(url) &&
    !isLightbox &&
    !cropsYouTubeChrome;

const CURSOR_SHIELD_STYLE = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    cursor: "pointer",
    background: "transparent",
};

/**
 * Get SVG functions from global eb_frontend
 */
const {
    EBRenderIconWithSVG,
    loadSvgIcons
} = window.eb_frontend || {};

const AdvancedVideo = (props) => {
    const {
        wrapper,
        _autoplay,
        _muted,
        mediaControls,
        _ctlPlaying,
        _ctlMuted,
        _previewDismissed,
    } = props;

    const playerRef = useRef(null);
    // Driven by react-player's own callbacks, so a pause from the provider's
    // controls brings the cursor shield back. `ready` stays false while an
    // Image Overlay poster is up — that poster is page DOM, no shield needed.
    const [isPlaying, setIsPlaying] = useState(false);
    const [isReady, setIsReady] = useState(false);
    // Set when a shield click did not lead to playback (autoplay blocked, a
    // provider that ignores the API call). The shield then stays down for good,
    // or every click on it would be swallowed and the video never start.
    const [shieldRetired, setShieldRetired] = useState(false);
    const awaitingShieldPlay = useRef(false);
    // A media-button Pause that lands before the provider has started never
    // reaches it: react-player only pauses a player that is already playing,
    // and YouTube was loaded with autoplay when Play mounted it. Held here
    // and applied on the first `onPlay`.
    const hasStarted = useRef(false);
    const pendingPause = useRef(false);
    if (_ctlPlaying === false && !hasStarted.current) {
        pendingPause.current = true;
    } else if (_ctlPlaying === true) {
        pendingPause.current = false;
    }

    let url = wrapper.getAttribute("data-url");
    let controls = wrapper.getAttribute("data-controls") === "true" ? true : false;
    let loop = wrapper.getAttribute("data-loop") === "true" ? true : false;
    let muted = _muted ? _muted : wrapper.getAttribute("data-muted") === "true" ? true : false;
    let autoplay = _autoplay ? _autoplay : wrapper.getAttribute("data-playing") === "true" ? true : false;

    // The media buttons need to be able to set a value to `false`, which the
    // fallbacks above cannot express — `_muted={false}` falls straight through
    // to the data attribute. These are checked for presence instead, so they
    // win outright, and the older props keep their existing meaning.
    if (typeof _ctlPlaying !== "undefined") {
        autoplay = _ctlPlaying;
    }
    if (typeof _ctlMuted !== "undefined") {
        muted = _ctlMuted;
    }

    let imageOverlay = wrapper.getAttribute("data-overlay") === "true" ? true : false;
    // AdvancedVideo.php resolves the default image on render; this covers
    // markup that did not go through it.
    let previewImage = imageUrl(wrapper.getAttribute("data-light"));
    let customPlayIcon = wrapper.getAttribute("data-customPlayIcon") === "true" ? true : false;
    let customPlayIconURL = wrapper.getAttribute("data-playicon");
    let customPlayIconType = wrapper.getAttribute("data-customPlayIconType");
    let customPlayIconLib = wrapper.getAttribute("data-customPlayIconLib");
    let download = wrapper.getAttribute("data-download");
    // Poster Image, set by AdvancedVideo::render_callback() (not saved markup).
    const poster = wrapper.getAttribute("data-eb-poster") || undefined;

    let preview;
    if (imageOverlay === true && previewImage) {
        preview = previewImage;
    } else {
        preview = false;
    }

    let videoPlayIcon;
    if (imageOverlay == true && customPlayIcon == true && customPlayIconType == "image") {
        videoPlayIcon = <img src={playIconUrl(customPlayIconURL)} />;
    } else if (imageOverlay == true && customPlayIcon == true && customPlayIconType == "icon") {
        // Use EBRenderIconWithSVG for all icon types (FontAwesome, Dashicons, SVG URLs, inline SVG)
        if (EBRenderIconWithSVG) {
            const iconHtml = EBRenderIconWithSVG(customPlayIconLib, "eb-video-play-icon");
            videoPlayIcon = <span dangerouslySetInnerHTML={{ __html: iconHtml }} />;
        } else {
            // Fallback to basic icon rendering if SVG functions not available
            videoPlayIcon = <i className={customPlayIconLib}></i>;
        }
    } else {
        videoPlayIcon = null;
    }

    // Check if video is in lightbox mode
    const isLightbox = wrapper.closest('.lightbox') !== null;

    const cropsYouTubeChrome = cropsYouTubeChromeFor(wrapper);

    // Player configuration for different video providers
    const playerConfig = {
        file: {
            attributes: {
                controlsList: download === "false" ? "nodownload" : "",
                poster,
                playsInline: !isLightbox,
                webkitPlaysinline: !isLightbox ? "true" : undefined,
                playsinline: !isLightbox ? "true" : undefined,
            },
        },
        youtube: {
            playerVars: {
                playsinline: !isLightbox ? 1 : 0,
                modestbranding: 1,
                origin: window.location.origin,
                // Suppresses what the crop cannot: the related-video grid and
                // annotations render inside the video area, and keyboard
                // control of a `pointer-events: none` player is misleading.
                ...(cropsYouTubeChrome
                    ? { rel: 0, iv_load_policy: 3, disablekb: 1 }
                    : {}),
            },
        },
        vimeo: {
            playerOptions: {
                playsinline: !isLightbox,
                dnt: true,
            },
        },
    };

    const showCursorShield =
        isReady &&
        !isPlaying &&
        !shieldRetired &&
        needsCursorShieldFor(wrapper, url, isLightbox, cropsYouTubeChrome);

    const playFromShield = () => {
        // Hide first: if the browser refuses to start playback, the visitor
        // can still click the provider's own play button.
        setIsPlaying(true);
        const player = playerRef.current && playerRef.current.getInternalPlayer();
        if (!player) {
            setShieldRetired(true);
            return;
        }
        awaitingShieldPlay.current = true;
        if (typeof player.playVideo === "function") {
            player.playVideo(); // YouTube
        } else if (typeof player.play === "function") {
            const started = player.play(); // Vimeo and most other providers
            if (started && typeof started.catch === "function") {
                started.catch(() => setShieldRetired(true));
            }
        } else {
            setShieldRetired(true);
        }
    };

    return (
        <>
            <ReactPlayer
                ref={playerRef}
                // react-player only reads `controls` on the initial mount — its
                // componentDidUpdate has no live-update branch for it (unlike
                // muted/loop). Tie the element key to `controls` so React mounts
                // a fresh player whenever the value differs, which is how the
                // saved data-controls value gets reflected on the frontend.
                // `controls` is stable within a page load, so the existing
                // autoplay/lightbox/sticky re-renders keep the same key and do
                // not remount (playback state is preserved).
                key={`eb-rp-controls-${controls}`}
                className="eb-react-player"
                width="100%"
                height={isLightbox ? "100%" : "auto"}
                url={url}
                controls={controls}
                loop={loop}
                muted={muted}
                playing={autoplay}
                // react-player hides its preview only when the preview itself
                // is clicked; the media Play button has to drop `light` too.
                light={_previewDismissed ? false : preview}
                playIcon={videoPlayIcon}
                volume={0.5}
                config={playerConfig}
                playsinline={!isLightbox}
                // `onPlay` fires on every play, including the first — react-player
                // calls it unconditionally in handlePlay — so `onStart` would be
                // a strict subset and is not wired.
                //
                // Icons only — never a re-render. A re-render here would feed
                // the same value back through `playing` and could bounce against
                // react-player's own isPlaying guard.
                onReady={() => setIsReady(true)}
                onPlay={() => {
                    awaitingShieldPlay.current = false;
                    hasStarted.current = true;
                    if (pendingPause.current) {
                        pendingPause.current = false;
                        const player = playerRef.current && playerRef.current.getInternalPlayer();
                        if (player && typeof player.pauseVideo === "function") {
                            player.pauseVideo(); // YouTube
                            return;
                        }
                        if (player && typeof player.pause === "function") {
                            player.pause(); // Vimeo, <video> and most others
                            return;
                        }
                    }
                    setIsPlaying(true);
                    if (mediaControls) {
                        mediaControls.report({ playing: true });
                    }
                }}
                onPause={() => {
                    if (awaitingShieldPlay.current) {
                        awaitingShieldPlay.current = false;
                        setShieldRetired(true);
                    }
                    setIsPlaying(false);
                    if (mediaControls) {
                        mediaControls.report({ playing: false });
                    }
                }}
                onEnded={() => {
                    if (!loop) {
                        setIsPlaying(false);
                    }
                    if (mediaControls) {
                        mediaControls.report({ playing: loop ? true : false });
                    }
                }}
                style={{
                    aspectRatio: isLightbox ? 'unset' : '16/9',
                }}
            />
            {showCursorShield && (
                <div
                    className="eb-av-cursor-shield"
                    style={CURSOR_SHIELD_STYLE}
                    onClick={playFromShield}
                    aria-hidden="true"
                />
            )}
        </>
    );
};

document.addEventListener("DOMContentLoaded", () => {
    const advVideoWrappers = document.getElementsByClassName(`eb-advanced-video-wrapper`);
    for (let advVideoWrapper of advVideoWrappers) {

        let playerOptions = advVideoWrapper.getElementsByClassName("eb-player-option");
        let playerOption = playerOptions[0];
        // Skip when the player shell is missing — e.g. block is behind Protected
        // Content, so the wrapper renders but its inner DOM is the password card.
        if (!playerOption) {
            continue;
        }
        // Already rendered as a native <video> by AdvancedVideo::render_callback()
        // and driven by native.js. This script only loads for such a player when
        // another Advanced Video on the same page needs react-player.
        if (playerOption.hasAttribute("data-eb-native")) {
            continue;
        }
        let imageOverlay = playerOption.getAttribute("data-overlay") === "true" ? true : false;

        // sticky
        let option = playerOption.getAttribute("data-option");

        // Create root once and store it
        const root = createRoot(playerOption);

        // Declared before the controls so the click handler can reach it, and
        // assigned straight after — the two are mutually referential.
        let mediaControls = null;

        // Tracks whether Image Overlay's poster is still up. While it is,
        // react-player renders a preview instead of a player, so `playing` and
        // `muted` reach nothing; the first Play click has to mount the real
        // player the same way clicking the poster does.
        const posterUp = imageOverlay && !!playerOption.getAttribute("data-light");
        let posterDismissed = !posterUp;

        // Every render carries `_previewDismissed`, so a later Pause or Mute
        // re-render can never bring the poster back.
        const renderPlayer = (extra = {}) =>
            root.render(
                <AdvancedVideo
                    wrapper={playerOption}
                    mediaControls={mediaControls}
                    {...extra}
                    _previewDismissed={posterDismissed}
                />
            );

        mediaControls = createMediaControls(playerOption, (state) => {
            if (!posterDismissed && state.playing) {
                // Same path as a poster click: drop `light`, mount the provider,
                // start unmuted unless the button says otherwise.
                posterDismissed = true;
                renderPlayer({
                    _autoplay: true,
                    _muted: state.muted,
                    _ctlPlaying: true,
                    _ctlMuted: state.muted,
                });
                queueSvgIcons(playerOption);
                return;
            }

            renderPlayer({
                _ctlPlaying: state.playing,
                _ctlMuted: state.muted,
            });
        }, posterUp);

        renderPlayer();

        if (imageOverlay) {
            playerOption.addEventListener("click", () => {
                posterDismissed = true;
                if (mediaControls) {
                    mediaControls.report({ playing: true, muted: false });
                }

                renderPlayer({ _autoplay: true, _muted: false });

                // Load SVG icons after render (for SVG URLs)
                if (loadSvgIcons) {
                    setTimeout(() => {
                        loadSvgIcons(playerOption);
                    }, 100);
                }
            });
        }

        // Autoplay with Image Overlay: the image is a poster until the video
        // starts on its own, after `load` and once the player is near the
        // screen (as native.js does). Muted, as browsers refuse to start
        // sound without a visitor's gesture.
        if (posterUp && option !== "lightbox" && playerOption.getAttribute("data-playing") === "true") {
            // Overlay Duration: the image stays up this long once on screen.
            const delay = parseFloat(playerOption.getAttribute("data-eb-overlay-delay")) || 0;
            whenLoadedAndVisible(playerOption, () => setTimeout(() => {
                // A click or the media Play button may have started it already.
                if (posterDismissed) {
                    return;
                }
                posterDismissed = true;
                if (mediaControls) {
                    mediaControls.report({ playing: true, muted: true });
                }
                renderPlayer({ _autoplay: true, _muted: true, _ctlPlaying: true, _ctlMuted: true });
                queueSvgIcons(playerOption);
            }, delay * 1000));
        }

        // Load SVG icons after render (for SVG URLs)
        if (loadSvgIcons) {
            setTimeout(() => {
                loadSvgIcons(playerOption);
            }, 100);
        }

        if (option === "eb-sticky") {
            // Shared with native.js — see ./sticky.
            initStickyPlayer(playerOption);
        }

        if (advVideoWrapper.classList.contains("lightbox")) {
            const lightbox = advVideoWrapper.getAttribute("data-id");
            const lightboxWrapper = document.querySelector(`[data-id="${lightbox}"]`);

            let btnId = "#myBtn-" + lightbox;

            // Get the button that opens the modal
            var btn = lightboxWrapper.querySelector(btnId);

            // Get the <span> element that closes the modal
            var span = lightboxWrapper.getElementsByClassName("eb-modal-close")[0];

            // When the user clicks the button, open the modal
            btn.onclick = function () {
                const btnId = this.id;
                const wrapperId = btnId.substring(6);
                const wrapperModalId = "#eb-modal-" + wrapperId;
                const wrapperModal = document.querySelector(wrapperModalId);
                const modalLightbox = wrapperModal.getElementsByClassName("lightbox")[0];
                const modalAutoplay = modalLightbox.getAttribute("data-autoplay");

                wrapperModal.style.display = "block";

                if (modalAutoplay === "true") {
                    renderPlayer({ _autoplay: true, _muted: false });

                    // Load SVG icons after render (for SVG URLs)
                    if (loadSvgIcons) {
                        setTimeout(() => {
                            loadSvgIcons(playerOption);
                        }, 100);
                    }
                }
            };

            // When the user clicks on <span> (x), close the modal
            span.onclick = function () {
                const spanId = this.id;
                const wrapperId = spanId.substring(6);
                const wrapperModalId = "#eb-modal-" + wrapperId;

                var wrapperModal = document.querySelector(wrapperModalId);

                wrapperModal.style.display = "none";
                renderPlayer({ _autoplay: false });

                // Load SVG icons after render (for SVG URLs)
                if (loadSvgIcons) {
                    setTimeout(() => {
                        loadSvgIcons(playerOption);
                    }, 100);
                }
            };

            // When the user clicks anywhere outside of the modal, close it
            window.onclick = function (event) {
                if (event.target.classList.contains("eb-modal-player")) {
                    var wrapperModal = document.getElementById(event.target.id);
                    wrapperModal.style.display = "none";
                    renderPlayer({ _autoplay: false });

                    // Load SVG icons after render (for SVG URLs)
                    if (loadSvgIcons) {
                        setTimeout(() => {
                            loadSvgIcons(playerOption);
                        }, 100);
                    }
                }
            };
        }
    }
});
