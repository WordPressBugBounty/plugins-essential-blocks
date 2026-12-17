import {
    softMinifyCssStrings,
    generateTypographyStyles,
    generateDimensionsControlStyles,
    generateBorderShadowStyles,
    generateResponsiveRangeStyles,
    generateBackgroundControlStyles,
    StyleComponent,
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
import { supportsRotation } from "./helpers";

// Shorthand on purpose: preset 3/4 paint gradients as background-image, and
// background-color alone would sit underneath them.
const bgProp = (color) => `background: ${color};`;

const decl = (prop, value) => (value ? `${prop}: ${value};` : "");

const dims = (attributes, controlName, styleFor) => {
    const r = generateDimensionsControlStyles({ controlName, styleFor, attributes });
    return [r.dimensionStylesDesktop, r.dimensionStylesTab, r.dimensionStylesMobile];
};

const typo = (attributes, prefixConstant) => {
    const r = generateTypographyStyles({ prefixConstant, attributes });
    return [r.typoStylesDesktop, r.typoStylesTab, r.typoStylesMobile];
};

const range = (attributes, controlName, property) => {
    const r = generateResponsiveRangeStyles({ controlName, property, attributes });
    return [r.rangeStylesDesktop, r.rangeStylesTab, r.rangeStylesMobile];
};

const rangeValue = (attributes, controlName, device) => {
    const prefixes = { Desktop: "", Tab: "TAB", Mobile: "MOB" };
    const prefix = prefixes[device] ?? "MOB";
    const value = attributes[`${prefix}${controlName}Range`];
    const unit = attributes[`${prefix}${controlName}Unit`] || "px";
    return value || value === 0 ? { value, unit } : null;
};

/**
 * Circle width (EA: desktop + tablet only; mobile has its own layout).
 *
 * @param {string} S          Block-scoped wrapper selector.
 * @param {Object} attributes Block attributes.
 * @param {string} device     Desktop | Tab.
 * @return {string} CSS.
 */
const circleWidthCss = (S, attributes, device) => {
    const w = rangeValue(attributes, CIRCLE_WIDTH, device);
    if (!w) {
        return "";
    }
    // Height follows from the ring's aspect-ratio (style.scss), and the ring
    // shrinks to fit narrow containers.
    return `${S} .eb-ic-inner { width: ${w.value}${w.unit}; }`;
};

/**
 * Mobile layout: stacked list (default) or shrunk "desktop view".
 *
 * @param {string} S          Block-scoped wrapper selector.
 * @param {Object} attributes Block attributes.
 * @return {string} CSS.
 */
const mobileLayoutCss = (S, attributes, contentCss) => {
    const { preset, desktopViewMobile, circleBorderColor } = attributes;

    if (!desktopViewMobile) {
        const ring = circleBorderColor || (preset === "preset-2" ? "#ffe6dc" : "#f5f3ff");
        // Tabs and panels are separate lists in the markup; order pairs them
        // back up as one card per item (tab on top, its content below).
        const order = Array.from({ length: 8 }, (_, i) => `
            ${S} .eb-ic-item:nth-child(${i + 1}) { order: ${2 * i + 1}; }
            ${S} .eb-ic-btn-content:nth-child(${i + 1}) { order: ${2 * i + 2}; }
        `).join("");
        return `
            ${S} .eb-ic-info { width: 100%; max-width: 100% !important; padding: 0 !important; margin: 0 !important; }
            ${S}, ${S} * { animation: none !important; }
            ${S} .eb-ic-inner {
                display: grid; grid-template-columns: 1fr; gap: 0;
                width: 100% !important; height: auto !important; aspect-ratio: auto !important;
                border: none !important; border-radius: 0 !important; box-shadow: none !important;
                transform: none !important;
            }
            ${order}
            ${S} .eb-ic-item {
                display: flex; flex-direction: column; align-items: center;
                padding: 20px 20px 0; border: 6px solid ${ring}; border-bottom: 0;
            }
            ${S} .eb-ic-btn {
                position: relative !important; top: auto !important; left: auto !important;
                transform: none !important;
            }
            ${preset === "preset-4"
                ? `${S} .eb-ic-shapes { transform: none !important; border-radius: 50% !important; }`
                : `${S} .eb-ic-shapes { display: none !important; }`}
            ${S} .eb-ic-btn-content {
                position: static !important; inset: auto !important;
                display: block !important; visibility: visible !important; opacity: 1 !important;
                width: 100% !important; height: auto !important; transform: none !important;
                margin: 0 0 20px; padding: 20px !important; border-radius: 0 !important;
                border: 6px solid ${ring}; border-top: 0;
            }
            ${S} .eb-ic-btn-content:last-child { margin-bottom: 0; }
            ${S} .eb-ic-inner .eb-ic-content {
                height: auto; padding: 0; background: transparent; border-radius: 0; box-shadow: none;
            }
            ${contentCss}
        `;
    }

    // Keep Circle Layout: a smaller circle. The ring also shrinks to fit the
    // screen (style.scss), so these are maximum sizes.
    switch (preset) {
        case "preset-2":
            return `
                ${S} { margin: 30px 0 0; }
                ${S} .eb-ic-info { --eb-ic-pad: 30px; --eb-ic-btn: 54px; }
                ${S} .eb-ic-inner { width: 300px; }
                ${S} .eb-ic-btn { width: 54px; height: 54px; }
                ${S} .eb-ic-btn-icon { padding: 4px; }
                ${S} .eb-ic-btn-text { font-size: 10px; }
                ${S} .eb-ic-content { padding: 0 13%; }
                ${S} .eb-ic-content-icon { display: none; }
            `;
        case "preset-3":
            return `
                ${S} { margin: 40px 0; }
                ${S} .eb-ic-info { padding: 40px; --eb-ic-btn: 80px; }
                ${S} .eb-ic-inner { width: 300px; }
                ${S} .eb-ic-btn { width: 80px; height: 80px; }
                ${S} .eb-ic-btn-text { font-size: 12px; }
                ${S} .eb-ic-shapes { display: none; }
                ${S} .eb-ic-btn-content { inset: 40px; padding: 10px; }
            `;
        case "preset-4":
            return `
                ${S} { margin: 40px 0; }
                ${S} .eb-ic-info { padding: 34px; --eb-ic-btn: 60px; }
                ${S} .eb-ic-inner { width: 260px; }
                ${S} .eb-ic-btn { width: 60px; height: 60px; }
                ${S} .eb-ic-btn-icon { padding: 5px; }
                ${S} .eb-ic-btn-text { font-size: 12px; }
                ${S} .eb-ic-btn-content { inset: 38px; padding: 8px; }
                ${S} .eb-ic-content { padding: 16px; }
            `;
        default:
            return `
                ${S} { margin: 40px 0; }
                ${S} .eb-ic-info { margin-top: 30px; margin-bottom: 30px; --eb-ic-btn: 60px; }
                ${S} .eb-ic-inner { width: 300px; }
                ${S} .eb-ic-btn { width: 60px; height: 60px; }
                ${S} .eb-ic-btn-icon { padding: 5px; }
                ${S} .eb-ic-btn-text { font-size: 12px; }
                ${S} .eb-ic-content { padding: 40px; }
            `;
    }
};

export default function Style(props) {
    const { attributes, setAttributes, name } = props;
    const {
        blockId,
        preset,
        items = [],
        dataSource,
        rotate,
        rotateSpeed,
        circleBorderColor,
        circleRingStyle,
        connectorColor,
        itemBgColor,
        itemTextColor,
        itemIconColor,
        itemHoverBgColor,
        itemHoverTextColor,
        itemHoverIconColor,
        itemActiveBgColor,
        itemActiveTextColor,
        itemActiveIconColor,
        itemActiveBorderColor,
        contentBgColor,
        contentTitleColor,
        contentColor,
        contentIconColor,
        extrasColor,
    } = attributes;

    const S = `.eb-interactive-circle-wrapper.${blockId}`;
    // EA: item background sits on the icon disc for presets 1/2, on the inner disc for 3/4.
    const bgTarget =
        preset === "preset-3" || preset === "preset-4" ? ".eb-ic-icon-inner" : ".eb-ic-btn-icon";
    // EA: per-item background paints the droplet on preset 4.
    const itemBgTarget = preset === "preset-4" ? ".eb-ic-shapes" : ".eb-ic-btn-icon";

    const [wrpMarginD, wrpMarginT, wrpMarginM] = dims(attributes, WRAPPER_MARGIN, "margin");
    const [wrpPaddingD, wrpPaddingT, wrpPaddingM] = dims(attributes, WRAPPER_PADDING, "padding");
    const {
        backgroundStylesDesktop: wrpBgD,
        backgroundStylesTab: wrpBgT,
        backgroundStylesMobile: wrpBgM,
        overlayStylesDesktop: wrpOverlayD,
        overlayStylesTab: wrpOverlayT,
        overlayStylesMobile: wrpOverlayM,
        bgTransitionStyle,
    } = generateBackgroundControlStyles({ attributes, controlName: WRAPPER_BG, noOverlay: true });
    const {
        styesDesktop: wrpBsD,
        styesTab: wrpBsT,
        styesMobile: wrpBsM,
        stylesHoverDesktop: wrpBsHD,
        stylesHoverTab: wrpBsHT,
        stylesHoverMobile: wrpBsHM,
        transitionStyle: wrpBsTransition,
    } = generateBorderShadowStyles({ controlName: WRAPPER_BORDER_SHADOW, attributes });

    const [circleMarD, circleMarT, circleMarM] = dims(attributes, CIRCLE_MARGIN, "margin");
    const [circleBdD, circleBdT, circleBdM] = range(attributes, CIRCLE_RING_WIDTH, "border-width");
    // Preset 2 sits its content dome inside the ring, so it needs the width too.
    const [ringVarD, ringVarT, ringVarM] =
        preset === "preset-2" ? range(attributes, CIRCLE_RING_WIDTH, "--eb-ic-ring") : ["", "", ""];
    // Semi-circle (preset-2) has no bottom edge; keep it open whatever style is picked.
    const ringStyleCss = circleRingStyle
        ? `border-style: ${preset === "preset-2"
            ? `${circleRingStyle} ${circleRingStyle} none`
            : circleRingStyle};`
        : "";

    const [itemTypoD, itemTypoT, itemTypoM] = typo(attributes, ITEM_TYPOGRAPHY);
    const [itemWD, itemWT, itemWM] = range(attributes, ITEM_WIDTH, "width");
    const [itemHD, itemHT, itemHM] = range(attributes, ITEM_WIDTH, "height");
    const [itemVarD, itemVarT, itemVarM] = range(attributes, ITEM_WIDTH, "--eb-ic-btn");
    const [iconSizeD, iconSizeT, iconSizeM] = range(attributes, ITEM_ICON_SIZE, "font-size");
    const [iconSvgWD, iconSvgWT, iconSvgWM] = range(attributes, ITEM_ICON_SIZE, "width");
    const [iconSvgHD, iconSvgHT, iconSvgHM] = range(attributes, ITEM_ICON_SIZE, "height");
    const {
        styesDesktop: itemBsD,
        styesTab: itemBsT,
        styesMobile: itemBsM,
        stylesHoverDesktop: itemBsHD,
        stylesHoverTab: itemBsHT,
        stylesHoverMobile: itemBsHM,
        transitionStyle: itemBsTransition,
    } = generateBorderShadowStyles({ controlName: ITEM_BORDER_SHADOW, attributes });
    const {
        styesDesktop: itemActBsD,
        styesTab: itemActBsT,
        styesMobile: itemActBsM,
    } = generateBorderShadowStyles({
        controlName: ITEM_ACTIVE_SHADOW,
        attributes,
        noBorder: true,
        noBorderRadius: true,
    });

    const [cTitleTypoD, cTitleTypoT, cTitleTypoM] = typo(attributes, CONTENT_TITLE_TYPOGRAPHY);
    const [cTypoD, cTypoT, cTypoM] = typo(attributes, CONTENT_TYPOGRAPHY);
    const [cIconD, cIconT, cIconM] = range(attributes, CONTENT_ICON_SIZE, "font-size");
    const [cIconWD, cIconWT, cIconWM] = range(attributes, CONTENT_ICON_SIZE, "width");
    const [cIconHD, cIconHT, cIconHM] = range(attributes, CONTENT_ICON_SIZE, "height");
    const [cPadD, cPadT, cPadM] = dims(attributes, CONTENT_PADDING, "padding");
    const [cMarD, cMarT, cMarM] = dims(attributes, CONTENT_MARGIN, "margin");
    const {
        styesDesktop: cBsD,
        styesTab: cBsT,
        styesMobile: cBsM,
    } = generateBorderShadowStyles({
        controlName: CONTENT_BORDER_SHADOW,
        attributes,
        noShadow: preset === "preset-2",
    });

    const [exTypoD, exTypoT, exTypoM] = typo(attributes, EXTRAS_TYPOGRAPHY);
    const [exPadD, exPadT, exPadM] = dims(attributes, EXTRAS_PADDING, "padding");
    const [exMarD, exMarT, exMarM] = dims(attributes, EXTRAS_MARGIN, "margin");

    const perItemBg =
        dataSource === "acf"
            ? ""
            : items
                  .map((item, index) => {
                      const bg = item?.bgType === "gradient" ? item.bgGradient : item?.bgColor;
                      return bg
                          ? `${S} .eb-ic-item:nth-child(${index + 1}) ${itemBgTarget} { ${bgProp(bg)} }`
                          : "";
                  })
                  .join("");

    const rotationCss =
        rotate && supportsRotation(preset) && rotateSpeed
            ? `${S}.eb-ic-rotate .eb-ic-info,
               ${S}.eb-ic-rotate .eb-ic-btn-icon,
               ${S}.eb-ic-rotate .eb-ic-content { animation-duration: ${rotateSpeed}s; }`
            : "";

    const stateCss = (selector, bg, text, icon) => `
        ${bg ? `${S} ${selector} ${bgTarget} { ${bgProp(bg)} }` : ""}
        ${text ? `${S} ${selector} .eb-ic-btn-text { color: ${text}; }` : ""}
        ${icon ? `${S} ${selector} .eb-ic-icon-inner i { color: ${icon}; }
                  ${S} ${selector} .eb-ic-icon-inner svg { fill: ${icon}; }` : ""}
    `;

    // Stacked mobile list: the user's content box styles (desktop → tablet →
    // mobile, like the media-query cascade) at the list's own specificity, so
    // they still win over its defaults.
    const stackedContentCss = `
        ${S} .eb-ic-inner .eb-ic-content {
            ${contentBgColor ? bgProp(contentBgColor) : ""}
            ${cPadD} ${cBsD} ${cPadT} ${cBsT} ${cPadM} ${cBsM}
        }
    `;

    const desktopStyles = `
        ${S} {
            ${wrpMarginD}
            ${wrpPaddingD}
            ${wrpBgD}
            ${wrpBsD}
            transition: ${bgTransitionStyle}, ${wrpBsTransition};
        }
        ${S}:hover { ${wrpBsHD} }
        ${S}:before { ${wrpOverlayD} }

        ${circleWidthCss(S, attributes, "Desktop")}
        ${S} .eb-ic-info { ${ringVarD} ${itemVarD} }
        ${S} .eb-ic-inner {
            ${circleMarD}
            ${decl("border-color", circleBorderColor)}
            ${ringStyleCss}
            ${circleBdD}
        }
        ${connectorColor && preset === "preset-3"
            ? `${S}.eb-ic-preset-3 .eb-ic-shapes .eb-ic-shape-1,
               ${S}.eb-ic-preset-3 .eb-ic-shapes .eb-ic-shape-2 { background: ${connectorColor}; }`
            : ""}
        ${rotationCss}

        ${S} .eb-ic-btn {
            ${itemWD}
            ${itemHD}
            ${itemBsD}
            transition: ${itemBsTransition};
        }
        ${S} .eb-ic-btn:hover { ${itemBsHD} }
        ${S} .eb-ic-btn.active {
            ${itemActBsD}
            ${decl("border-color", itemActiveBorderColor)}
        }
        ${S} .eb-ic-btn-text { ${itemTypoD} }
        ${S} .eb-ic-icon-inner i { ${iconSizeD} }
        ${S} .eb-ic-icon-inner svg,
        ${S} .eb-ic-icon-inner img { ${iconSvgWD} ${iconSvgHD} }

        ${stateCss(".eb-ic-btn", itemBgColor, itemTextColor, itemIconColor)}
        ${perItemBg}
        ${stateCss(".eb-ic-btn:hover", itemHoverBgColor, itemHoverTextColor, itemHoverIconColor)}
        ${stateCss(".eb-ic-btn.active", itemActiveBgColor, itemActiveTextColor, itemActiveIconColor)}

        ${S} .eb-ic-content {
            ${preset !== "preset-2" && contentBgColor ? bgProp(contentBgColor) : ""}
            ${cPadD}
            ${cMarD}
            ${cBsD}
        }
        ${preset === "preset-2"
            ? `${S}.eb-ic-preset-2 .eb-ic-content { border-bottom-width: 0; }`
            : ""}
        ${S} .eb-ic-content-title { ${cTitleTypoD} ${decl("color", contentTitleColor)} }
        ${S} .eb-ic-content-text { ${cTypoD} ${decl("color", contentColor)} }
        ${S} .eb-ic-content-icon i { ${cIconD} ${decl("color", contentIconColor)} }
        ${S} .eb-ic-content-icon svg,
        ${S} .eb-ic-content-icon img { ${cIconWD} ${cIconHD} ${decl("fill", contentIconColor)} }

        ${S} .eb-ic-extra { ${exTypoD} ${exPadD} ${exMarD} ${decl("color", extrasColor)} }
    `;

    const tabStyles = `
        ${S} {
            ${wrpMarginT}
            ${wrpPaddingT}
            ${wrpBgT}
            ${wrpBsT}
        }
        ${S}:hover { ${wrpBsHT} }
        ${S}:before { ${wrpOverlayT} }
        ${circleWidthCss(S, attributes, "Tab")}
        ${S} .eb-ic-info { ${ringVarT} ${itemVarT} }
        ${S} .eb-ic-inner { ${circleMarT} ${circleBdT} }
        ${S} .eb-ic-btn { ${itemWT} ${itemHT} ${itemBsT} }
        ${S} .eb-ic-btn:hover { ${itemBsHT} }
        ${S} .eb-ic-btn.active { ${itemActBsT} }
        ${S} .eb-ic-btn-text { ${itemTypoT} }
        ${S} .eb-ic-icon-inner i { ${iconSizeT} }
        ${S} .eb-ic-icon-inner svg,
        ${S} .eb-ic-icon-inner img { ${iconSvgWT} ${iconSvgHT} }
        ${S} .eb-ic-content { ${cPadT} ${cMarT} ${cBsT} }
        ${S} .eb-ic-content-title { ${cTitleTypoT} }
        ${S} .eb-ic-content-text { ${cTypoT} }
        ${S} .eb-ic-content-icon i { ${cIconT} }
        ${S} .eb-ic-content-icon svg,
        ${S} .eb-ic-content-icon img { ${cIconWT} ${cIconHT} }
        ${S} .eb-ic-extra { ${exTypoT} ${exPadT} ${exMarT} }
    `;

    const mobileStyles = `
        ${S} {
            ${wrpMarginM}
            ${wrpPaddingM}
            ${wrpBgM}
            ${wrpBsM}
        }
        ${S}:hover { ${wrpBsHM} }
        ${S}:before { ${wrpOverlayM} }
        ${mobileLayoutCss(S, attributes, stackedContentCss)}
        ${S} .eb-ic-info { ${ringVarM} ${itemVarM} }
        ${S} .eb-ic-inner { ${circleMarM} ${circleBdM} }
        ${S} .eb-ic-btn { ${itemWM} ${itemHM} ${itemBsM} }
        ${S} .eb-ic-btn:hover { ${itemBsHM} }
        ${S} .eb-ic-btn.active { ${itemActBsM} }
        ${S} .eb-ic-btn-text { ${itemTypoM} }
        ${S} .eb-ic-icon-inner i { ${iconSizeM} }
        ${S} .eb-ic-icon-inner svg,
        ${S} .eb-ic-icon-inner img { ${iconSvgWM} ${iconSvgHM} }
        ${S} .eb-ic-content { ${cPadM} ${cMarM} ${cBsM} }
        ${S} .eb-ic-content-title { ${cTitleTypoM} }
        ${S} .eb-ic-content-text { ${cTypoM} }
        ${S} .eb-ic-content-icon i { ${cIconM} }
        ${S} .eb-ic-content-icon svg,
        ${S} .eb-ic-content-icon img { ${cIconWM} ${cIconHM} }
        ${S} .eb-ic-extra { ${exTypoM} ${exPadM} ${exMarM} }
    `;

    return (
        <StyleComponent
            attributes={attributes}
            setAttributes={setAttributes}
            desktopAllStyles={softMinifyCssStrings(desktopStyles)}
            tabAllStyles={softMinifyCssStrings(tabStyles)}
            mobileAllStyles={softMinifyCssStrings(mobileStyles)}
            blockName={name}
        />
    );
}
