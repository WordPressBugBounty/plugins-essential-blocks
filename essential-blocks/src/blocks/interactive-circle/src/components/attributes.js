import {
    generateDimensionsAttributes,
    generateTypographyAttributes,
    generateBackgroundAttributes,
    generateBorderShadowAttributes,
    generateResponsiveRangeAttributes,
} from "@essential-blocks/controls";

import {
    WRAPPER_MARGIN,
    WRAPPER_PADDING,
    WRAPPER_BG,
    WRAPPER_BORDER_SHADOW,
    CIRCLE_WIDTH,
    CIRCLE_MARGIN,
    CIRCLE_RING_WIDTH,
    ITEM_TYPOGRAPHY,
    ITEM_WIDTH,
    ITEM_ICON_SIZE,
    ITEM_BORDER_SHADOW,
    ITEM_ACTIVE_SHADOW,
    CONTENT_TITLE_TYPOGRAPHY,
    CONTENT_TYPOGRAPHY,
    CONTENT_ICON_SIZE,
    CONTENT_PADDING,
    CONTENT_MARGIN,
    CONTENT_BORDER_SHADOW,
    EXTRAS_TYPOGRAPHY,
    EXTRAS_PADDING,
    EXTRAS_MARGIN,
} from "./constants";

const attributes = {
    // Core attributes
    resOption: {
        type: "string",
        default: "Desktop",
    },
    blockId: {
        type: "string",
    },
    blockRoot: {
        type: "string",
        default: "essential_block",
    },
    blockMeta: {
        type: "object",
    },
    classHook: {
        type: "string",
    },

    // General
    preset: {
        type: "string",
        default: "preset-1",
    },
    dataSource: {
        type: "string",
        default: "custom",
    },
    items: {
        type: "array",
        default: [],
    },
    showBtnIcon: {
        type: "boolean",
        default: true,
    },
    showBtnText: {
        type: "boolean",
        default: true,
    },
    showContentIcon: {
        type: "boolean",
        default: false,
    },
    contentTitleTag: {
        type: "string",
        default: "h2",
    },

    // ACF repeater source
    acfRepeater: {
        type: "string",
        default: "",
    },
    acfTitleField: {
        type: "string",
        default: "",
    },
    acfContentField: {
        type: "string",
        default: "",
    },
    acfLinkField: {
        type: "string",
        default: "",
    },
    acfIconImageField: {
        type: "string",
        default: "",
    },
    acfExtraFields: {
        type: "array",
        default: [],
    },
    acfDefaultIcon: {
        type: "string",
        default: "fas fa-home",
    },

    // Additional settings
    rotate: {
        type: "boolean",
        default: false,
    },
    rotateSpeed: {
        type: "number",
        default: 50,
    },
    pauseRotateOnHover: {
        type: "boolean",
        default: false,
    },
    event: {
        type: "string",
        default: "click",
    },
    animation: {
        type: "string",
        default: "0",
    },
    autoplay: {
        type: "boolean",
        default: false,
    },
    autoplayInterval: {
        type: "number",
        default: 2000,
    },
    desktopViewMobile: {
        type: "boolean",
        default: false,
    },

    // Circle colors
    circleBorderColor: {
        type: "string",
    },
    circleRingStyle: {
        type: "string",
        default: "",
    },
    connectorColor: {
        type: "string",
    },

    // Item colors (normal / hover / active)
    itemBgColor: {
        type: "string",
    },
    itemTextColor: {
        type: "string",
    },
    itemIconColor: {
        type: "string",
    },
    itemHoverBgColor: {
        type: "string",
    },
    itemHoverTextColor: {
        type: "string",
    },
    itemHoverIconColor: {
        type: "string",
    },
    itemActiveBgColor: {
        type: "string",
    },
    itemActiveTextColor: {
        type: "string",
    },
    itemActiveIconColor: {
        type: "string",
    },
    itemActiveBorderColor: {
        type: "string",
    },

    // Content colors
    contentBgColor: {
        type: "string",
    },
    contentTitleColor: {
        type: "string",
    },
    contentColor: {
        type: "string",
    },
    contentIconColor: {
        type: "string",
    },
    extrasColor: {
        type: "string",
    },

    // Generated attributes
    ...generateDimensionsAttributes(WRAPPER_MARGIN),
    ...generateDimensionsAttributes(WRAPPER_PADDING),
    ...generateBackgroundAttributes(WRAPPER_BG, {
        noOverlay: true,
    }),
    ...generateBorderShadowAttributes(WRAPPER_BORDER_SHADOW),

    ...generateResponsiveRangeAttributes(CIRCLE_WIDTH, {
        defaultUnit: "px",
    }),
    ...generateDimensionsAttributes(CIRCLE_MARGIN),
    ...generateResponsiveRangeAttributes(CIRCLE_RING_WIDTH, {
        defaultUnit: "px",
    }),

    ...generateTypographyAttributes([
        ITEM_TYPOGRAPHY,
        CONTENT_TITLE_TYPOGRAPHY,
        CONTENT_TYPOGRAPHY,
        EXTRAS_TYPOGRAPHY,
    ]),
    ...generateResponsiveRangeAttributes(ITEM_WIDTH, {
        defaultUnit: "px",
    }),
    ...generateResponsiveRangeAttributes(ITEM_ICON_SIZE, {
        defaultUnit: "px",
    }),
    ...generateBorderShadowAttributes(ITEM_BORDER_SHADOW, {
    }),
    ...generateBorderShadowAttributes(ITEM_ACTIVE_SHADOW, {
        noBorder: true,
        noShdowHover: true,
    }),

    ...generateResponsiveRangeAttributes(CONTENT_ICON_SIZE, {
        defaultUnit: "px",
    }),
    ...generateDimensionsAttributes(CONTENT_PADDING),
    ...generateDimensionsAttributes(CONTENT_MARGIN),
    ...generateBorderShadowAttributes(CONTENT_BORDER_SHADOW, {
        noBdrHover: true,
        noShdowHover: true,
    }),

    ...generateDimensionsAttributes(EXTRAS_PADDING),
    ...generateDimensionsAttributes(EXTRAS_MARGIN),
};

export default attributes;
