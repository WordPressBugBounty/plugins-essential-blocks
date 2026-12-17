/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import { useState, useEffect } from "@wordpress/element";
import { useSelect } from "@wordpress/data";
import apiFetch from "@wordpress/api-fetch";
import { addQueryArgs } from "@wordpress/url";
import {
    SelectControl,
    ToggleControl,
    RangeControl,
    BaseControl,
    Notice,
    FormTokenField,
    __experimentalDivider as Divider,
} from "@wordpress/components";

/**
 * Internal dependencies
 */
import {
    InspectorPanel,
    SortControl,
    ButtonGroupControl,
    EBIconPicker,
    EBTextareaControl,
    DynamicInputControl,
    ColorControl,
    GradientColorControl,
    TypographyDropdown,
    ResponsiveRangeController,
    ResponsiveDimensionsControl,
    BorderShadowControl,
} from "@essential-blocks/controls";

import {
    WRAPPER_MARGIN,
    WRAPPER_PADDING,
    WRAPPER_BG,
    WRAPPER_BORDER_SHADOW,
    CIRCLE_WIDTH,
    CIRCLE_MARGIN,
    CIRCLE_RING_WIDTH,
    RING_STYLES,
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
    MAX_ITEMS,
    PRESETS,
    DATA_SOURCES,
    EVENTS,
    ANIMATIONS,
    ITEM_SETTINGS_TABS,
    ITEM_BG_TYPES,
    NORMAL_HOVER_ACTIVE,
    TITLE_TAGS,
    getDefaultItem,
} from "./constants";
import {
    supportsRotation,
    supportsAutoplay,
    showEventControl,
} from "./helpers";

const SectionTitle = ({ children }) => (
    <BaseControl __nextHasNoMarginBottom>
        <h3 className="eb-control-title">{children}</h3>
    </BaseControl>
);

function Inspector(props) {
    const { attributes, setAttributes, selectedItemId = null } = props;
    const {
        preset,
        dataSource,
        items = [],
        showBtnIcon,
        showBtnText,
        showContentIcon,
        contentTitleTag,
        acfRepeater,
        acfTitleField,
        acfContentField,
        acfLinkField,
        acfIconImageField,
        acfExtraFields = [],
        acfDefaultIcon,
        rotate,
        rotateSpeed,
        pauseRotateOnHover,
        event,
        animation,
        autoplay,
        autoplayInterval,
        desktopViewMobile,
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

    const isAcf = dataSource === "acf";
    const [activeSettingsId, setActiveSettingsId] = useState(null);
    const [itemTabs, setItemTabs] = useState({});
    const [colorState, setColorState] = useState("normal");
    const [acfMeta, setAcfMeta] = useState({ loaded: false, active: true, repeaters: [] });

    const postId = useSelect(
        (select) => select("core/editor")?.getCurrentPostId?.(),
        []
    );

    // Canvas click → open that item's settings (SortControl ids are 1-based positions).
    useEffect(() => {
        if (!selectedItemId) {
            return;
        }
        const index = items.findIndex((item) => item.id === selectedItemId);
        setActiveSettingsId(index !== -1 ? index + 1 : null);
    }, [selectedItemId]);

    // ACF repeater + sub-field catalogue for this post.
    useEffect(() => {
        if (!isAcf) {
            return;
        }
        let cancelled = false;
        apiFetch({
            path: addQueryArgs("/essential-blocks/v1/interactive-circle/acf", {
                post_id: postId || 0,
            }),
        })
            .then((res) => {
                if (!cancelled) {
                    setAcfMeta({
                        loaded: true,
                        active: !!res?.active,
                        repeaters: Array.isArray(res?.repeaters) ? res.repeaters : [],
                    });
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setAcfMeta({ loaded: true, active: true, repeaters: [] });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [isAcf, postId]);

    const onItemChange = (key, value, position) => {
        const next = items.map((item, i) =>
            i === position ? { ...item, [key]: value } : item
        );
        setAttributes({ items: next });
    };

    const onItemAdd = () => {
        if (items.length >= MAX_ITEMS) {
            return;
        }
        // Next free "Item N": after a delete, the count alone can repeat a title.
        let number = items.length;
        while (items.some((existing) => existing?.title === getDefaultItem(number).title)) {
            number++;
        }
        const item = getDefaultItem(number);
        item.isActive = false;
        setAttributes({ items: [...items, item] });
    };

    const selectedRepeater = acfMeta.repeaters.find((r) => r.name === acfRepeater);
    const subFieldOptions = [
        { label: __("— Select —", "essential-blocks"), value: "" },
        ...(selectedRepeater?.sub_fields || []).map((f) => ({
            label: f.label || f.name,
            value: f.name,
        })),
    ];

    const getItemComponents = () =>
        items.map((item, index) => {
            const tab = itemTabs[item.id] || "button";
            return (
                <div key={item.id || index}>
                    <ButtonGroupControl
                        label=""
                        options={ITEM_SETTINGS_TABS}
                        currentValue={tab}
                        onChange={(value) =>
                            setItemTabs({ ...itemTabs, [item.id]: value })
                        }
                    />

                    {tab === "button" && (
                        <>
                            <ToggleControl
                                label={__("Active as Default", "essential-blocks")}
                                checked={!!item.isActive}
                                onChange={(value) => onItemChange("isActive", value, index)}
                                __nextHasNoMarginBottom
                            />
                            <EBIconPicker
                                label={__("Icon", "essential-blocks")}
                                value={item.btnIcon}
                                onChange={(value) => onItemChange("btnIcon", value, index)}
                            />
                            <DynamicInputControl
                                label={__("Short Title", "essential-blocks")}
                                help={__(
                                    "Keep it short: about 12 characters fit on two lines.",
                                    "essential-blocks"
                                )}
                                attrName="title"
                                inputValue={item.title}
                                setAttributes={setAttributes}
                                onChange={(value) => onItemChange("title", value, index)}
                                keyName="items"
                                index={index}
                                isObject={true}
                            />
                            <ToggleControl
                                label={__("Enable Link", "essential-blocks")}
                                checked={!!item.linkOn}
                                onChange={(value) => onItemChange("linkOn", value, index)}
                                __nextHasNoMarginBottom
                            />
                            {item.linkOn && (
                                <>
                                    <DynamicInputControl
                                        label={__("Link", "essential-blocks")}
                                        attrName="link"
                                        inputValue={item.link}
                                        setAttributes={setAttributes}
                                        onChange={(value) => onItemChange("link", value, index)}
                                        keyName="items"
                                        index={index}
                                        isObject={true}
                                        fieldType="url"
                                        showValidation={true}
                                        enableSecurity={true}
                                        enableAi={false}
                                    />
                                    <ToggleControl
                                        label={__("Open in New Tab", "essential-blocks")}
                                        checked={!!item.linkNewTab}
                                        onChange={(value) =>
                                            onItemChange("linkNewTab", value, index)
                                        }
                                        __nextHasNoMarginBottom
                                    />
                                    {event === "click" && (
                                        <Notice status="warning" isDismissible={false}>
                                            {__(
                                                "With the Click event, clicking the item opens the link. Set Mouse Event to Hover so visitors can still preview the content.",
                                                "essential-blocks"
                                            )}
                                        </Notice>
                                    )}
                                </>
                            )}
                        </>
                    )}

                    {tab === "content" && (
                        <>
                            {preset === "preset-2" && showContentIcon && (
                                <EBIconPicker
                                    label={__("Content Icon", "essential-blocks")}
                                    value={item.contentIcon}
                                    onChange={(value) =>
                                        onItemChange("contentIcon", value, index)
                                    }
                                />
                            )}
                            <DynamicInputControl
                                label={__("Content Title", "essential-blocks")}
                                attrName="contentTitle"
                                inputValue={item.contentTitle}
                                setAttributes={setAttributes}
                                onChange={(value) => onItemChange("contentTitle", value, index)}
                                keyName="items"
                                index={index}
                                isObject={true}
                            />
                            <EBTextareaControl
                                label={__("Content", "essential-blocks")}
                                value={item.content}
                                onChange={(value) => onItemChange("content", value, index)}
                            />
                        </>
                    )}

                    {tab === "style" && (
                        <>
                            <ButtonGroupControl
                                label={__("Background Type", "essential-blocks")}
                                options={ITEM_BG_TYPES}
                                currentValue={item.bgType || "fill"}
                                onChange={(value) => onItemChange("bgType", value, index)}
                            />
                            {(item.bgType || "fill") === "fill" ? (
                                <ColorControl
                                    label={__("Background Color", "essential-blocks")}
                                    color={item.bgColor}
                                    onChange={(value) => onItemChange("bgColor", value, index)}
                                />
                            ) : (
                                <GradientColorControl
                                    gradientColor={item.bgGradient || undefined}
                                    onChange={(value) => {
                                        // Fires on mount too; skip no-op writes.
                                        if (value !== item.bgGradient) {
                                            onItemChange("bgGradient", value, index);
                                        }
                                    }}
                                />
                            )}
                        </>
                    )}
                </div>
            );
        });

    return (
        <InspectorPanel
            advancedControlProps={{
                marginPrefix: WRAPPER_MARGIN,
                paddingPrefix: WRAPPER_PADDING,
                backgroundPrefix: WRAPPER_BG,
                borderPrefix: WRAPPER_BORDER_SHADOW,
                hasMargin: true,
                disableBackgroundOverlay: true,
            }}
        >
            <InspectorPanel.General>
                <InspectorPanel.PanelBody
                    title={__("General", "essential-blocks")}
                    initialOpen={true}
                >
                    <SelectControl
                        label={__("Preset", "essential-blocks")}
                        value={preset}
                        options={PRESETS}
                        onChange={(value) => setAttributes({ preset: value })}
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                    />
                    <SelectControl
                        label={__("Data Source", "essential-blocks")}
                        value={dataSource}
                        options={DATA_SOURCES}
                        onChange={(value) => setAttributes({ dataSource: value })}
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                    />
                    <ToggleControl
                        label={__("Show Item Icon", "essential-blocks")}
                        checked={showBtnIcon}
                        onChange={(value) => setAttributes({ showBtnIcon: value })}
                        __nextHasNoMarginBottom
                    />
                    <ToggleControl
                        label={__("Show Item Title", "essential-blocks")}
                        checked={showBtnText}
                        onChange={(value) => setAttributes({ showBtnText: value })}
                        __nextHasNoMarginBottom
                    />
                    {preset === "preset-2" && (
                        <ToggleControl
                            label={__("Show Content Icon", "essential-blocks")}
                            checked={showContentIcon}
                            onChange={(value) => setAttributes({ showContentIcon: value })}
                            __nextHasNoMarginBottom
                        />
                    )}
                    {!isAcf && (
                        <SelectControl
                            label={__("Content Title Tag", "essential-blocks")}
                            value={contentTitleTag}
                            options={TITLE_TAGS}
                            onChange={(value) => setAttributes({ contentTitleTag: value })}
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        />
                    )}
                </InspectorPanel.PanelBody>

                {!isAcf && (
                    <InspectorPanel.PanelBody
                        title={__("Items", "essential-blocks")}
                        initialOpen={true}
                    >
                        <Notice status="info" isDismissible={false}>
                            {__(
                                "Up to 8 items are supported. More items would break the circle layout.",
                                "essential-blocks"
                            )}
                        </Notice>
                        <SortControl
                            items={items}
                            labelKey="title"
                            onSortEnd={(sorted) => setAttributes({ items: sorted })}
                            onDeleteItem={(index) =>
                                setAttributes({
                                    items: items.filter((_, i) => i !== index),
                                })
                            }
                            hasSettings={true}
                            settingsComponents={getItemComponents()}
                            hasAddButton={items.length < MAX_ITEMS}
                            onAddItem={onItemAdd}
                            addButtonText={__("Add Item", "essential-blocks")}
                            defaultShowItemId={activeSettingsId}
                        />
                    </InspectorPanel.PanelBody>
                )}

                {isAcf && (
                    <InspectorPanel.PanelBody
                        title={__("ACF Settings", "essential-blocks")}
                        initialOpen={true}
                    >
                        {acfMeta.loaded && !acfMeta.active ? (
                            <Notice status="warning" isDismissible={false}>
                                {__(
                                    "Advanced Custom Fields (ACF) is not active. Install and activate ACF to use this data source.",
                                    "essential-blocks"
                                )}
                            </Notice>
                        ) : (
                            <>
                                <SelectControl
                                    label={__("Repeater Field", "essential-blocks")}
                                    value={acfRepeater}
                                    options={[
                                        { label: __("— Select —", "essential-blocks"), value: "" },
                                        ...acfMeta.repeaters.map((r) => ({
                                            label: r.label || r.name,
                                            value: r.name,
                                        })),
                                    ]}
                                    onChange={(value) =>
                                        setAttributes({
                                            acfRepeater: value,
                                            acfTitleField: "",
                                            acfContentField: "",
                                            acfLinkField: "",
                                            acfIconImageField: "",
                                            acfExtraFields: [],
                                        })
                                    }
                                    help={__(
                                        "Repeater fields assigned to this post. Only the first 8 rows are shown; the first row is active by default.",
                                        "essential-blocks"
                                    )}
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />
                                {acfRepeater && (
                                    <>
                                        <SelectControl
                                            label={__("Short Title", "essential-blocks")}
                                            value={acfTitleField}
                                            options={subFieldOptions}
                                            onChange={(value) => setAttributes({ acfTitleField: value })}
                                            __next40pxDefaultSize
                                            __nextHasNoMarginBottom
                                        />
                                        <SelectControl
                                            label={__("Content", "essential-blocks")}
                                            value={acfContentField}
                                            options={subFieldOptions}
                                            onChange={(value) => setAttributes({ acfContentField: value })}
                                            __next40pxDefaultSize
                                            __nextHasNoMarginBottom
                                        />
                                        <SelectControl
                                            label={__("Link", "essential-blocks")}
                                            value={acfLinkField}
                                            options={subFieldOptions}
                                            onChange={(value) => setAttributes({ acfLinkField: value })}
                                            __next40pxDefaultSize
                                            __nextHasNoMarginBottom
                                        />
                                        <SelectControl
                                            label={__("Item Icon (Image)", "essential-blocks")}
                                            value={acfIconImageField}
                                            options={subFieldOptions}
                                            onChange={(value) =>
                                                setAttributes({ acfIconImageField: value })
                                            }
                                            help={__(
                                                "Image field used as the item icon. Falls back to the default icon below.",
                                                "essential-blocks"
                                            )}
                                            __next40pxDefaultSize
                                            __nextHasNoMarginBottom
                                        />
                                        <FormTokenField
                                            label={__("Additional Fields", "essential-blocks")}
                                            value={acfExtraFields}
                                            suggestions={(selectedRepeater?.sub_fields || []).map(
                                                (f) => f.name
                                            )}
                                            onChange={(value) =>
                                                setAttributes({ acfExtraFields: value })
                                            }
                                            __experimentalExpandOnFocus
                                            __next40pxDefaultSize
                                            __nextHasNoMarginBottom
                                        />
                                    </>
                                )}
                                <EBIconPicker
                                    label={__("Default Item Icon", "essential-blocks")}
                                    value={acfDefaultIcon}
                                    onChange={(value) => setAttributes({ acfDefaultIcon: value })}
                                />
                            </>
                        )}
                    </InspectorPanel.PanelBody>
                )}

                <InspectorPanel.PanelBody
                    title={__("Additional Settings", "essential-blocks")}
                    initialOpen={false}
                >
                    {supportsRotation(preset) && (
                        <>
                            <ToggleControl
                                label={__("Rotate Animation", "essential-blocks")}
                                checked={rotate}
                                onChange={(value) => setAttributes({ rotate: value })}
                                __nextHasNoMarginBottom
                            />
                            {rotate && (
                                <>
                                    <RangeControl
                                        label={__("Rotation Speed (seconds)", "essential-blocks")}
                                        value={rotateSpeed}
                                        onChange={(value) => setAttributes({ rotateSpeed: value })}
                                        min={1}
                                        max={300}
                                        step={0.5}
                                        __next40pxDefaultSize
                                        __nextHasNoMarginBottom
                                    />
                                    <ToggleControl
                                        label={__("Pause on Hover", "essential-blocks")}
                                        checked={pauseRotateOnHover}
                                        onChange={(value) =>
                                            setAttributes({ pauseRotateOnHover: value })
                                        }
                                        __nextHasNoMarginBottom
                                    />
                                </>
                            )}
                        </>
                    )}
                    {showEventControl(preset, autoplay && supportsAutoplay(preset)) && (
                        <SelectControl
                            label={__("Mouse Event", "essential-blocks")}
                            value={event}
                            options={EVENTS}
                            onChange={(value) => setAttributes({ event: value })}
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        />
                    )}
                    <SelectControl
                        label={__("Entry Animation", "essential-blocks")}
                        value={animation}
                        options={ANIMATIONS}
                        onChange={(value) => setAttributes({ animation: value })}
                        help={__("Plays once when the block scrolls into view.", "essential-blocks")}
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                    />
                    {supportsAutoplay(preset) && (
                        <>
                            <ToggleControl
                                label={__("Autoplay", "essential-blocks")}
                                checked={autoplay}
                                onChange={(value) => setAttributes({ autoplay: value })}
                                __nextHasNoMarginBottom
                            />
                            {autoplay && (
                                <RangeControl
                                    label={__("Autoplay Interval (ms)", "essential-blocks")}
                                    value={autoplayInterval}
                                    onChange={(value) =>
                                        setAttributes({ autoplayInterval: value })
                                    }
                                    min={500}
                                    max={10000}
                                    step={500}
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />
                            )}
                        </>
                    )}
                </InspectorPanel.PanelBody>
            </InspectorPanel.General>

            <InspectorPanel.Style>
                <InspectorPanel.PanelBody
                    title={__("Circle", "essential-blocks")}
                    initialOpen={true}
                >
                    <ResponsiveRangeController
                        baseLabel={__("Width", "essential-blocks")}
                        controlName={CIRCLE_WIDTH}
                        min={0}
                        max={1000}
                        step={1}
                        noUnits
                    />
                    <ResponsiveDimensionsControl
                        controlName={CIRCLE_MARGIN}
                        baseLabel={__("Margin", "essential-blocks")}
                    />
                    <ColorControl
                        label={__("Ring Color", "essential-blocks")}
                        color={circleBorderColor}
                        onChange={(value) => setAttributes({ circleBorderColor: value })}
                    />
                    <ResponsiveRangeController
                        baseLabel={__("Ring Width", "essential-blocks")}
                        controlName={CIRCLE_RING_WIDTH}
                        min={0}
                        max={30}
                        step={1}
                        noUnits
                    />
                    <SelectControl
                        label={__("Ring Style", "essential-blocks")}
                        value={circleRingStyle}
                        options={RING_STYLES}
                        onChange={(value) => setAttributes({ circleRingStyle: value })}
                        __next40pxDefaultSize
                        __nextHasNoMarginBottom
                    />
                    {preset === "preset-3" && (
                        <ColorControl
                            label={__("Connector Color", "essential-blocks")}
                            color={connectorColor}
                            onChange={(value) => setAttributes({ connectorColor: value })}
                        />
                    )}
                    <ToggleControl
                        label={__("Keep Circle Layout on Mobile", "essential-blocks")}
                        checked={desktopViewMobile}
                        onChange={(value) => setAttributes({ desktopViewMobile: value })}
                        help={__(
                            "When off, items stack as a list on mobile with all content visible.",
                            "essential-blocks"
                        )}
                        __nextHasNoMarginBottom
                    />
                </InspectorPanel.PanelBody>

                <InspectorPanel.PanelBody
                    title={__("Item", "essential-blocks")}
                    initialOpen={false}
                >
                    {showBtnText && (
                        <TypographyDropdown
                            baseLabel={__("Typography", "essential-blocks")}
                            typographyPrefixConstant={ITEM_TYPOGRAPHY}
                        />
                    )}
                    <ResponsiveRangeController
                        baseLabel={__("Width", "essential-blocks")}
                        controlName={ITEM_WIDTH}
                        min={0}
                        max={200}
                        step={1}
                        noUnits
                    />
                    {showBtnIcon && (
                        <ResponsiveRangeController
                            baseLabel={__("Icon Size", "essential-blocks")}
                            controlName={ITEM_ICON_SIZE}
                            min={0}
                            max={50}
                            step={1}
                            noUnits
                        />
                    )}
                    <Divider />
                    <ButtonGroupControl
                        label=""
                        options={NORMAL_HOVER_ACTIVE}
                        currentValue={colorState}
                        onChange={(value) => setColorState(value)}
                    />
                    {colorState === "normal" && (
                        <>
                            <ColorControl
                                label={__("Background", "essential-blocks")}
                                color={itemBgColor}
                                onChange={(value) => setAttributes({ itemBgColor: value })}
                                isGradient={true}
                            />
                            <ColorControl
                                label={__("Text Color", "essential-blocks")}
                                color={itemTextColor}
                                onChange={(value) => setAttributes({ itemTextColor: value })}
                            />
                            {showBtnIcon && (
                                <ColorControl
                                    label={__("Icon Color", "essential-blocks")}
                                    color={itemIconColor}
                                    onChange={(value) => setAttributes({ itemIconColor: value })}
                                />
                            )}
                        </>
                    )}
                    {colorState === "hover" && (
                        <>
                            <ColorControl
                                label={__("Background", "essential-blocks")}
                                color={itemHoverBgColor}
                                onChange={(value) => setAttributes({ itemHoverBgColor: value })}
                                isGradient={true}
                            />
                            <ColorControl
                                label={__("Text Color", "essential-blocks")}
                                color={itemHoverTextColor}
                                onChange={(value) => setAttributes({ itemHoverTextColor: value })}
                            />
                            {showBtnIcon && (
                                <ColorControl
                                    label={__("Icon Color", "essential-blocks")}
                                    color={itemHoverIconColor}
                                    onChange={(value) =>
                                        setAttributes({ itemHoverIconColor: value })
                                    }
                                />
                            )}
                        </>
                    )}
                    {colorState === "active" && (
                        <>
                            <ColorControl
                                label={__("Background", "essential-blocks")}
                                color={itemActiveBgColor}
                                onChange={(value) => setAttributes({ itemActiveBgColor: value })}
                                isGradient={true}
                            />
                            <ColorControl
                                label={__("Text Color", "essential-blocks")}
                                color={itemActiveTextColor}
                                onChange={(value) =>
                                    setAttributes({ itemActiveTextColor: value })
                                }
                            />
                            {showBtnIcon && (
                                <ColorControl
                                    label={__("Icon Color", "essential-blocks")}
                                    color={itemActiveIconColor}
                                    onChange={(value) =>
                                        setAttributes({ itemActiveIconColor: value })
                                    }
                                />
                            )}
                            <ColorControl
                                label={__("Border Color", "essential-blocks")}
                                color={itemActiveBorderColor}
                                onChange={(value) =>
                                    setAttributes({ itemActiveBorderColor: value })
                                }
                            />
                            <SectionTitle>{__("Shadow", "essential-blocks")}</SectionTitle>
                            <BorderShadowControl
                                controlName={ITEM_ACTIVE_SHADOW}
                                noBorder
                                noShdowHover
                            />
                        </>
                    )}
                    {colorState !== "active" && (
                        <>
                            <SectionTitle>{__("Border & Shadow", "essential-blocks")}</SectionTitle>
                            <BorderShadowControl controlName={ITEM_BORDER_SHADOW} />
                        </>
                    )}
                </InspectorPanel.PanelBody>

                <InspectorPanel.PanelBody
                    title={__("Content", "essential-blocks")}
                    initialOpen={false}
                >
                    {preset !== "preset-2" && (
                        <ColorControl
                            label={__("Background", "essential-blocks")}
                            color={contentBgColor}
                            onChange={(value) => setAttributes({ contentBgColor: value })}
                            isGradient={true}
                        />
                    )}
                    {!isAcf && (
                        <>
                            <SectionTitle>{__("Title", "essential-blocks")}</SectionTitle>
                            <ColorControl
                                label={__("Color", "essential-blocks")}
                                color={contentTitleColor}
                                onChange={(value) => setAttributes({ contentTitleColor: value })}
                            />
                            <TypographyDropdown
                                baseLabel={__("Typography", "essential-blocks")}
                                typographyPrefixConstant={CONTENT_TITLE_TYPOGRAPHY}
                            />
                        </>
                    )}
                    <SectionTitle>{__("Text", "essential-blocks")}</SectionTitle>
                    <ColorControl
                        label={__("Color", "essential-blocks")}
                        color={contentColor}
                        onChange={(value) => setAttributes({ contentColor: value })}
                    />
                    <TypographyDropdown
                        baseLabel={__("Typography", "essential-blocks")}
                        typographyPrefixConstant={CONTENT_TYPOGRAPHY}
                    />
                    {preset === "preset-2" && showContentIcon && (
                        <>
                            <SectionTitle>{__("Icon", "essential-blocks")}</SectionTitle>
                            <ResponsiveRangeController
                                baseLabel={__("Icon Size", "essential-blocks")}
                                controlName={CONTENT_ICON_SIZE}
                                min={0}
                                max={500}
                                step={1}
                                noUnits
                            />
                            <ColorControl
                                label={__("Icon Color", "essential-blocks")}
                                color={contentIconColor}
                                onChange={(value) => setAttributes({ contentIconColor: value })}
                            />
                        </>
                    )}
                    <Divider />
                    <ResponsiveDimensionsControl
                        controlName={CONTENT_PADDING}
                        baseLabel={__("Padding", "essential-blocks")}
                    />
                    <ResponsiveDimensionsControl
                        controlName={CONTENT_MARGIN}
                        baseLabel={__("Margin", "essential-blocks")}
                    />
                    <SectionTitle>
                        {preset === "preset-2"
                            ? __("Border", "essential-blocks")
                            : __("Border & Shadow", "essential-blocks")}
                    </SectionTitle>
                    <BorderShadowControl
                        controlName={CONTENT_BORDER_SHADOW}
                        noShadow={preset === "preset-2"}
                        noBdrHover
                        noShdowHover
                    />
                </InspectorPanel.PanelBody>

                {isAcf && (
                    <InspectorPanel.PanelBody
                        title={__("Additional Fields", "essential-blocks")}
                        initialOpen={false}
                    >
                        <ColorControl
                            label={__("Color", "essential-blocks")}
                            color={extrasColor}
                            onChange={(value) => setAttributes({ extrasColor: value })}
                        />
                        <TypographyDropdown
                            baseLabel={__("Typography", "essential-blocks")}
                            typographyPrefixConstant={EXTRAS_TYPOGRAPHY}
                        />
                        <ResponsiveDimensionsControl
                            controlName={EXTRAS_MARGIN}
                            baseLabel={__("Margin", "essential-blocks")}
                        />
                        <ResponsiveDimensionsControl
                            controlName={EXTRAS_PADDING}
                            baseLabel={__("Padding", "essential-blocks")}
                        />
                    </InspectorPanel.PanelBody>
                )}
            </InspectorPanel.Style>
        </InspectorPanel>
    );
}

export default Inspector;
