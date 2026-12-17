/**
 * One block in the Blocks grid.
 */
/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
import { memo, useEffect, useState } from "@wordpress/element";
/**
 * External dependencies
 */
import classnames from "classnames";

/**
 * Internal dependencies
 */
import Badge from "../ui/Badge";
import Toggle from "../ui/Toggle";
import Tooltip from "../ui/Tooltip";
import Button from "../ui/Button";
import CornerBadge, { CornerBadges } from "../ui/CornerBadge";
import { IconDoc } from "../../icons/blocks/icon-doc";
import { IconDemo } from "../../icons/blocks/icon-demo";

const LockIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <rect x="4" y="11" width="16" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
);

const STATUS_LABELS = {
    popular: () => __("Popular", "essential-blocks"),
    new: () => __("New", "essential-blocks"),
    updated: () => __("Updated", "essential-blocks"),
};

/**
 * @param {Object}   props
 * @param {string}   props.blockKey
 * @param {Object}   props.meta     all_blocks_default entry (label, icon, demo, doc, status, is_pro).
 * @param {boolean}  props.enabled
 * @param {boolean}  props.locked   Pro block while Pro is inactive.
 * @param {boolean}  props.changed  Switch differs from the saved value (Save Bar).
 * @param {Function} props.onToggle ( key, enabled ) => void.
 * @param {Function} props.onUnlock Opens the upgrade dialog.
 * @return {JSX.Element} Block card.
 */
function BlockCard({ blockKey, meta, enabled, locked, changed, onToggle, onUnlock }) {
    const titleId = `eb-block-${blockKey}`;
    const label = meta?.label || blockKey;
    // Popular and New are Figma corner badges (with tooltips); Updated stays
    // inline until it has a design (ui/ux.md OQ-9).
    const cornerStatus = ["popular", "new"].includes(meta?.status) ? meta.status : null;
    const statusLabel = cornerStatus ? null : STATUS_LABELS[meta?.status]?.();

    // Icons load eagerly (small SVGs; lazy loading left blank squares in
    // full-page captures). A broken or missing icon shows the initial.
    const [iconFailed, setIconFailed] = useState(false);
    useEffect(() => setIconFailed(false), [meta?.icon]);
    const showIcon = !!meta?.icon && !iconFailed;

    // Figma Block Card = Extension Card layout: icon tile, name with
    // demo/doc links, switch on the right, crown corner badge for Pro.
    return (
        <div
            className={classnames("eb-card", "eb-block-card", {
                "is-enabled": enabled && !locked,
                "is-locked": locked,
                "is-changed": changed,
            })}
        >
            {(meta?.is_pro || cornerStatus) && (
                <CornerBadges>
                    {cornerStatus && <CornerBadge type={cornerStatus} />}
                    {meta?.is_pro && <CornerBadge />}
                </CornerBadges>
            )}

            <span className="eb-block-card__icon">
                {showIcon ? (
                    <>
                        {/* SVG drawn as a mask so the dashboard can tint it;
                            the hidden img only detects load failure. */}
                        <span
                            className="eb-block-card__glyph"
                            aria-hidden="true"
                            style={{ "--eb-block-icon-url": `url("${meta.icon}")` }}
                        />
                        <img
                            src={meta.icon}
                            alt=""
                            hidden
                            onError={() => setIconFailed(true)}
                        />
                    </>
                ) : (
                    <span className="eb-block-card__icon-fallback" aria-hidden="true">
                        {String(label).charAt(0).toUpperCase()}
                    </span>
                )}
            </span>

            <div className="eb-block-card__main">
                <h3 className="eb-block-card__title" id={titleId}>
                    {label}
                    {changed && (
                        <span className="eb-block-card__changed">
                            <span className="eb-visually-hidden">{__("(unsaved)", "essential-blocks")}</span>
                        </span>
                    )}
                </h3>
                {(meta?.demo || meta?.doc || statusLabel) && (
                    <div className="eb-block-card__links">
                        {meta?.demo && (
                            <Tooltip text={__("Live Demo", "essential-blocks")}>
                                <a
                                    className="eb-block-card__link"
                                    href={meta.demo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={sprintf(
                                        /* translators: %s: block name. */
                                        __("%s live demo (opens in a new tab)", "essential-blocks"),
                                        label
                                    )}
                                >
                                    <IconDemo />
                                </a>
                            </Tooltip>
                        )}
                        {meta?.doc && (
                            <Tooltip text={__("Documentation", "essential-blocks")}>
                                <a
                                    className="eb-block-card__link"
                                    href={meta.doc}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={sprintf(
                                        /* translators: %s: block name. */
                                        __("%s documentation (opens in a new tab)", "essential-blocks"),
                                        label
                                    )}
                                >
                                    <IconDoc />
                                </a>
                            </Tooltip>
                        )}
                        {/* New / Popular / Updated: Figma colours wait for ui/ux.md OQ-9. */}
                        {statusLabel && <Badge tone={meta.status}>{statusLabel}</Badge>}
                    </div>
                )}
            </div>

            <div className="eb-block-card__actions">
                {locked ? (
                    <Button
                        variant="secondary"
                        size="sm"
                        className="eb-block-card__unlock"
                        onClick={onUnlock}
                        aria-label={sprintf(
                            /* translators: %s: block name. */
                            __("Unlock %s with PRO", "essential-blocks"),
                            label
                        )}
                    >
                        <LockIcon />
                        {__("Unlock", "essential-blocks")}
                    </Button>
                ) : (
                    <Toggle
                        checked={enabled}
                        onChange={(next) => onToggle(blockKey, next)}
                        labelledBy={titleId}
                    />
                )}
            </div>
        </div>
    );
}

export default memo(BlockCard);
