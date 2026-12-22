/**
 * Default images of the block: the placeholder image (Image Overlay and
 * lightbox button) and the play icon (Image Overlay and lightbox button,
 * Icon Type "Image").
 *
 * They are stored without a host so the saved markup does not change with the
 * site URL: the play icon URLs (`customPlayIconURL`, `placeholderPlayIconURL`)
 * are "" and the placeholder images (`previewImage`, `placeholderImage`) are
 * DEFAULT_IMAGE ("" already means "no image" there). The editor and
 * frontend.js resolve them here from the current plugin URL;
 * AdvancedVideo::resolve_default_images() does the same on render.
 *
 * Blocks saved by earlier versions hold the absolute URL of the plugin at save time,
 * possibly on another host. Those are mapped to the current plugin URL too.
 */
export const DEFAULT_PLAY_ICON_PATH = "assets/images/adv-video-playicon.svg";
export const DEFAULT_IMAGE_PATH = "assets/images/adv-video-placeholder.png";
export const DEFAULT_IMAGE = "default";

const LEGACY_PLAY_ICON_RE = /^(?:https?:)?\/\/.*\/assets\/images\/adv-video-playicon\.svg$/i;
const LEGACY_IMAGE_RE = /^(?:https?:)?\/\/.*\/assets\/images\/adv-video-placeholder\.png$/i;

export const isLegacyDefaultPlayIcon = (url) => typeof url === "string" && LEGACY_PLAY_ICON_RE.test(url);
export const isLegacyDefaultImage = (url) => typeof url === "string" && LEGACY_IMAGE_RE.test(url);

const pluginUrl = () => window.EssentialBlocksLocalize?.eb_plugins_url || "";

export const defaultPlayIconUrl = () => `${pluginUrl()}${DEFAULT_PLAY_ICON_PATH}`;
export const defaultImageUrl = () => `${pluginUrl()}${DEFAULT_IMAGE_PATH}`;

/** Play icon to show: an empty URL means the default icon. */
export const playIconUrl = (url) => (url && !isLegacyDefaultPlayIcon(url) ? url : defaultPlayIconUrl());

/** Placeholder image to show: DEFAULT_IMAGE means the bundled image; "" stays "" (no image). */
export const imageUrl = (value) =>
    value === DEFAULT_IMAGE || isLegacyDefaultImage(value) ? defaultImageUrl() : value;
