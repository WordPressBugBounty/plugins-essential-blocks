/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import { memo, useState, useEffect } from "@wordpress/element";
import { RichText } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";
import apiFetch from "@wordpress/api-fetch";
import { addQueryArgs } from "@wordpress/url";

/**
 * Internal dependencies
 */
import {
    BlockProps,
    withBlockContext,
    EBDisplayIconEdit,
} from "@essential-blocks/controls";

import Inspector from "./inspector";
import Style from "./style";
import defaultAttributes from "./attributes";
import { DEFAULT_ITEMS } from "./constants";
import { getActiveIndex, getWrapperClasses, getTitleTag } from "./helpers";

function Edit(props) {
    const { attributes, setAttributes, isSelected } = props;
    const {
        blockId,
        classHook,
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
        acfExtraFields,
        acfDefaultIcon,
    } = attributes;

    const isAcf = dataSource === "acf";
    const acfExtraKey = (acfExtraFields || []).join(",");
    const [activeIndex, setActiveIndex] = useState(() => getActiveIndex(items));
    const [selectedItemId, setSelectedItemId] = useState(null);
    const [acfData, setAcfData] = useState({ loading: false, active: true, items: [] });

    const postId = useSelect(
        (select) => select("core/editor")?.getCurrentPostId?.(),
        []
    );

    // Seed demo items only for a freshly inserted block.
    useEffect(() => {
        if (!blockId && items.length === 0) {
            setAttributes({ items: DEFAULT_ITEMS });
            setActiveIndex(0);
        }
    }, []);

    // Keep the editor's active item valid when items are removed/reordered.
    useEffect(() => {
        const list = isAcf ? acfData.items : items;
        if (activeIndex >= list.length) {
            setActiveIndex(list.length ? list.length - 1 : -1);
        }
    }, [items.length, acfData.items.length, isAcf]);

    // Follow "Active as Default" toggles from the inspector.
    const activeFlags = items.map((item) => (item?.isActive ? "1" : "0")).join("");
    useEffect(() => {
        if (!isAcf) {
            setActiveIndex(getActiveIndex(items));
        }
    }, [activeFlags]);

    // ACF preview rows.
    useEffect(() => {
        if (!isAcf) {
            return;
        }
        // Asked even with no repeater picked, so the canvas knows whether ACF
        // is active and says the same as the inspector.
        let cancelled = false;
        setAcfData((prev) => ({ ...prev, loading: true }));
        apiFetch({
            path: addQueryArgs("/essential-blocks/v1/interactive-circle/acf", {
                post_id: postId || 0,
                repeater: acfRepeater,
                title: acfTitleField,
                content: acfContentField,
                link: acfLinkField,
                icon_image: acfIconImageField,
                extras: acfExtraKey,
            }),
        })
            .then((res) => {
                if (!cancelled) {
                    setAcfData({
                        loading: false,
                        active: !!res?.active,
                        items: Array.isArray(res?.items) ? res.items : [],
                    });
                    setActiveIndex(0);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setAcfData({ loading: false, active: true, items: [] });
                }
            });
        return () => {
            cancelled = true;
        };
    }, [
        isAcf,
        postId,
        acfRepeater,
        acfTitleField,
        acfContentField,
        acfLinkField,
        acfIconImageField,
        acfExtraKey,
    ]);

    const enhancedProps = {
        ...props,
        blockPrefix: "eb-interactive-circle",
        style: <Style {...props} />,
    };

    const updateItem = (index, key, value) => {
        const next = items.map((item, i) =>
            i === index ? { ...item, [key]: value } : item
        );
        setAttributes({ items: next });
    };

    const onItemSelect = (index, item) => {
        setActiveIndex(index);
        if (!isAcf) {
            setSelectedItemId(item.id);
        }
    };

    const TitleTag = getTitleTag(contentTitleTag);
    const list = isAcf
        ? acfData.items.map((row, i) => ({
              id: `acf_${i}`,
              title: row.title,
              contentTitle: "",
              content: row.content,
              btnIcon: row.icon_image ? "" : acfDefaultIcon,
              contentIcon: row.icon_image ? "" : acfDefaultIcon,
              iconImage: row.icon_image,
              extras: row.extras || [],
          }))
        : items;

    const renderIcon = (item, icon) => {
        if (item.iconImage) {
            return (
                <img
                    className="eb-ic-acf-icon"
                    src={item.iconImage}
                    alt={item.title || ""}
                />
            );
        }
        return icon ? <EBDisplayIconEdit icon={icon} /> : null;
    };

    return (
        <>
            {isSelected && (
                <Inspector
                    {...props}
                    selectedItemId={selectedItemId}
                />
            )}
            <BlockProps.Edit {...enhancedProps}>
                <div
                    className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ""}`}
                >
                    {/* Rotation is a frontend effect; keep the editor canvas static. */}
                    <div className={getWrapperClasses({ ...attributes, rotate: false })}>
                        {isAcf && !acfData.active && (
                            <p className="eb-ic-notice">
                                {__(
                                    "Advanced Custom Fields (ACF) is not active. Install and activate ACF to use this data source.",
                                    "essential-blocks"
                                )}
                            </p>
                        )}
                        {isAcf && acfData.active && !acfRepeater && (
                            <p className="eb-ic-notice">
                                {__(
                                    "Select an ACF repeater field from the block settings.",
                                    "essential-blocks"
                                )}
                            </p>
                        )}
                        {isAcf && acfData.active && acfRepeater && !acfData.loading && list.length === 0 && (
                            <p className="eb-ic-notice">
                                {__(
                                    "No rows found in the selected ACF repeater for this post.",
                                    "essential-blocks"
                                )}
                            </p>
                        )}
                        <div className="eb-ic-info">
                            {/* Mirrors save.js: a tablist with only tabs, panels beside it. */}
                            <div className="eb-ic-inner" data-items={list.length}>
                                <div className="eb-ic-tabs" role="tablist">
                                    {list.map((item, index) => {
                                        const k = index + 1;
                                        const isActive = index === activeIndex;
                                        return (
                                            <div
                                                className={`eb-ic-item eb-ic-item-${k}`}
                                                key={item.id || k}
                                            >
                                                <div
                                                    className={`eb-ic-btn${isActive ? " active" : ""}`}
                                                    role="tab"
                                                    tabIndex="0"
                                                    aria-selected={isActive}
                                                    onClick={() => onItemSelect(index, item)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter" || e.key === " ") {
                                                            e.preventDefault();
                                                            onItemSelect(index, item);
                                                        }
                                                    }}
                                                >
                                                    {preset !== "preset-1" && (
                                                        <div className="eb-ic-shapes">
                                                            <div className="eb-ic-shape-1"></div>
                                                            <div className="eb-ic-shape-2"></div>
                                                        </div>
                                                    )}
                                                    <div className="eb-ic-btn-icon">
                                                        <div className="eb-ic-icon-inner">
                                                            {showBtnIcon && renderIcon(item, item.btnIcon)}
                                                            {showBtnText && (
                                                                <RichText.Content
                                                                    tagName="span"
                                                                    className="eb-ic-btn-text"
                                                                    value={item.title}
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="eb-ic-panels">
                                    {list.map((item, index) => {
                                        const k = index + 1;
                                        const isActive = index === activeIndex;
                                        return (
                                            <div
                                                className={`eb-ic-btn-content${isActive ? " active" : ""}`}
                                                role="tabpanel"
                                                key={item.id || k}
                                            >
                                                <div className="eb-ic-content">
                                                    {preset === "preset-2" &&
                                                        showContentIcon && (
                                                            <div className="eb-ic-content-icon">
                                                                {renderIcon(item, item.contentIcon)}
                                                            </div>
                                                        )}
                                                    {isAcf ? (
                                                        <>
                                                            <div
                                                                className="eb-ic-content-text"
                                                                dangerouslySetInnerHTML={{
                                                                    __html: item.content || "",
                                                                }}
                                                            />
                                                            {item.extras.length > 0 && (
                                                                <ul className="eb-ic-extras">
                                                                    {item.extras.map((extra, ei) => (
                                                                        <li className="eb-ic-extra" key={ei}>
                                                                            {extra}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <>
                                                            {isActive && (isSelected || item.contentTitle) ? (
                                                                <RichText
                                                                    tagName={TitleTag}
                                                                    className="eb-ic-content-title"
                                                                    value={item.contentTitle}
                                                                    onChange={(value) =>
                                                                        updateItem(index, "contentTitle", value)
                                                                    }
                                                                    placeholder={__(
                                                                        "Add title…",
                                                                        "essential-blocks"
                                                                    )}
                                                                />
                                                            ) : (
                                                                item.contentTitle && (
                                                                    <RichText.Content
                                                                        tagName={TitleTag}
                                                                        className="eb-ic-content-title"
                                                                        value={item.contentTitle}
                                                                    />
                                                                )
                                                            )}
                                                            {isActive ? (
                                                                <RichText
                                                                    tagName="div"
                                                                    className="eb-ic-content-text"
                                                                    value={item.content}
                                                                    onChange={(value) =>
                                                                        updateItem(index, "content", value)
                                                                    }
                                                                    placeholder={__(
                                                                        "Add content…",
                                                                        "essential-blocks"
                                                                    )}
                                                                />
                                                            ) : (
                                                                <RichText.Content
                                                                    tagName="div"
                                                                    className="eb-ic-content-text"
                                                                    value={item.content}
                                                                />
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </BlockProps.Edit>
        </>
    );
}

export default memo(withBlockContext(defaultAttributes)(Edit));
