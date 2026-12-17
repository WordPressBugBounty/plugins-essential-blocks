/**
 * One extension on the Extensions tab.
 */
/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
import { memo } from "@wordpress/element";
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
import ExtensionIcon from "../../icons/extensions";
import { getTabUrl, onTabLinkClick } from "../../routing";

const WarningIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    </svg>
);

/**
 * @param {Object}   props
 * @param {Object}   props.extension Registry entry.
 * @param {boolean}  props.locked    Pro entry while Pro is inactive.
 * @param {boolean}  props.active    Current on/off state (toggle or status).
 * @param {boolean}  props.loading   Settings still loading.
 * @param {Function} props.onToggle  ( extension, enabled ) => void.
 * @return {JSX.Element} Extension card.
 */
function ExtensionCard({ extension, locked, active, loading, onToggle }) {
    const { key, title, description, icon, tier, toggle, status, link, doc, warning } = extension;
    const titleId = `eb-ext-${key}`;
    const descId = `eb-ext-desc-${key}`;
    const upgradeUrl = EssentialBlocksLocalize?.upgrade_pro_url;

    // Figma Extension Card: icon tile, name with doc/configure links, switch on
    // the right, crown corner badge for Pro. Description stays for screen
    // readers only; the switch itself shows on/off.
    let control = null;
    if (locked) {
        control = (
            <Button
                variant="secondary"
                size="sm"
                href={upgradeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={sprintf(
                    /* translators: %s: extension name. */
                    __("Upgrade to PRO to unlock %s (opens in a new tab)", "essential-blocks"),
                    title
                )}
            >
                {__("Upgrade", "essential-blocks")}
            </Button>
        );
    } else if (toggle) {
        control = (
            <Toggle
                checked={active}
                disabled={loading}
                onChange={(next) => onToggle(extension, next)}
                labelledBy={titleId}
                describedBy={descId}
            />
        );
    } else if (!status) {
        // Built-in: round check mark with a tooltip instead of a switch.
        const alwaysText = __("Built in · always enabled", "essential-blocks");
        control = (
            <Tooltip text={alwaysText}>
                <span className="eb-ext-card__always" role="img" aria-label={alwaysText} tabIndex={0}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                        <path d="M20 6 9 17l-5-5" />
                    </svg>
                </span>
            </Tooltip>
        );
    } else {
        control = (
            <Badge tone={active ? "active" : "neutral"}>
                {active ? __("Active", "essential-blocks") : __("Inactive", "essential-blocks")}
            </Badge>
        );
    }

    const hasLinks = doc || link?.tab;

    return (
        <div
            className={classnames("eb-card", "eb-ext-card", {
                "is-locked": locked,
                "is-active": active && !locked,
            })}
        >
            {tier === "pro" && (
                <CornerBadges>
                    <CornerBadge />
                </CornerBadges>
            )}

            <span className="eb-ext-card__icon">
                <ExtensionIcon name={icon} />
            </span>

            <div className="eb-ext-card__main">
                <h3 className="eb-ext-card__title" id={titleId}>
                    {title}
                </h3>
                <p className="eb-ext-card__description eb-visually-hidden" id={descId}>
                    {description}
                </p>
                {hasLinks && (
                    <div className="eb-ext-card__links">
                        {doc && (
                            <a
                                className="eb-ext-card__link eb-ext-card__link--doc"
                                href={doc}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={sprintf(
                                    /* translators: %s: extension name. */
                                    __("%s documentation (opens in a new tab)", "essential-blocks"),
                                    title
                                )}
                            />
                        )}
                        {link?.tab && (
                            <a
                                className="eb-ext-card__link eb-ext-card__link--settings"
                                href={getTabUrl(link.tab)}
                                onClick={onTabLinkClick(link.tab)}
                                aria-label={link.label}
                            />
                        )}
                    </div>
                )}
            </div>

            {control && <div className="eb-ext-card__action">{control}</div>}

            {warning && toggle && !locked && (
                <p className="eb-ext-card__warning">
                    <WarningIcon />
                    <span>{warning}</span>
                </p>
            )}
        </div>
    );
}

export default memo(ExtensionCard);
