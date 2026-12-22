/**
 * Advanced Video — native <video> runtime.
 *
 * AdvancedVideo::render_callback() renders self-hosted files (mp4/webm/ogg/
 * mov/m4v) as a real <video> in the server HTML, reproducing the DOM
 * react-player would mount (`.eb-react-player` > `video`, and
 * `.react-player__preview` for Image Overlay) so existing CSS applies
 * unchanged. Players it rendered carry `data-eb-native="1"`; this script drives
 * only those, and loads instead of react-player, react-dom, the vendor bundle
 * and the HLS/DASH/FLV adapters.
 *
 * YouTube URLs get a thumbnail + play button (server-rendered); the real
 * iframe is mounted on click, or near the screen after load for autoplaying
 * blocks. Vimeo, lightbox and a YouTube player under the Pro overlay keep
 * react-player. The Pro overlay's play/mute buttons on a <video> are bound
 * here (initMediaControls).
 *
 * Behaviour mirrored from frontend.js:
 * - Image Overlay: the preview is shown and nothing loads until it's clicked;
 *   the click starts playback with the saved mute setting. With Autoplay the
 *   preview is a poster: it goes away by itself when the player would
 *   autoplay (below), and the video starts muted.
 * - Sticky: the same ./sticky helper frontend.js uses.
 * - Autoplay: every autoplaying player is rendered with `data-eb-lazy-autoplay`
 *   (and `preload="none"` unless the server couldn't resolve its size). Once
 *   the page has loaded, players on screen start and the rest start about one
 *   screen before they scroll into view. No video bytes compete with the
 *   page's own assets, and ten autoplaying videos don't all download up front.
 *   The server reserves each file's real aspect ratio, so a player never
 *   changes size when its video arrives.
 *
 * Written without object spread, for...of, classes or async: those make Babel
 * import @babel/runtime helpers, which webpack splits into a vendors chunk the
 * block-level enqueue pipeline doesn't ship.
 */
import { initStickyPlayer } from "./sticky";

(function () {
    // One viewport ahead: large files need a head start to show a frame by
    // the time they are on screen.
    var LAZY_ROOT_MARGIN = "100% 0px";

    function safePlay(video) {
        var p = video.play();
        if (p && typeof p.catch === "function") {
            // Autoplay can be refused (e.g. unmuted without a user gesture) —
            // the same outcome react-player had; stay paused quietly.
            p.catch(function () {});
        }
    }

    /**
     * Start a player in a way that survives page optimisers.
     *
     * Video lazy-loaders (xSpeed, and others built the same way) watch for a
     * <video> that gains `preload="auto"` or `autoplay`, strip its `src`,
     * reload it later when it nears the viewport — which rejects any pending
     * play() — and restore `autoplay` only if the element carried the
     * attribute when they took it over. So set the `autoplay` attribute, not
     * `preload`, before calling play(): without an optimiser play() starts the
     * video; with one, `autoplay` survives the reload and starts it then.
     * Found on essential-blocks.com, where the below-the-fold videos otherwise
     * stayed paused.
     */
    function startPlayback(video) {
        video.autoplay = true;
        safePlay(video);
    }

    function whenVisible(el, start) {
        if (!("IntersectionObserver" in window)) {
            start();
            return;
        }
        var observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        observer.disconnect();
                        start();
                    }
                });
            },
            { rootMargin: LAZY_ROOT_MARGIN }
        );
        observer.observe(el);
    }

    /**
     * Image Overlay + Autoplay: keep the image up for the block's Overlay
     * Duration (`data-eb-overlay-delay`, seconds) once the player is on
     * screen. A visitor's click starts the video sooner through the usual
     * click path.
     */
    function afterOverlayDelay(playerOption, start) {
        var seconds = parseFloat(playerOption.getAttribute("data-eb-overlay-delay"));
        if (seconds > 0) {
            setTimeout(start, seconds * 1000);
        } else {
            start();
        }
    }

    function playWhenVisible(video) {
        whenVisible(video, function () {
            startPlayback(video);
        });
    }

    // Custom play icon from an icon library: rendered with the same helper
    // frontend.js uses (the server emits an empty slot for it).
    function renderIconSlot(scope, playerOption) {
        var iconSlot = scope.querySelector("[data-eb-play-icon]");
        if (!iconSlot) {
            return;
        }
        var lib = iconSlot.getAttribute("data-eb-play-icon");
        var fe = window.eb_frontend || {};
        if (fe.EBRenderIconWithSVG) {
            iconSlot.innerHTML = fe.EBRenderIconWithSVG(lib, "eb-video-play-icon");
        } else {
            var icon = document.createElement("i");
            icon.className = lib;
            iconSlot.appendChild(icon);
        }
        if (fe.loadSvgIcons) {
            setTimeout(function () {
                fe.loadSvgIcons(playerOption);
            }, 100);
        }
    }

    /**
     * YouTube: the server renders a thumbnail + play button; swap in the real
     * iframe (autoplay=1 is already in data-eb-embed) on click, or — for an
     * autoplaying block — once near the screen after load.
     */
    function mountYouTube(playerOption) {
        if (playerOption.getAttribute("data-eb-mounted") === "1") {
            return;
        }
        var box = playerOption.querySelector(".eb-react-player");
        var src = playerOption.getAttribute("data-eb-embed");
        if (!box || !src) {
            return;
        }
        playerOption.setAttribute("data-eb-mounted", "1");
        var iframe = document.createElement("iframe");
        iframe.src = src;
        iframe.title = "YouTube video player";
        iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
        iframe.setAttribute("allowfullscreen", "");
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        iframe.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%; border: 0;";
        box.innerHTML = "";
        box.appendChild(iframe);
    }

    function initYouTube(playerOption) {
        var facade = playerOption.querySelector(".eb-av-yt-facade");
        if (!facade) {
            return;
        }
        renderIconSlot(facade, playerOption);
        facade.addEventListener("click", function () {
            mountYouTube(playerOption);
        });
    }

    // Returns the function that dismisses the preview and starts the video,
    // or null when there is no Image Overlay preview.
    function initOverlay(playerOption, video) {
        var preview = playerOption.querySelector(".react-player__preview");
        if (!preview) {
            return null;
        }

        renderIconSlot(preview, playerOption);

        var started = false;
        var start = function () {
            if (started) {
                return;
            }
            started = true;
            if (preview.parentNode) {
                preview.parentNode.removeChild(preview);
            }
            video.style.display = "";
            // See startPlayback(): `autoplay` rather than `preload`, so an
            // optimiser reloading the element can't swallow the click.
            startPlayback(video);
        };

        preview.addEventListener("click", start);
        // react-player's preview starts on Enter as well.
        preview.addEventListener("keypress", function (e) {
            if (e.key === "Enter") {
                start();
            }
        });

        return start;
    }

    /**
     * Pro overlay's play/pause and mute buttons.
     *
     * Pro emits the buttons and their CSS but ships no JavaScript; the Free
     * block binds them (frontend.js does the same for react-player). The
     * container's `is-playing` / `is-sound-muted` classes swap the icons, and
     * are painted from the <video>'s own events so native controls, loop and
     * end of playback keep them right.
     *
     * The overlay covers the Image Overlay preview, so Play goes through
     * `startFromPreview` while the preview is still up.
     */
    function initMediaControls(playerOption, video, startFromPreview) {
        var wrapperEl = playerOption.closest(".eb-advanced-video-wrapper");
        var host = wrapperEl && wrapperEl.querySelector(".eb-av-overlay-media");
        if (!host) {
            return;
        }
        var previewUp = !!startFromPreview;

        var paint = function () {
            host.classList.toggle("is-playing", !video.paused && !video.ended);
            host.classList.toggle("is-sound-muted", video.muted);
        };

        var playBtn = host.querySelector(".is-playpause");
        if (playBtn) {
            playBtn.addEventListener("click", function () {
                if (previewUp) {
                    previewUp = false;
                    startFromPreview();
                } else if (video.paused || video.ended) {
                    startPlayback(video);
                } else {
                    video.pause();
                }
            });
        }

        var muteBtn = host.querySelector(".is-mute");
        if (muteBtn) {
            muteBtn.addEventListener("click", function () {
                video.muted = !video.muted;
            });
        }

        ["play", "playing", "pause", "ended", "volumechange"].forEach(function (type) {
            video.addEventListener(type, paint);
        });
        // A click on the preview itself starts the video too.
        video.addEventListener("play", function () {
            previewUp = false;
        });
        paint();
    }

    function isYouTube(playerOption) {
        return playerOption.getAttribute("data-eb-provider") === "youtube";
    }

    // `video` is null for YouTube players.
    function eachPlayer(callback) {
        var players = document.querySelectorAll('.eb-player-option[data-eb-native="1"]');
        Array.prototype.forEach.call(players, function (playerOption) {
            var video = playerOption.querySelector("video");
            if (video || isYouTube(playerOption)) {
                callback(playerOption, video);
            }
        });
    }

    /**
     * Click-to-play players are rendered with `preload="none"` when their size
     * is known, so no bytes load with the page. Chrome only toggles playback on
     * a click on the video area once it has data, so with nothing loaded that
     * click did nothing (the controls' play button still worked). After the
     * browser has handled the click, start it if it is still paused with no
     * data. Browsers that already started it are left alone, so there is no
     * double toggle.
     */
    function initClickToPlay(playerOption, video) {
        // Only players with controls: without them a click never started
        // playback before either, and nothing could pause it again.
        if (
            !video.controls ||
            playerOption.getAttribute("data-eb-lazy-autoplay") === "true" ||
            playerOption.querySelector(".react-player__preview")
        ) {
            return;
        }
        video.addEventListener("click", function () {
            if (video.readyState !== 0) {
                return;
            }
            setTimeout(function () {
                if (video.paused && video.readyState === 0) {
                    startPlayback(video);
                }
            }, 0);
        });
    }

    // A player whose size was unknown holds 16:9 with its poster letterboxed
    // (AdvancedVideo::render_native_player()); take the real shape once.
    // Switch the box to the video's real shape once its metadata arrives:
    // always when the size was unknown (data-eb-fit-meta), otherwise only
    // when the reserved size is wrong (e.g. a rotated phone video whose
    // stored size is landscape), so normal files never shift.
    function fitToMetadata(video) {
        var always = video.hasAttribute("data-eb-fit-meta");
        var fit = function () {
            if (!video.videoWidth || !video.videoHeight) {
                return;
            }
            if (!always) {
                var w = parseFloat(video.getAttribute("width"));
                var h = parseFloat(video.getAttribute("height"));
                var reserved = w > 0 && h > 0 ? w / h : 16 / 9;
                var real = video.videoWidth / video.videoHeight;
                if (Math.abs(real - reserved) / reserved < 0.02) {
                    return;
                }
            }
            var ratio = video.videoWidth + " / " + video.videoHeight;
            video.style.aspectRatio = ratio;
            if (video.parentNode && video.parentNode.style) {
                video.parentNode.style.aspectRatio = ratio;
            }
        };
        if (video.readyState >= 1) {
            fit();
        } else {
            video.addEventListener("loadedmetadata", fit, { once: true });
        }
    }

    function init() {
        eachPlayer(function (playerOption, video) {
            if (video) {
                fitToMetadata(video);
                initMediaControls(playerOption, video, initOverlay(playerOption, video));
                initClickToPlay(playerOption, video);
            } else {
                initYouTube(playerOption);
            }
            if (playerOption.getAttribute("data-option") === "eb-sticky") {
                initStickyPlayer(playerOption);
            }
        });
    }

    // Autoplay waits for `load`, so video downloads never delay the page.
    function initAutoplay() {
        eachPlayer(function (playerOption, video) {
            if (playerOption.getAttribute("data-eb-lazy-autoplay") !== "true") {
                return;
            }
            if (video) {
                var preview = playerOption.querySelector(".react-player__preview");
                if (preview) {
                    // Image Overlay: the image is a poster until the video
                    // starts; dismiss it the same way a click does (the
                    // server rendered the <video> muted for this).
                    whenVisible(playerOption, function () {
                        afterOverlayDelay(playerOption, function () {
                            if (preview.parentNode) {
                                preview.click();
                            }
                        });
                    });
                } else {
                    playWhenVisible(video);
                }
            } else {
                whenVisible(playerOption, function () {
                    // A click during the wait has mounted it already;
                    // mountYouTube() does nothing the second time.
                    afterOverlayDelay(playerOption, function () {
                        mountYouTube(playerOption);
                    });
                });
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
    if (document.readyState === "complete") {
        initAutoplay();
    } else {
        window.addEventListener("load", initAutoplay);
    }
})();
