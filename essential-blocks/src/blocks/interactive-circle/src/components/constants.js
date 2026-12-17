import { __, sprintf } from "@wordpress/i18n";

// Wrapper (Advanced tab)
export const WRAPPER_MARGIN = "wrpMargin";
export const WRAPPER_PADDING = "wrpPadding";
export const WRAPPER_BG = "wrpBg";
export const WRAPPER_BORDER_SHADOW = "wrpBrdShw";

// Circle
export const CIRCLE_WIDTH = "circleWidth";
export const CIRCLE_MARGIN = "circleMargin";
export const CIRCLE_RING_WIDTH = "circleRingWidth";

// Item (button)
export const ITEM_TYPOGRAPHY = "itemTypo";
export const ITEM_WIDTH = "itemWidth";
export const ITEM_ICON_SIZE = "itemIconSize";
export const ITEM_BORDER_SHADOW = "itemBrdShw";
export const ITEM_ACTIVE_SHADOW = "itemActShw";

// Content panel
export const CONTENT_TITLE_TYPOGRAPHY = "contentTitleTypo";
export const CONTENT_TYPOGRAPHY = "contentTypo";
export const CONTENT_ICON_SIZE = "contentIconSize";
export const CONTENT_PADDING = "contentPadding";
export const CONTENT_MARGIN = "contentMargin";
export const CONTENT_BORDER_SHADOW = "contentBrdShw";

// ACF additional fields
export const EXTRAS_TYPOGRAPHY = "extrasTypo";
export const EXTRAS_PADDING = "extrasPadding";
export const EXTRAS_MARGIN = "extrasMargin";

export const MAX_ITEMS = 8;

export const PRESETS = [
    { label: __("Preset 1 (Full Circle)", "essential-blocks"), value: "preset-1" },
    { label: __("Preset 2 (Semi Circle)", "essential-blocks"), value: "preset-2" },
    { label: __("Preset 3 (Connectors)", "essential-blocks"), value: "preset-3" },
    { label: __("Preset 4 (Droplets)", "essential-blocks"), value: "preset-4" },
];

export const DATA_SOURCES = [
    { label: __("Custom", "essential-blocks"), value: "custom" },
    { label: __("ACF Repeater", "essential-blocks"), value: "acf" },
];

export const EVENTS = [
    { label: __("Click", "essential-blocks"), value: "click" },
    { label: __("Hover", "essential-blocks"), value: "hover" },
];

export const ANIMATIONS = [
    { label: __("None", "essential-blocks"), value: "0" },
    { label: __("Bounce In", "essential-blocks"), value: "1" },
    { label: __("Rotate", "essential-blocks"), value: "2" },
    { label: __("Spinning", "essential-blocks"), value: "3" },
];

export const ITEM_SETTINGS_TABS = [
    { label: __("Button", "essential-blocks"), value: "button" },
    { label: __("Content", "essential-blocks"), value: "content" },
    { label: __("Style", "essential-blocks"), value: "style" },
];

export const ITEM_BG_TYPES = [
    { label: __("Fill", "essential-blocks"), value: "fill" },
    { label: __("Gradient", "essential-blocks"), value: "gradient" },
];

export const NORMAL_HOVER_ACTIVE = [
    { label: __("Normal", "essential-blocks"), value: "normal" },
    { label: __("Hover", "essential-blocks"), value: "hover" },
    { label: __("Active", "essential-blocks"), value: "active" },
];

export const TITLE_TAGS = [
    { label: "H1", value: "h1" },
    { label: "H2", value: "h2" },
    { label: "H3", value: "h3" },
    { label: "H4", value: "h4" },
    { label: "H5", value: "h5" },
    { label: "H6", value: "h6" },
    { label: "P", value: "p" },
];

const DEMO_ICONS = [
    "fas fa-leaf",
    "fas fa-comment",
    "fas fa-map-marker-alt",
    "fas fa-rocket",
    "fas fa-hourglass-half",
    "fas fa-tag",
    "fas fa-star",
    "fas fa-heart",
];

const generateItemId = () =>
    `ic_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

export const getDefaultItem = (index, id) => ({
    id: id || generateItemId(),
    title: sprintfTitle(index),
    contentTitle: "",
    content: sprintfContent(index),
    btnIcon: DEMO_ICONS[index % DEMO_ICONS.length],
    contentIcon: DEMO_ICONS[index % DEMO_ICONS.length],
    isActive: index === 0,
    linkOn: false,
    link: "",
    linkNewTab: false,
    bgType: "fill",
    bgColor: "",
    bgGradient: "",
});

function sprintfTitle(index) {
    /* translators: %d: item number */
    return sprintf(__("Item %d", "essential-blocks"), index + 1);
}

function sprintfContent(index) {
    return sprintf(
        /* translators: %d: item number */
        __(
            "Present your content in an attractive Circle layout item %d. You can highlight key information with click or hover effects and style it as per your preference.",
            "essential-blocks"
        ),
        index + 1
    );
}

// Static ids keep the default attribute deterministic (block validation).
export const DEFAULT_ITEMS = [0, 1, 2, 3, 4, 5].map((i) =>
    getDefaultItem(i, `ic_default_${i + 1}`)
);

export const RING_STYLES = [
    { label: __("Default", "essential-blocks"), value: "" },
    { label: __("Solid", "essential-blocks"), value: "solid" },
    { label: __("Dashed", "essential-blocks"), value: "dashed" },
    { label: __("Dotted", "essential-blocks"), value: "dotted" },
    { label: __("Double", "essential-blocks"), value: "double" },
    { label: __("None", "essential-blocks"), value: "none" },
];
