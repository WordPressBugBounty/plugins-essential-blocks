/**
 * WordPress dependencies
 */
import { RichText } from "@wordpress/block-editor";

/**
 * Internal dependencies
 */
import {
    BlockProps,
    EBDisplayIconSave,
} from "@essential-blocks/controls";
import {
    getActiveIndex,
    getWrapperClasses,
    supportsAutoplay,
    getTitleTag,
    getItemLink,
} from "./helpers";

const Save = ({ attributes }) => {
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
        event,
        animation,
        autoplay,
        autoplayInterval,
    } = attributes;

    const isAcf = dataSource === "acf";
    const visibleItems = isAcf ? [] : items;
    const activeIndex = getActiveIndex(visibleItems);
    const TitleTag = getTitleTag(contentTitleTag);

    return (
        <BlockProps.Save attributes={attributes}>
            <div
                className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ""}`}
            >
                <div
                    className={getWrapperClasses(attributes)}
                    data-id={blockId}
                    data-preset={preset}
                    data-event={event}
                    data-animation={animation}
                    data-autoplay={
                        autoplay && supportsAutoplay(preset) ? "1" : "0"
                    }
                    data-autoplay-interval={autoplayInterval}
                    data-source={dataSource}
                >
                    <div className="eb-ic-info">
                        {/* Tabs and panels are separate lists: a tablist may only own tabs. */}
                        <div className="eb-ic-inner" data-items={visibleItems.length}>
                            <div className="eb-ic-tabs" role="tablist">
                                {visibleItems.map((item, index) => {
                                    const k = index + 1;
                                    const isActive = index === activeIndex;
                                    const link = getItemLink(item);

                                    const iconBlock = (
                                        <div className="eb-ic-btn-icon">
                                            <div className="eb-ic-icon-inner">
                                                {showBtnIcon && item.btnIcon && (
                                                    <EBDisplayIconSave
                                                        icon={item.btnIcon}
                                                        className="eb-ic-btn-icon-el"
                                                    />
                                                )}
                                                {showBtnText && (
                                                    <RichText.Content
                                                        tagName="span"
                                                        className="eb-ic-btn-text"
                                                        value={item.title}
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    );

                                    // A linked item's tab is the link itself: a tab may not
                                    // contain another focusable element.
                                    const TabTag = link ? "a" : "div";
                                    const linkProps = link
                                        ? {
                                              href: link,
                                              target: item.linkNewTab ? "_blank" : undefined,
                                              rel: item.linkNewTab ? "noopener noreferrer" : undefined,
                                          }
                                        : {};

                                    return (
                                        <div
                                            className={`eb-ic-item eb-ic-item-${k}`}
                                            key={item.id || k}
                                        >
                                            <TabTag
                                                className={`eb-ic-btn${link ? " eb-ic-btn-link" : ""}${isActive ? " active" : ""}`}
                                                id={`${blockId}-tab-${k}`}
                                                role="tab"
                                                tabIndex={isActive ? "0" : "-1"}
                                                aria-selected={isActive ? "true" : "false"}
                                                aria-controls={`${blockId}-panel-${k}`}
                                                {...linkProps}
                                            >
                                                {preset !== "preset-1" && (
                                                    <div className="eb-ic-shapes">
                                                        <div className="eb-ic-shape-1"></div>
                                                        <div className="eb-ic-shape-2"></div>
                                                    </div>
                                                )}
                                                {iconBlock}
                                            </TabTag>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="eb-ic-panels">
                                {visibleItems.map((item, index) => {
                                    const k = index + 1;
                                    const isActive = index === activeIndex;
                                    return (
                                        <div
                                            className={`eb-ic-btn-content${isActive ? " active" : ""}`}
                                            id={`${blockId}-panel-${k}`}
                                            role="tabpanel"
                                            aria-labelledby={`${blockId}-tab-${k}`}
                                            key={item.id || k}
                                        >
                                            <div className="eb-ic-content">
                                                {preset === "preset-2" &&
                                                    showContentIcon &&
                                                    item.contentIcon && (
                                                        <div className="eb-ic-content-icon">
                                                            <EBDisplayIconSave
                                                                icon={item.contentIcon}
                                                            />
                                                        </div>
                                                    )}
                                                {item.contentTitle && (
                                                    <RichText.Content
                                                        tagName={TitleTag}
                                                        className="eb-ic-content-title"
                                                        value={item.contentTitle}
                                                    />
                                                )}
                                                <RichText.Content
                                                    tagName="div"
                                                    className="eb-ic-content-text"
                                                    value={item.content}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </BlockProps.Save>
    );
};

export default Save;
