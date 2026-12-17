/**
 * Blocks tab: find, filter and enable/disable blocks.
 */
/**
 * WordPress dependencies
 */
import { __, _n, sprintf } from "@wordpress/i18n";
import * as wpElement from "@wordpress/element";

/**
 * Internal dependencies
 */
import PageHeader from "../ui/PageHeader";
import SearchInput from "../ui/SearchInput";
import FilterChips from "../ui/FilterChips";
import Segmented from "../ui/Segmented";
import EmptyState from "../ui/EmptyState";
import Button from "../ui/Button";
import BlockCard from "./BlockCard";
import ProUpgradeModal from "../ProUpgradeModal";
import { useBlocks, getBlockItems } from "./BlocksContext";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../ui/ConfirmDialog";
import useSectionNav from "../../hooks/useSectionNav";
import useUnsavedGuard from "../../hooks/useUnsavedGuard";
import CategoryIcon from "../../icons/category-icons";
import { STATUS_LABELS, TIER_LABELS, statusValues, matchesStatus } from "../helpers/filterLabels";

const CATEGORY_LABELS = {
    content: () => __("Content Blocks", "essential-blocks"),
    creative: () => __("Creative Blocks", "essential-blocks"),
    dynamic: () => __("Dynamic Blocks", "essential-blocks"),
    form: () => __("Form Blocks", "essential-blocks"),
    layout: () => __("Layout Blocks", "essential-blocks"),
    marketing: () => __("Marketing Blocks", "essential-blocks"),
    social: () => __("Social Blocks", "essential-blocks"),
    woocommerce: () => __("WooCommerce Blocks", "essential-blocks"),
};

const categoryLabel = (category) =>
    CATEGORY_LABELS[category]?.() ??
    sprintf(
        /* translators: %s: block category name. */
        __("%s Blocks", "essential-blocks"),
        category.charAt(0).toUpperCase() + category.slice(1)
    );

// Chip labels drop the trailing "Blocks" to keep the row compact.
const CHIP_LABELS = {
    content: () => __("Content", "essential-blocks"),
    creative: () => __("Creative", "essential-blocks"),
    dynamic: () => __("Dynamic", "essential-blocks"),
    form: () => __("Form", "essential-blocks"),
    layout: () => __("Layout", "essential-blocks"),
    marketing: () => __("Marketing", "essential-blocks"),
    social: () => __("Social", "essential-blocks"),
    woocommerce: () => __("WooCommerce", "essential-blocks"),
};

const { useCallback, useMemo, useRef, useState } = wpElement;
// React 18 (WP 6.2+); identity fallback keeps older runtimes working.
const useDeferredValue = wpElement.useDeferredValue ?? ((value) => value);

const SearchIcon = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
    </svg>
);

export default function BlocksManager() {
    const { all_blocks_default: blockMeta = {} } = EssentialBlocksLocalize;
    const { blocks, setMany, isProActive } = useBlocks();
    const { show, dismiss } = useToast();
    const confirm = useConfirm();

    const [query, setQuery] = useState("");
    const [status, setStatus] = useState("all");
    const [tier, setTier] = useState("all");
    const [showUpgrade, setShowUpgrade] = useState(false);
    // Figma Save Bar: switches only stage changes ({ key: enabled }) until
    // "Save settings" commits them in one request; Discard drops them.
    const [pending, setPending] = useState({});
    const [saving, setSaving] = useState(false);
    const deferredQuery = useDeferredValue(query);

    const items = useMemo(
        () => getBlockItems(blocks, blockMeta, isProActive),
        [blocks, blockMeta, isProActive]
    );

    const manageable = items.filter((item) => !item.locked);
    const enabledCount = manageable.filter((item) => item.enabled).length;
    const lockedCount = items.length - manageable.length;

    const searchMatches = useMemo(() => {
        const q = deferredQuery.trim().toLowerCase();
        if (!q) {
            return items;
        }
        return items.filter(
            (item) =>
                item.label.toLowerCase().includes(q) ||
                item.key.toLowerCase().includes(q)
        );
    }, [items, deferredQuery]);

    // Locked (Pro without Pro active) blocks have their own filter.
    const matchStatus = (item, value) => matchesStatus(item.locked, item.enabled, value);
    const matchTier = (item, value) =>
        value === "all" || (value === "pro") === item.isPro;

    // Each group's counts follow the search and the other group's choice.
    const inTier = searchMatches.filter((item) => matchTier(item, tier));
    const inStatus = searchMatches.filter((item) => matchStatus(item, status));
    const countBy = (list, match, value) => list.filter((item) => match(item, value)).length;

    const statusMatches = inTier.filter((item) => matchStatus(item, status));

    const categories = useMemo(
        () => [...new Set(items.map((item) => item.category))].sort(),
        [items]
    );

    const categoryOptions = [
        {
            value: "all",
            label: __("All", "essential-blocks"),
            count: statusMatches.length,
            icon: <CategoryIcon name="blocks-all" />,
        },
        ...categories.map((cat) => {
            const count = statusMatches.filter((item) => item.category === cat).length;
            return {
                value: cat,
                label: CHIP_LABELS[cat]?.() ?? categoryLabel(cat),
                count,
                icon: <CategoryIcon name={cat} />,
                disabled: count === 0,
            };
        }),
    ];

    // Category chips jump to a section; only search and status filter.
    const visible = statusMatches;

    const groups = categories
        .map((cat) => ({ cat, items: visible.filter((item) => item.category === cat) }))
        .filter((group) => group.items.length);

    const { toolbarRef, active: activeCategory, goTo: goToCategory } = useSectionNav(
        groups.map((group) => group.cat),
        "eb-blocks-group-"
    );

    // Saved state per key, read by the callbacks below without re-creating them.
    const savedEnabled = useRef({});
    savedEnabled.current = Object.fromEntries(items.map((item) => [item.key, item.enabled]));

    const onToggle = useCallback((key, enabled) => {
        setPending((prev) => {
            const next = { ...prev };
            if (savedEnabled.current[key] === enabled) {
                delete next[key];
            } else {
                next[key] = enabled;
            }
            return next;
        });
    }, []);

    const pendingCount = Object.keys(pending).length;

    // Leaving the page or switching dashboard tab with staged changes asks first.
    useUnsavedGuard(pendingCount > 0, {
        message: __("Your block changes haven't been saved.", "essential-blocks"),
        onConfirmLeave: () => setPending({}),
    });

    const summarize = (changes) => {
        const keys = Object.keys(changes);
        if (keys.length === 1) {
            const label = blockMeta[keys[0]]?.label || keys[0];
            return changes[keys[0]]
                ? /* translators: %s: block name. */
                  sprintf(__("%s enabled.", "essential-blocks"), label)
                : /* translators: %s: block name. */
                  sprintf(__("%s disabled.", "essential-blocks"), label);
        }
        const on = keys.filter((key) => changes[key]).length;
        const off = keys.length - on;
        if (on && off) {
            return sprintf(
                /* translators: 1: number of blocks disabled, 2: number of blocks enabled. */
                _n("%1$d block disabled, %2$d enabled.", "%1$d blocks disabled, %2$d enabled.", off, "essential-blocks"),
                off,
                on
            );
        }
        return on
            ? sprintf(
                  /* translators: %d: number of blocks. */
                  _n("%d block enabled.", "%d blocks enabled.", on, "essential-blocks"),
                  on
              )
            : sprintf(
                  /* translators: %d: number of blocks. */
                  _n("%d block disabled.", "%d blocks disabled.", off, "essential-blocks"),
                  off
              );
    };

    const saveChanges = () => {
        const changes = { ...pending };
        const count = Object.keys(changes).length;
        if (!count || saving) {
            return;
        }
        setSaving(true);
        const savingId = show({
            type: "saving",
            message: sprintf(
                /* translators: %d: number of changes. */
                _n("Saving %d change…", "Saving %d changes…", count, "essential-blocks"),
                count
            ),
            description: __("Updating blocks on your site", "essential-blocks"),
        });
        setMany(changes).then((ok) => {
            dismiss(savingId);
            setSaving(false);
            if (ok) {
                // Keep anything switched again while the request ran.
                setPending((prev) => {
                    const next = { ...prev };
                    Object.keys(changes).forEach((key) => {
                        if (next[key] === changes[key]) {
                            delete next[key];
                        }
                    });
                    return next;
                });
                show({
                    message: sprintf(
                        /* translators: %d: number of changes. */
                        _n("%d change saved", "%d changes saved", count, "essential-blocks"),
                        count
                    ),
                    description: summarize(changes),
                });
                return;
            }
            const errorId = show({
                type: "error",
                message: __("Couldn't save your changes", "essential-blocks"),
                description: __(
                    "Nothing was changed. Check your connection and try again.",
                    "essential-blocks"
                ),
                action: {
                    label: __("Try again", "essential-blocks"),
                    onClick: () => {
                        dismiss(errorId);
                        saveRef.current();
                    },
                },
            });
        });
    };
    // "Try again" in the error toast runs the latest save (current staging).
    const saveRef = useRef(saveChanges);
    saveRef.current = saveChanges;

    const onUnlock = useCallback(() => setShowUpgrade(true), []);

    // Section bulk actions act on the section's visible blocks that can be
    // managed (locked Pro blocks are never switched on while Pro is inactive).
    const setGroup = (list, enabled) => {
        const changes = {};
        list.forEach((item) => {
            changes[item.key] = enabled;
        });
        // The bulk action saves at once; staged switches it covers are done.
        setPending((prev) => {
            const next = { ...prev };
            list.forEach((item) => delete next[item.key]);
            return next;
        });
        setMany(changes).then((ok) =>
            show(
                ok
                    ? {
                          message: enabled
                              ? sprintf(
                                    /* translators: %d: number of blocks. */
                                    _n("%d block enabled", "%d blocks enabled", list.length, "essential-blocks"),
                                    list.length
                                )
                              : sprintf(
                                    /* translators: %d: number of blocks. */
                                    _n("%d block disabled", "%d blocks disabled", list.length, "essential-blocks"),
                                    list.length
                                ),
                      }
                    : {
                          type: "error",
                          message: __("Couldn't save your changes. Please try again.", "essential-blocks"),
                      }
            )
        );
    };

    // Figma section header: "Enable All" while any block is off, otherwise
    // "Turn All Off". Turning off breaks pages built with them: confirm first.
    const onGroupBulk = async (group) => {
        const list = group.items.filter((item) => !item.locked);
        const shown = (item) => pending[item.key] ?? item.enabled;
        const anyOff = list.some((item) => !shown(item));
        if (anyOff) {
            // Includes staged "off" switches; already-on blocks are skipped.
            setGroup(list.filter((item) => !shown(item) || !item.enabled), true);
            return;
        }
        const ok = await confirm({
            title: sprintf(
                /* translators: %s: block category, e.g. "Content Blocks". */
                __("Turn off all %s?", "essential-blocks"),
                categoryLabel(group.cat)
            ),
            message: __(
                "Disabled blocks are removed from the editor and never load on your site, so pages built with them will stop displaying that content. You can turn them back on with Enable All.",
                "essential-blocks"
            ),
            confirmLabel: __("Turn All Off", "essential-blocks"),
            tone: "danger",
        });
        if (ok) {
            setGroup(list, false);
        }
    };

    const clearFilters = () => {
        setQuery("");
        setStatus("all");
        setTier("all");
    };

    const resultsText = sprintf(
        /* translators: %d: number of blocks. */
        _n("%d block found", "%d blocks found", visible.length, "essential-blocks"),
        visible.length
    );

    return (
        <div className="eb-blocks-manager">
            <PageHeader
                title={__("Blocks", "essential-blocks")}
                description={
                    lockedCount
                        ? sprintf(
                              /* translators: 1: enabled blocks, 2: total blocks, 3: PRO blocks that need Essential Blocks PRO. */
                              __("%1$d of %2$d blocks enabled (%3$d PRO). Disabled blocks are removed from the editor and never load on your site.", "essential-blocks"),
                              enabledCount,
                              items.length,
                              lockedCount
                          )
                        : sprintf(
                              /* translators: 1: enabled blocks, 2: total blocks. */
                              __("%1$d of %2$d blocks enabled. Disabled blocks are removed from the editor and never load on your site.", "essential-blocks"),
                              enabledCount,
                              items.length
                          )
                }
            />

            <div className="eb-dash-toolbar" role="search" ref={toolbarRef}>
                <div className="eb-dash-toolbar__row">
                    <SearchInput
                        value={query}
                        onChange={setQuery}
                        label={__("Search blocks", "essential-blocks")}
                        placeholder={sprintf(
                            /* translators: %d: number of blocks. */
                            __("Search %d blocks by name", "essential-blocks"),
                            items.length
                        )}
                    />
                    <div className="eb-dash-toolbar__filters">
                        <Segmented
                            label={__("Filter by status", "essential-blocks")}
                            value={status}
                            onChange={setStatus}
                            options={statusValues(lockedCount > 0).map((value) => ({
                                value,
                                label: STATUS_LABELS[value](),
                                count: countBy(inTier, matchStatus, value),
                            }))}
                        />
                        <Segmented
                            label={__("Filter by plan", "essential-blocks")}
                            value={tier}
                            onChange={setTier}
                            options={["all", "free", "pro"].map((value) => ({
                                value,
                                label: TIER_LABELS[value](),
                                count: countBy(inStatus, matchTier, value),
                            }))}
                        />
                    </div>
                </div>
                <FilterChips
                    label={__("Jump to category", "essential-blocks")}
                    value={activeCategory}
                    onChange={goToCategory}
                    options={categoryOptions}
                />
            </div>

            <p className="eb-visually-hidden" role="status">
                {resultsText}
            </p>

            {groups.length === 0 ? (
                <EmptyState
                    icon={<SearchIcon />}
                    title={
                        deferredQuery.trim()
                            ? sprintf(
                                  /* translators: %s: search text. */
                                  __("No blocks match “%s”", "essential-blocks"),
                                  deferredQuery.trim()
                              )
                            : __("No blocks match these filters", "essential-blocks")
                    }
                    description={__("Try a different name or clear the filters.", "essential-blocks")}
                    action={
                        <Button variant="secondary" onClick={clearFilters}>
                            {__("Clear filters", "essential-blocks")}
                        </Button>
                    }
                />
            ) : (
                groups.map((group) => (
                    <section
                        key={group.cat}
                        className="eb-dash-section"
                        aria-labelledby={`eb-blocks-group-${group.cat}`}
                    >
                        <div className="eb-dash-section__header">
                            <h2
                                className="eb-dash-section__title"
                                id={`eb-blocks-group-${group.cat}`}
                                tabIndex={-1}
                            >
                                {categoryLabel(group.cat)}
                                <span className="eb-dash-section__count">{group.items.length}</span>
                            </h2>
                            {group.items.some((item) => !item.locked) && (
                                <Button variant="outline" size="sm" onClick={() => onGroupBulk(group)}>
                                    {group.items.some((item) => !item.locked && !(pending[item.key] ?? item.enabled))
                                        ? __("Enable All", "essential-blocks")
                                        : __("Turn All Off", "essential-blocks")}
                                </Button>
                            )}
                        </div>
                        <div className="eb-card-grid eb-card-grid--blocks">
                            {group.items.map((item) => (
                                <BlockCard
                                    key={item.key}
                                    blockKey={item.key}
                                    meta={item.meta}
                                    enabled={pending[item.key] ?? item.enabled}
                                    changed={item.key in pending}
                                    locked={item.locked}
                                    onToggle={onToggle}
                                    onUnlock={onUnlock}
                                />
                            ))}
                        </div>
                    </section>
                ))
            )}

            {pendingCount > 0 && (
                <div className="eb-save-bar" role="region" aria-label={__("Unsaved changes", "essential-blocks")}>
                    <span className="eb-save-bar__status" role="status">
                        {sprintf(
                            /* translators: %d: number of unsaved changes. */
                            _n("%d unsaved change", "%d unsaved changes", pendingCount, "essential-blocks"),
                            pendingCount
                        )}
                    </span>
                    <Button variant="ghost" onClick={() => setPending({})} disabled={saving}>
                        {__("Discard", "essential-blocks")}
                    </Button>
                    <Button onClick={saveChanges} loading={saving} disabled={saving}>
                        {__("Save settings", "essential-blocks")}
                    </Button>
                </div>
            )}

            {showUpgrade && <ProUpgradeModal onClose={() => setShowUpgrade(false)} />}
        </div>
    );
}
