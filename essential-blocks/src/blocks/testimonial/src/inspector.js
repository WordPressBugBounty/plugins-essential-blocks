/**
 * WordPress dependencies
 */

import { __ } from "@wordpress/i18n";
import {
    ToggleControl,
    RangeControl,
    SelectControl,
    TextControl,
    Notice,
    __experimentalToggleGroupControl as ToggleGroupControl,
    __experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from "@wordpress/components";

/**
 * Internal dependencies
 */

import {
    WRAPPER_MARGIN,
    WRAPPER_PADDING,
    DESC_POSITIONS,
    TEXT_ALIGN,
    ALIGN_ITEMS,
    ALIGN_ITEMS_VERTICAL,
    IMG_POSITIONS,
    WrpBdShadow,
    TestimonialWrapBg,
    QUOTE_SIZE,
    UNIT_TYPES,
    LAYOUT_PRESETS,
    ImgBdShadow,
    IMG_WIDTH,
    RATING_SIZE,
    RATING_POSITION,
    IMG_GAP,
} from "./constants";

import {
    ImageAvatar,
    TypographyDropdown,
    BorderShadowControl,
    ResponsiveRangeController,
    ColorControl,
    InspectorPanel,
    ImageComponent,
    MaskingPanel
} from "@essential-blocks/controls";

import { RATING_DEFAULT } from "./rating";
import { getAvatarUrlForSize } from "./avatar";

// Item types offered for Review schema. Organization / LocalBusiness are
// left out: a business's own testimonials about itself are self-serving
// reviews, which Google does not show as review stars.
const REVIEW_ITEM_TYPES = [
    { label: __("Product", "essential-blocks"), value: "Product" },
    { label: __("Software Application", "essential-blocks"), value: "SoftwareApplication" },
    { label: __("Course", "essential-blocks"), value: "Course" },
];

// Still accepted when saved earlier; shown with a notice.
const SELF_SERVING_REVIEW_TYPES = [
    { label: __("Organization", "essential-blocks"), value: "Organization" },
    { label: __("Local Business", "essential-blocks"), value: "LocalBusiness" },
];

function Inspector(props) {
    const { attributes, setAttributes } = props;
    const {
        resOption,
        displayAvatar,
        avatarInline,
        avatarPosition,
        avatarAlign,
        borderRadius,
        avatarOrder,
        imageUrl,
        userInfoAlign,
        textAlign,
        userNameColor,
        descriptionColor,
        enableQuote,
        quoteColor,
        companyColor,
        quoteHorizontalPosition,
        quoteVerticalPosition,
        descTextAlign,
        layoutPreset,
        imageOverlayColor,
        showRating,
        rating,
        ratingColor,
        ratingIndivisual,
        ratingPosition,
        imagePosition,
        avatarAlt,
        avatarDecorative,
        userNameUrl,
        companyUrl,
        linkNewTab,
        semanticMarkup,
        enableReviewSchema,
        reviewItemName,
        reviewItemType,
        quoteStackOnMobile,
        imageSize,
    } = attributes;

    const savedSelfServingType = SELF_SERVING_REVIEW_TYPES.find(
        (item) => item.value === reviewItemType
    );
    const reviewItemTypeOptions = savedSelfServingType
        ? [...REVIEW_ITEM_TYPES, savedSelfServingType]
        : REVIEW_ITEM_TYPES;
    const hasVisibleRating = showRating && Number(rating) > 0;

    const handlePresetChange = (preset) => {
        switch (preset) {
            case "layout-preset-1":
                setAttributes({
                    avatarAlign: "left",
                    avatarPosition: "flex-start",
                    avatarOrder: 1,
                    textAlign: "center",
                    descTextAlign: "center",
                    enableQuote: true,

                    imgWidth_Range: "",
                    imagePosition: 0,

                    img_borderStyle: "none",
                    img_borderColor: "",
                    img_Bdr_Bottom: "0",
                    img_Bdr_Left: "0",
                    img_Bdr_Right: "0",
                    img_Bdr_Top: "0",
                    img_Bdr_Unit: "px",
                    img_Bdr_isLinked: true,

                    img_blur: 33,
                    img_shadowColor: "",
                    img_shadowTransition: 0.5,
                    img_shadowType: "normal",
                    img_spread: 7,
                    img_vOffset: 0,

                    paddingBottom: "10",
                    paddingLeft: "10",
                    paddingRight: "10",
                    paddingTop: "10",
                    paddingUnit: "px",
                    paddingisLinked: true,

                    MOBpaddingBottom: "10",
                    MOBpaddingLeft: "10",
                    MOBpaddingRight: "10",
                    MOBpaddingTop: "10",
                    MOBpaddingUnit: "px",
                    MOBpaddingisLinked: true,

                    wrp_Bdr_Bottom: "1",
                    wrp_Bdr_Left: "1",
                    wrp_Bdr_Right: "1",
                    wrp_Bdr_Top: "1",
                    wrp_Bdr_Unit: "px",
                    wrp_Bdr_isLinked: true,
                    wrp_BorderType: "normal",
                    wrp_borderColor: "#000",
                    wrp_borderStyle: "none",

                    wrp_Rds_Bottom: "0",
                    wrp_Rds_Left: "0",
                    wrp_Rds_Right: "0",
                    wrp_Rds_Top: "0",
                    wrp_Rds_Unit: "px",
                    wrp_bg_hoverType: "normal",
                    wrp_backgroundType: "classic",
                    wrp_backgroundColor: "#fff",
                });
                break;

            case "layout-preset-2":
                setAttributes({
                    avatarAlign: "left",
                    avatarPosition: "flex-start",
                    avatarOrder: 0,
                    textAlign: "left",
                    descTextAlign: "left",
                    enableQuote: false,

                    imgWidth_Range: 60,
                    imagePosition: 0,
                    img_borderStyle: "solid",
                    img_borderColor: "#fff",
                    img_Bdr_Bottom: "3",
                    img_Bdr_Left: "3",
                    img_Bdr_Right: "3",
                    img_Bdr_Top: "3",
                    img_Bdr_Unit: "px",
                    img_Bdr_isLinked: true,

                    img_blur: 81,
                    img_shadowColor: "",
                    img_shadowTransition: 0.5,
                    img_shadowType: "normal",
                    img_spread: 33,
                    img_vOffset: 0,

                    paddingBottom: "6",
                    paddingLeft: "20",
                    paddingRight: "20",
                    paddingTop: "6",
                    paddingUnit: "%",
                    paddingisLinked: false,

                    MOBpaddingBottom: "20",
                    MOBpaddingLeft: "20",
                    MOBpaddingRight: "20",
                    MOBpaddingTop: "20",
                    MOBpaddingUnit: "px",
                    MOBpaddingisLinked: true,

                    wrp_Bdr_Bottom: "1",
                    wrp_Bdr_Left: "1",
                    wrp_Bdr_Right: "1",
                    wrp_Bdr_Top: "1",
                    wrp_Bdr_Unit: "px",
                    wrp_Bdr_isLinked: true,
                    wrp_BorderType: "normal",
                    wrp_borderColor: "#000",
                    wrp_borderStyle: "solid",

                    wrp_Rds_Bottom: "25",
                    wrp_Rds_Left: "25",
                    wrp_Rds_Right: "25",
                    wrp_Rds_Top: "25",
                    wrp_Rds_Unit: "px",
                    wrp_bg_hoverType: "normal",
                    wrp_backgroundType: "classic",
                    wrp_backgroundColor: "#fff",
                });
                break;
            case "layout-preset-3":
                setAttributes({
                    avatarAlign: "center",
                    avatarPosition: "center",
                    avatarInline: true,
                    avatarOrder: 0,
                    textAlign: "center",
                    descTextAlign: "center",
                    enableQuote: false,

                    imgWidth_Range: 90,
                    img_blur: 81,
                    img_shadowColor: "#9B9B9B38",
                    img_shadowTransition: 0.5,
                    img_shadowType: "normal",
                    img_spread: 33,
                    img_vOffset: 0,

                    img_borderStyle: "solid",
                    img_borderColor: "#fff",
                    img_Bdr_Bottom: "3",
                    img_Bdr_Left: "3",
                    img_Bdr_Right: "3",
                    img_Bdr_Top: "3",
                    img_Bdr_Unit: "px",
                    img_Bdr_isLinked: true,

                    paddingBottom: "6",
                    paddingLeft: "20",
                    paddingRight: "20",
                    paddingTop: "6",
                    paddingUnit: "%",
                    paddingisLinked: false,

                    MOBpaddingBottom: "20",
                    MOBpaddingLeft: "20",
                    MOBpaddingRight: "20",
                    MOBpaddingTop: "20",
                    MOBpaddingUnit: "px",
                    MOBpaddingisLinked: true,

                    wrp_Bdr_Bottom: "1",
                    wrp_Bdr_Left: "1",
                    wrp_Bdr_Right: "1",
                    wrp_Bdr_Top: "1",
                    wrp_Bdr_Unit: "px",
                    wrp_Bdr_isLinked: true,
                    wrp_BorderType: "normal",
                    wrp_borderColor: "#000",
                    wrp_borderStyle: "none",

                    wrp_Rds_Bottom: "25",
                    wrp_Rds_Left: "25",
                    wrp_Rds_Right: "25",
                    wrp_Rds_Top: "25",
                    wrp_Rds_Unit: "px",
                    wrp_bg_hoverType: "normal",
                    wrp_backgroundType: "classic",
                    wrp_backgroundColor: "#FAEFDB",
                });
                break;
        }

        setAttributes({ layoutPreset: preset });
    };

    const handleRating = (ratingIndivisual) => {
        if (ratingIndivisual) {
            setAttributes({
                quoteHorizontalPosition: "center",
            });
        } else {
            setAttributes({
                quoteHorizontalPosition: "flex-start",
            });
        }

        setAttributes({
            ratingIndivisual: ratingIndivisual,
        });
    };

    return (
        <InspectorPanel advancedControlProps={{
            marginPrefix: WRAPPER_MARGIN,
            paddingPrefix: WRAPPER_PADDING,
            backgroundPrefix: TestimonialWrapBg,
            borderPrefix: WrpBdShadow,
            hasMargin: true
        }}>
            <InspectorPanel.General>
                <>
                    <InspectorPanel.PanelBody title={__("Layout Settings", "essential-blocks")} initialOpen={true}>
                        <SelectControl
                            label={__("Preset", "essential-blocks")}
                            value={layoutPreset}
                            options={LAYOUT_PRESETS}
                            onChange={(layoutPreset) => handlePresetChange(layoutPreset)}
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        />
                        {avatarInline && (
                            <ToggleGroupControl
                                label={__("User Info Position", "essential-blocks")}

                                value={avatarPosition}
                                onChange={(value) =>
                                    setAttributes({
                                        avatarPosition: value,
                                    })
                                }
                                isBlock
                                __next40pxDefaultSize
                                __nextHasNoMarginBottom
                            >
                                {ALIGN_ITEMS.map((item, index) => (
                                    <ToggleGroupControlOption
                                        key={index}
                                        value={item.value}
                                        label={item.label}
                                    />
                                ))}
                            </ToggleGroupControl>
                        )}

                        {!avatarInline && displayAvatar && (
                            <ToggleGroupControl
                                label={
                                    avatarInline
                                        ? __("User Info Align", "essential-blocks")
                                        : __("Image Align", "essential-blocks")
                                }

                                value={avatarAlign}
                                onChange={(value) =>
                                    setAttributes({
                                        avatarAlign: value,
                                    })
                                }
                                isBlock
                                __next40pxDefaultSize
                                __nextHasNoMarginBottom
                            >
                                {ALIGN_ITEMS.map((item, index) => (
                                    <ToggleGroupControlOption
                                        key={index}
                                        value={item.value}
                                        label={item.label}
                                    />
                                ))}
                            </ToggleGroupControl>
                        )}

                        <ToggleGroupControl
                            label={__("Description Position", "essential-blocks")}

                            value={avatarOrder}
                            onChange={(value) =>
                                setAttributes({
                                    avatarOrder: value,
                                })
                            }
                            isBlock
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        >
                            {DESC_POSITIONS.map((item, index) => (
                                <ToggleGroupControlOption
                                    key={index}
                                    value={item.value}
                                    label={item.label}
                                />
                            ))}
                        </ToggleGroupControl>

                        <ToggleGroupControl
                            label={__("Description Align", "essential-blocks")}

                            value={descTextAlign}
                            onChange={(value) =>
                                setAttributes({
                                    descTextAlign: value,
                                })
                            }
                            isBlock
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        >
                            {TEXT_ALIGN.map((option, index) => (
                                <ToggleGroupControlOption
                                    key={index}
                                    value={option.value}
                                    label={option.label}
                                />
                            ))}
                        </ToggleGroupControl>

                        <ToggleGroupControl
                            label={__("User Name Align", "essential-blocks")}

                            value={textAlign}
                            onChange={(value) =>
                                setAttributes({
                                    textAlign: value,
                                })
                            }
                            isBlock
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        >
                            {TEXT_ALIGN.map((option, index) => (
                                <ToggleGroupControlOption
                                    key={index}
                                    value={option.value}
                                    label={option.label}
                                />
                            ))}
                        </ToggleGroupControl>

                        <ToggleGroupControl
                            label={__("User Info Align", "essential-blocks")}

                            value={userInfoAlign}
                            onChange={(value) =>
                                setAttributes({
                                    userInfoAlign: value,
                                })
                            }
                            isBlock
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        >
                            {ALIGN_ITEMS_VERTICAL.map((item, index) => (
                                <ToggleGroupControlOption
                                    key={index}
                                    value={item.value}
                                    label={item.label}
                                />
                            ))}
                        </ToggleGroupControl>

                        <ToggleControl
                            label="Enable Quote"
                            checked={enableQuote}
                            onChange={() =>
                                setAttributes({
                                    enableQuote: !enableQuote,
                                })
                            }
                            __nextHasNoMarginBottom
                        />

                        {enableQuote && (
                            <>
                                <ToggleGroupControl
                                    label={__("Quote Horizontal Align", "essential-blocks")}

                                    value={quoteHorizontalPosition}
                                    onChange={(value) =>
                                        setAttributes({
                                            quoteHorizontalPosition: value,
                                        })
                                    }
                                    isBlock
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                >
                                    {ALIGN_ITEMS.map((item, index) => (
                                        <ToggleGroupControlOption
                                            key={index}
                                            value={item.value}
                                            label={item.label}
                                        />
                                    ))}
                                </ToggleGroupControl>

                                {quoteHorizontalPosition === "center" && (
                                    <ToggleGroupControl
                                        label={__("Quote Vertical Position", "essential-blocks")}

                                        value={quoteVerticalPosition}
                                        onChange={(value) =>
                                            setAttributes({
                                                quoteVerticalPosition: value,
                                            })
                                        }
                                        isBlock
                                        __next40pxDefaultSize
                                        __nextHasNoMarginBottom
                                    >
                                        {DESC_POSITIONS.map((item, index) => (
                                            <ToggleGroupControlOption
                                                key={index}
                                                value={item.value}
                                                label={item.label}
                                            />
                                        ))}
                                    </ToggleGroupControl>
                                )}
                            </>
                        )}

                        {enableQuote && quoteHorizontalPosition !== "center" && (
                            <ToggleControl
                                label={__("Stack Quote Icon on Mobile", "essential-blocks")}
                                help={__("Shows the quote icon above the description on mobile screens.", "essential-blocks")}
                                checked={quoteStackOnMobile}
                                onChange={(value) =>
                                    setAttributes({
                                        quoteStackOnMobile: value,
                                    })
                                }
                                __nextHasNoMarginBottom
                            />
                        )}

                        <ToggleControl
                            label="Show Rating"
                            checked={showRating}
                            onChange={() =>
                                setAttributes({
                                    showRating: !showRating,
                                })
                            }
                            __nextHasNoMarginBottom
                        />

                        {showRating && (
                            <>
                                <RangeControl
                                    label={__("Rating", "essential-blocks")}
                                    value={rating}
                                    onChange={(newValue) =>
                                        setAttributes({
                                            // Reset must never store undefined:
                                            // save() would print rating-undefined.
                                            rating: newValue ?? RATING_DEFAULT,
                                        })
                                    }
                                    min={0}
                                    max={5}
                                    step={0.5}
                                    allowReset={true}
                                    resetFallbackValue={RATING_DEFAULT}
                                    __nextHasNoMarginBottom
                                    __next40pxDefaultSize
                                />

                                <ToggleControl
                                    label="Rating With Description"
                                    checked={ratingIndivisual}
                                    onChange={(ratingIndivisual) => handleRating(ratingIndivisual)}
                                    __nextHasNoMarginBottom
                                />
                                {ratingIndivisual && (
                                    <>
                                        <ToggleGroupControl
                                            label={__("Rating Position", "essential-blocks")}

                                            value={ratingPosition}
                                            onChange={(value) =>
                                                setAttributes({
                                                    ratingPosition: value,
                                                })
                                            }
                                            isBlock
                                            __next40pxDefaultSize
                                            __nextHasNoMarginBottom
                                        >
                                            {RATING_POSITION.map((item, index) => (
                                                <ToggleGroupControlOption
                                                    key={index}
                                                    value={item.value}
                                                    label={item.label}
                                                />
                                            ))}
                                        </ToggleGroupControl>
                                    </>
                                )}
                            </>
                        )}
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("Links", "essential-blocks")} initialOpen={false}>
                        <TextControl
                            label={__("User Name URL", "essential-blocks")}
                            type="url"
                            value={userNameUrl}
                            onChange={(value) =>
                                setAttributes({
                                    userNameUrl: value,
                                })
                            }
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        />
                        <TextControl
                            label={__("Company URL", "essential-blocks")}
                            type="url"
                            value={companyUrl}
                            onChange={(value) =>
                                setAttributes({
                                    companyUrl: value,
                                })
                            }
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        />
                        {(userNameUrl || companyUrl) && (
                            <ToggleControl
                                label={__("Open in New Tab", "essential-blocks")}
                                checked={linkNewTab}
                                onChange={(value) =>
                                    setAttributes({
                                        linkNewTab: value,
                                    })
                                }
                                __nextHasNoMarginBottom
                            />
                        )}
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("SEO & Semantics", "essential-blocks")} initialOpen={false}>
                        <ToggleControl
                            label={__("Use Semantic Markup", "essential-blocks")}
                            help={__("Outputs the description as a <blockquote> and the user name as a <cite> instead of paragraphs.", "essential-blocks")}
                            checked={semanticMarkup}
                            onChange={(value) =>
                                setAttributes({
                                    semanticMarkup: value,
                                })
                            }
                            __nextHasNoMarginBottom
                        />
                        <ToggleControl
                            label={__("Review Schema", "essential-blocks")}
                            help={__("Adds Review structured data (JSON-LD) for this testimonial on the frontend.", "essential-blocks")}
                            checked={enableReviewSchema}
                            onChange={(value) =>
                                setAttributes({
                                    enableReviewSchema: value,
                                })
                            }
                            __nextHasNoMarginBottom
                        />
                        {enableReviewSchema && (
                            <>
                                {!hasVisibleRating && (
                                    <Notice status="warning" isDismissible={false}>
                                        {__("Review schema is added only when Show Rating is on with a rating above 0. Google needs a visible rating for review snippets.", "essential-blocks")}
                                    </Notice>
                                )}
                                <SelectControl
                                    label={__("Reviewed Item Type", "essential-blocks")}
                                    value={reviewItemType}
                                    options={reviewItemTypeOptions}
                                    onChange={(value) =>
                                        setAttributes({
                                            reviewItemType: value,
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />
                                {savedSelfServingType && (
                                    <Notice status="warning" isDismissible={false}>
                                        {__("Reviews of your own business or organization are self-serving reviews. Google does not show review stars for them. Use the product, software or course the testimonial is about.", "essential-blocks")}
                                    </Notice>
                                )}
                                <TextControl
                                    label={__("Reviewed Item Name", "essential-blocks")}
                                    help={__("Leave empty to use the site title.", "essential-blocks")}
                                    value={reviewItemName}
                                    onChange={(value) =>
                                        setAttributes({
                                            reviewItemName: value,
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />
                            </>
                        )}
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("Avatar", "essential-blocks")} initialOpen={false}>
                        <ToggleControl
                            label="Display Avatar"
                            checked={displayAvatar}
                            onChange={() =>
                                setAttributes({
                                    displayAvatar: !displayAvatar,
                                })
                            }
                            __nextHasNoMarginBottom
                        />
                        {displayAvatar && (
                            <ImageComponent.GeneralTab
                                onSelect={(media) =>
                                    setAttributes({
                                        imageUrl: getAvatarUrlForSize(media, imageSize),
                                        imageId: media.id,
                                    })
                                }
                                value={imageUrl}
                                hasTag={false}
                                hasCaption={false}
                                hasStyle={false}
                                hasLink={false}
                                showInPanel={false}
                            />
                        )}

                        {layoutPreset == "layout-preset-1" && (
                            <>
                                {displayAvatar && (
                                    <ToggleControl
                                        label={__("Avatar Inline", "essential-blocks")}
                                        checked={avatarInline}
                                        onChange={() =>
                                            setAttributes({
                                                avatarInline: !avatarInline,
                                            })
                                        }
                                        __nextHasNoMarginBottom
                                    />
                                )}

                                {displayAvatar && (
                                    <ToggleGroupControl
                                        label={__("Image Position", "essential-blocks")}
                                        value={imagePosition}
                                        onChange={(value) =>
                                            setAttributes({
                                                imagePosition: value,
                                            })
                                        }
                                        isBlock
                                        __next40pxDefaultSize
                                        __nextHasNoMarginBottom
                                    >
                                        {IMG_POSITIONS.map((item, index) => (
                                            <ToggleGroupControlOption
                                                key={index}
                                                value={item.value}
                                                label={item.label}
                                            />
                                        ))}
                                    </ToggleGroupControl>
                                )}
                            </>
                        )}

                        {displayAvatar && imageUrl && (
                            <InspectorPanel.PanelBody title={__("Image Setting", "essential-blocks")}>
                                {imageUrl && (
                                    <ImageAvatar
                                        imageUrl={imageUrl}
                                        onDeleteImage={() =>
                                            setAttributes({
                                                imageUrl: null,
                                                imageId: undefined,
                                            })
                                        }
                                    />
                                )}

                                <ToggleControl
                                    label={__("Decorative Image", "essential-blocks")}
                                    help={__("Decorative images get an empty alt text and are skipped by screen readers.", "essential-blocks")}
                                    checked={avatarDecorative}
                                    onChange={(value) =>
                                        setAttributes({
                                            avatarDecorative: value,
                                        })
                                    }
                                    __nextHasNoMarginBottom
                                />

                                {!avatarDecorative && (
                                    <TextControl
                                        label={__("Alt Text", "essential-blocks")}
                                        help={__("Leave empty to use the alt text from the Media Library, or \"Photo of\" and the user name when that is empty too.", "essential-blocks")}
                                        value={avatarAlt}
                                        onChange={(value) =>
                                            setAttributes({
                                                avatarAlt: value,
                                            })
                                        }
                                        __next40pxDefaultSize
                                        __nextHasNoMarginBottom
                                    />
                                )}

                                <ToggleControl
                                    label={__("Round Avatar", "essential-blocks")}
                                    checked={borderRadius === 50}
                                    onChange={() =>
                                        setAttributes({
                                            borderRadius: borderRadius === 50 ? 0 : 50,
                                        })
                                    }
                                    __nextHasNoMarginBottom
                                />

                                <RangeControl
                                    label={__("Border Radius", "essential-blocks")}
                                    value={borderRadius}
                                    onChange={(newValue) =>
                                        setAttributes({
                                            borderRadius: newValue,
                                        })
                                    }
                                    min={0}
                                    max={50}
                                    __nextHasNoMarginBottom
                                    __next40pxDefaultSize
                                />
                            </InspectorPanel.PanelBody>
                        )}
                    </InspectorPanel.PanelBody>
                    <MaskingPanel />
                </>
            </InspectorPanel.General>
            <InspectorPanel.Style>
                <>
                    <InspectorPanel.PanelBody title={__("Color", "essential-blocks")} initialOpen={true}>
                        <ColorControl
                            label={__("Username Color", "essential-blocks")}
                            color={userNameColor}
                            attributeName={'userNameColor'}
                        />
                        <ColorControl
                            label={__("Company Color", "essential-blocks")}
                            color={companyColor}
                            attributeName={'companyColor'}
                        />
                        <ColorControl
                            label={__("Description Color", "essential-blocks")}
                            color={descriptionColor}
                            attributeName={'descriptionColor'}
                        />
                        <ColorControl
                            label={__("Quote Color", "essential-blocks")}
                            color={quoteColor}
                            attributeName={'quoteColor'}
                        />
                        <ColorControl
                            label={__("Rating Color", "essential-blocks")}
                            color={ratingColor}
                            attributeName={'ratingColor'}
                        />
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("Typography", "essential-blocks")} initialOpen={false}>
                        <TypographyDropdown
                            baseLabel="Username"
                            typographyPrefixConstant={"username"}
                        />
                        <TypographyDropdown
                            baseLabel="Company"
                            typographyPrefixConstant={"company"}
                        />
                        <TypographyDropdown
                            baseLabel="Description"
                            typographyPrefixConstant={"description"}
                        />
                        {enableQuote && (
                            <ResponsiveRangeController
                                baseLabel={__("Quote Size", "essential-blocks")}
                                controlName={QUOTE_SIZE}
                                units={UNIT_TYPES}
                                min={1}
                                max={200}
                                step={1}
                            />
                        )}
                        {showRating && (
                            <ResponsiveRangeController
                                baseLabel={__("Rating Size", "essential-blocks")}
                                controlName={RATING_SIZE}
                                units={UNIT_TYPES}
                                min={1}
                                max={100}
                                step={1}
                            />
                        )}
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("Image", "essential-blocks")} initialOpen={false}>
                        {layoutPreset == "layout-preset-2" && (
                            <ColorControl
                                label={__("Overlay Color", "essential-blocks")}
                                color={imageOverlayColor}
                                attributeName={'imageOverlayColor'}
                            />

                        )}
                        <ResponsiveRangeController
                            baseLabel={__("Width", "essential-blocks")}
                            controlName={IMG_WIDTH}
                            units={UNIT_TYPES}
                            min={1}
                            max={200}
                            step={1}
                        />
                        <ResponsiveRangeController
                            baseLabel={__("Gap", "essential-blocks")}
                            controlName={IMG_GAP}
                            units={UNIT_TYPES}
                            min={1}
                            max={200}
                            step={1}
                        />
                        <InspectorPanel.PanelBody title={__("Border & Shadow")} initialOpen={true}>
                            <BorderShadowControl
                                controlName={ImgBdShadow}
                                // noShadow
                                // noBorder
                                noBorderRadius
                                noBorderRadiusHover
                            />
                        </InspectorPanel.PanelBody>
                    </InspectorPanel.PanelBody>
                </>
            </InspectorPanel.Style>
        </InspectorPanel>
    );
}

export default Inspector;
