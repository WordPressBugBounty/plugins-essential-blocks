/**
 * WordPress dependencies
 */
import { useEffect, useMemo, useRef } from "@wordpress/element";
import { __, sprintf } from "@wordpress/i18n";

import { applyFilters } from "@wordpress/hooks";

/**
 * External dependencies
 */
import ReactPlayer from "react-player";

/**
 * Internal dependencies
 */
import Badge from "./ui/Badge";
import playIcon from "../icons/play-icon.svg";

import eblogo from "../../../assets/images/eb-logo.svg";


import Button from "./ui/Button";
import PageHeader from "./ui/PageHeader";
import { useBlocks, getBlockItems } from "./blocks/BlocksContext";
import { useEbSettings, usePeekOption } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import { getExtensions, isExtensionActive } from "../data/extensions";
import { focusTarget, getTabUrl, onTabLinkClick } from "../routing";

// Figma Resources icons (24px grid, 1.5 stroke), coloured per card in CSS.
const RESOURCE_ICONS = {
    review: [
        "M12.0008 17.75L5.82881 20.995L7.00781 14.122L2.00781 9.25495L8.90781 8.25495L11.9938 2.00195L15.0798 8.25495L21.9798 9.25495L16.9798 14.122L18.1588 20.995L12.0008 17.75Z",
    ],
    support: [
        "M3 11H6C6.53043 11 7.03914 11.2107 7.41421 11.5858C7.78929 11.9609 8 12.4696 8 13V16C8 16.5304 7.78929 17.0391 7.41421 17.4142C7.03914 17.7893 6.53043 18 6 18H5C4.46957 18 3.96086 17.7893 3.58579 17.4142C3.21071 17.0391 3 16.5304 3 16V11ZM3 11C3 9.8181 3.23279 8.64778 3.68508 7.55585C4.13738 6.46392 4.80031 5.47177 5.63604 4.63604C6.47177 3.80031 7.46392 3.13738 8.55585 2.68508C9.64778 2.23279 10.8181 2 12 2C13.1819 2 14.3522 2.23279 15.4442 2.68508C16.5361 3.13738 17.5282 3.80031 18.364 4.63604C19.1997 5.47177 19.8626 6.46392 20.3149 7.55585C20.7672 8.64778 21 9.8181 21 11M21 11V16C21 16.5304 20.7893 17.0391 20.4142 17.4142C20.0391 17.7893 19.5304 18 19 18H18C17.4696 18 16.9609 17.7893 16.5858 17.4142C16.2107 17.0391 16 16.5304 16 16V13C16 12.4696 16.2107 11.9609 16.5858 11.5858C16.9609 11.2107 17.4696 11 18 11H21Z",
        "M21 16V18C21 19.0609 20.5786 20.0783 19.8284 20.8284C19.0783 21.5786 18.0609 22 17 22H12",
    ],
    docs: [
        "M7 5.667C7 4.95967 7.28099 4.28131 7.78115 3.78115C8.28131 3.28099 8.95967 3 9.667 3H18.333C18.6832 3 19.03 3.06898 19.3536 3.20301C19.6772 3.33704 19.9712 3.53349 20.2189 3.78115C20.4665 4.0288 20.663 4.32281 20.797 4.64638C20.931 4.96996 21 5.31676 21 5.667V14.333C21 14.6832 20.931 15.03 20.797 15.3536C20.663 15.6772 20.4665 15.9712 20.2189 16.2189C19.9712 16.4665 19.6772 16.663 19.3536 16.797C19.03 16.931 18.6832 17 18.333 17H9.667C8.95967 17 8.28131 16.719 7.78115 16.2189C7.28099 15.7187 7 15.0403 7 14.333V5.667Z",
        "M4.012 7.25977C3.70534 7.43459 3.45027 7.68727 3.27258 7.99227C3.09488 8.29727 3.00085 8.64378 3 8.99677V18.9968C3 20.0968 3.9 20.9968 5 20.9968H15C15.75 20.9968 16.158 20.6118 16.5 19.9968",
        "M11 7H16",
        "M11 10H17",
        "M11 13H14",
    ],
    community: [
        "M10 13C10 13.5304 10.2107 14.0391 10.5858 14.4142C10.9609 14.7893 11.4696 15 12 15C12.5304 15 13.0391 14.7893 13.4142 14.4142C13.7893 14.0391 14 13.5304 14 13C14 12.4696 13.7893 11.9609 13.4142 11.5858C13.0391 11.2107 12.5304 11 12 11C11.4696 11 10.9609 11.2107 10.5858 11.5858C10.2107 11.9609 10 12.4696 10 13Z",
        "M8 21V20C8 19.4696 8.21071 18.9609 8.58579 18.5858C8.96086 18.2107 9.46957 18 10 18H14C14.5304 18 15.0391 18.2107 15.4142 18.5858C15.7893 18.9609 16 19.4696 16 20V21",
        "M15 5C15 5.53043 15.2107 6.03914 15.5858 6.41421C15.9609 6.78929 16.4696 7 17 7C17.5304 7 18.0391 6.78929 18.4142 6.41421C18.7893 6.03914 19 5.53043 19 5C19 4.46957 18.7893 3.96086 18.4142 3.58579C18.0391 3.21071 17.5304 3 17 3C16.4696 3 15.9609 3.21071 15.5858 3.58579C15.2107 3.96086 15 4.46957 15 5Z",
        "M17 10H19C19.5304 10 20.0391 10.2107 20.4142 10.5858C20.7893 10.9609 21 11.4696 21 12V13",
        "M5 5C5 5.53043 5.21071 6.03914 5.58579 6.41421C5.96086 6.78929 6.46957 7 7 7C7.53043 7 8.03914 6.78929 8.41421 6.41421C8.78929 6.03914 9 5.53043 9 5C9 4.46957 8.78929 3.96086 8.41421 3.58579C8.03914 3.21071 7.53043 3 7 3C6.46957 3 5.96086 3.21071 5.58579 3.58579C5.21071 3.96086 5 4.46957 5 5Z",
        "M3 13V12C3 11.4696 3.21071 10.9609 3.58579 10.5858C3.96086 10.2107 4.46957 10 5 10H7",
    ],
};

// Support goes to the wordpress.org forum on Free, WPDeveloper on Pro.
const RESOURCES = () => [
    {
        key: "review",
        title: __("Loving Essential Blocks?", "essential-blocks"),
        text: __("Your feedback shapes what we build next. Tell us how we're doing.", "essential-blocks"),
        link: "https://wordpress.org/support/plugin/essential-blocks/reviews/#new-post",
        label: __("Write a Review", "essential-blocks"),
    },
    {
        key: "support",
        title: __("Stuck Somewhere?", "essential-blocks"),
        text: __("Our support team is here to help you get back to building, fast.", "essential-blocks"),
        link:
            EssentialBlocksLocalize?.is_pro_active === "true"
                ? "https://wpdeveloper.com/support/"
                : "https://wordpress.org/support/plugin/essential-blocks/",
        label: __("Contact Us", "essential-blocks"),
    },
    {
        key: "docs",
        title: __("View Knowledge Base", "essential-blocks"),
        text: __("Step-by-step guides for every block, so you can build with confidence.", "essential-blocks"),
        link: "https://essential-blocks.com/docs/",
        label: __("Read Documentation", "essential-blocks"),
    },
    {
        key: "community",
        title: __("Join the Community", "essential-blocks"),
        text: __("Connect with fellow creators, share ideas and get inspired.", "essential-blocks"),
        link: "https://www.facebook.com/groups/432798227512253",
        label: __("Get Connected", "essential-blocks"),
    },
];

/**
 * At-a-glance status: blocks and extensions in use, plan.
 * Uses only data already on the page (blocks context, cached eb_settings).
 *
 * @param {Object}   props
 * @param {Function} props.onShowChangelog Opens the changelog and focuses it.
 * @return {JSX.Element} Status card.
 */
// Stat card icons (Figma Stats 8321:65732), drawn at 32px with ~2px strokes:
// - blocks: lucide grid-2x2-check (matches the Figma screenshot),
// - extensions: the Figma sidebar puzzle asset (16px grid, same shape),
// - plan: tabler settings-code (gear with code brackets at the bottom right).
const STAT_ICONS = {
    blocks: {
        viewBox: "0 0 24 24",
        strokeWidth: 1.5,
        paths: [
            "M12 3v17a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1H3",
            "m16 19 2 2 4-4",
        ],
    },
    extensions: {
        viewBox: "0 0 16 16",
        strokeWidth: 1,
        paths: [
            "M2.66667 4.66667H4.66667C4.84348 4.66667 5.01305 4.59643 5.13807 4.4714C5.2631 4.34638 5.33333 4.17681 5.33333 4V3.33333C5.33333 2.97971 5.47381 2.64057 5.72386 2.39052C5.97391 2.14048 6.31304 2 6.66667 2C7.02029 2 7.35943 2.14048 7.60948 2.39052C7.85952 2.64057 8 2.97971 8 3.33333V4C8 4.17681 8.07024 4.34638 8.19526 4.4714C8.32029 4.59643 8.48986 4.66667 8.66667 4.66667H10.6667C10.8435 4.66667 11.013 4.7369 11.1381 4.86193C11.2631 4.98695 11.3333 5.15652 11.3333 5.33333V7.33333C11.3333 7.51014 11.4036 7.67971 11.5286 7.80474C11.6536 7.92976 11.8232 8 12 8H12.6667C13.0203 8 13.3594 8.14048 13.6095 8.39052C13.8595 8.64057 14 8.97971 14 9.33333C14 9.68696 13.8595 10.0261 13.6095 10.2761C13.3594 10.5262 13.0203 10.6667 12.6667 10.6667H12C11.8232 10.6667 11.6536 10.7369 11.5286 10.8619C11.4036 10.987 11.3333 11.1565 11.3333 11.3333V13.3333C11.3333 13.5101 11.2631 13.6797 11.1381 13.8047C11.013 13.9298 10.8435 14 10.6667 14H8.66667C8.48986 14 8.32029 13.9298 8.19526 13.8047C8.07024 13.6797 8 13.5101 8 13.3333V12.6667C8 12.313 7.85952 11.9739 7.60948 11.7239C7.35943 11.4738 7.02029 11.3333 6.66667 11.3333C6.31304 11.3333 5.97391 11.4738 5.72386 11.7239C5.47381 11.9739 5.33333 12.313 5.33333 12.6667V13.3333C5.33333 13.5101 5.2631 13.6797 5.13807 13.8047C5.01305 13.9298 4.84348 14 4.66667 14H2.66667C2.48986 14 2.32029 13.9298 2.19526 13.8047C2.07024 13.6797 2 13.5101 2 13.3333V11.3333C2 11.1565 2.07024 10.987 2.19526 10.8619C2.32029 10.7369 2.48986 10.6667 2.66667 10.6667H3.33333C3.68696 10.6667 4.02609 10.5262 4.27614 10.2761C4.52619 10.0261 4.66667 9.68696 4.66667 9.33333C4.66667 8.97971 4.52619 8.64057 4.27614 8.39052C4.02609 8.14048 3.68696 8 3.33333 8H2.66667C2.48986 8 2.32029 7.92976 2.19526 7.80474C2.07024 7.67971 2 7.51014 2 7.33333V5.33333C2 5.15652 2.07024 4.98695 2.19526 4.86193C2.32029 4.7369 2.48986 4.66667 2.66667 4.66667Z",
        ],
    },
    plan: {
        viewBox: "0 0 24 24",
        strokeWidth: 1.5,
        paths: [
            "M11.482 20.924a1.666 1.666 0 0 1 -1.157 -1.241a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.08 .262 1.5 1.296 1.27 2.161",
            "M20 21l2 -2l-2 -2",
            "M17 17l-2 2l2 2",
            "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0",
        ],
    },
};

// Free teaser highlights (Figma 8321:66567): thin grey line icons drawn to
// match the Figma category icons (not exported; ui/ux.md OQ-23).
const PRO_TEASER_ITEMS = [
    {
        key: "woo",
        label: () => __("Woo Product Carousel", "essential-blocks"),
        paths: ["M5 10h14l-1.5 9a1 1 0 0 1-1 .8h-9a1 1 0 0 1-1-.8z", "M3 10h18", "M8 10l2.5-5", "M16 10l-2.5-5", "M9.5 14v2.5", "M14.5 14v2.5"],
    },
    {
        key: "timeline",
        label: () => __("Timeline Slider", "essential-blocks"),
        paths: ["M4 4h4v4H4z", "M10 4h4v4h-4z", "M16 4h4v4h-4z", "M4 13h16", "M4 17h16", "M4 21h10"],
    },
    {
        key: "search",
        label: () => __("Advanced Search", "essential-blocks"),
        paths: ["M8.5 13.5m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0", "M12.2 17.2 15 20", "M16 6h5", "M17 10h4", "M17 14h4"],
    },
    {
        key: "more",
        label: () => __("Premium Layouts and more…", "essential-blocks"),
        paths: ["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M3 9h18", "M9 21V9", "M9 15h12"],
    },
    {
        key: "support",
        label: () => __("Pro Support", "essential-blocks"),
        // lucide headset.
        paths: ["M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z", "M21 16v2a4 4 0 0 1-4 4h-5"],
    },
];

// Welcome checklist: what Free offers (ending with the Pro pitch), or what
// Pro adds once it's active.
const WELCOME_POINTS_FREE = () => [
    __("Design complete pages with free, ready-to-use blocks", "essential-blocks"),
    __("Write content and generate images with AI", "essential-blocks"),
    __("Build sliders, pricing tables and more in the editor", "essential-blocks"),
    __("Keep your site fast by turning on only the blocks you use", "essential-blocks"),
    __("Unlock dynamic content, protection and effects with PRO", "essential-blocks"),
];

const WELCOME_POINTS_PRO = () => [
    __("Build with every premium block and extension", "essential-blocks"),
    __("Show dynamic content with Dynamic Tags and ACF support", "essential-blocks"),
    __("Bring designs to life with interactive effects", "essential-blocks"),
    __("Show content to the right visitors only", "essential-blocks"),
    __("Get priority support whenever you need help", "essential-blocks"),
];

const StatIcon = ({ paths, viewBox = "0 0 24 24", strokeWidth = 1.5 }) => (
    <svg
        width="32"
        height="32"
        viewBox={viewBox}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
    >
        {paths.map((d) => (
            <path key={d} d={d} />
        ))}
    </svg>
);

function StatusSummary({ onShowChangelog }) {
    const { blocks, isProActive } = useBlocks();
    const { settings, loading } = useEbSettings();
    const aiSettings = usePeekOption("eb_write_with_ai");
    const extensions = useMemo(getExtensions, []);

    // Same "enabled/all" as the sidebar Blocks badge (navigation/useNavBadges.js):
    // the total includes Pro blocks, which count as not enabled without Pro.
    const blockItems = getBlockItems(blocks, EssentialBlocksLocalize?.all_blocks_default || {}, isProActive);
    const enabledBlocks = blockItems.filter((item) => !item.locked && item.enabled).length;

    // Same rule for extensions: the total includes Pro extensions, which
    // count as inactive without Pro.
    const activeExtensions = extensions.filter(
        (ext) => !(ext.tier === "pro" && !isProActive) && isExtensionActive(ext, settings, aiSettings)
    ).length;

    const proVersion = window.EssentialBlocksProLocalize?.eb_pro_version;
    const freeVersion = EssentialBlocksLocalize?.eb_version;
    const updates = EssentialBlocksLocalize?.pluginUpdates || {};

    // "Latest" badge, or "Update to x ↗" when WordPress reports a newer
    // version (links to Plugins › Update available for users who can update).
    const versionStatus = (newVersion, name) => {
        if (!newVersion) {
            return <Badge tone="active">{__("Latest", "essential-blocks")}</Badge>;
        }
        const text = sprintf(
            /* translators: %s: new version number. */
            __("Update to %s", "essential-blocks"),
            newVersion
        );
        if (!updates.url) {
            return <span className="eb-version-row__update">{text}</span>;
        }
        return (
            <a
                className="eb-version-row__update"
                href={updates.url}
                aria-label={sprintf(
                    /* translators: 1: plugin name, 2: new version number. */
                    __("Update %1$s to %2$s", "essential-blocks"),
                    name,
                    newVersion
                )}
            >
                {text}
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                    <path d="M7 17 17 7M7 7h10v10" />
                </svg>
            </a>
        );
    };

    // Free only: "Free version" + big number. With Pro: one row per plugin.
    const versionContent = isProActive ? (
        <span className="eb-stat-card__text eb-version-rows">
            <span className="eb-visually-hidden">{__("Installed versions", "essential-blocks")}</span>
            {[
                { key: "free", label: __("Free", "essential-blocks"), name: "Essential Blocks", version: freeVersion, update: updates.free },
                { key: "pro", label: __("Pro", "essential-blocks"), name: "Essential Blocks Pro", version: proVersion, update: updates.pro },
            ]
                .filter((row) => row.version)
                .map((row) => (
                    <span key={row.key} className="eb-version-row">
                        <span className="eb-version-row__label">{row.label}</span>
                        <span className="eb-version-row__value">
                            {sprintf(
                                /* translators: %s: version number. */
                                __("v%s", "essential-blocks"),
                                row.version
                            )}
                        </span>
                        {versionStatus(row.update, row.name)}
                    </span>
                ))}
        </span>
    ) : (
        <span className="eb-stat-card__text">
            <span className="eb-stat-card__label">{__("Free version", "essential-blocks")}</span>
            <span className="eb-stat-card__value eb-version-single">
                {freeVersion}
                {versionStatus(updates.free, "Essential Blocks")}
            </span>
        </span>
    );

    const items = [
        {
            key: "blocks",
            label: __("Blocks enabled", "essential-blocks"),
            value: `${enabledBlocks}/${blockItems.length}`,
            action: __("Manage blocks", "essential-blocks"),
            tab: "blocks",
        },
        {
            key: "extensions",
            label: __("Extensions enabled", "essential-blocks"),
            value: loading ? "–" : `${activeExtensions}/${extensions.length}`,
            action: __("Manage extensions", "essential-blocks"),
            tab: "extensions",
        },
        {
            key: "plan",
            // Same anatomy as the other cards: "free / pro" like "73/73".
            content: versionContent,
            ...(isProActive
                ? {
                      action: __("View changelog", "essential-blocks"),
                      anchor: "eb-changelog",
                  }
                : {
                      action: __("Upgrade to PRO", "essential-blocks"),
                      href: EssentialBlocksLocalize?.upgrade_pro_url,
                  }),
        },
    ];

    // Figma Stat Card avatars (8321:65734 / 65742 / 65750), see STAT_ICONS.
    const icons = {
        blocks: <StatIcon {...STAT_ICONS.blocks} />,
        extensions: <StatIcon {...STAT_ICONS.extensions} />,
        plan: <StatIcon {...STAT_ICONS.plan} />,
    };

    // Figma Stats row (8321:65732): avatar + subtitle (label) + title (value).
    // Each card's action stays a real link, stretched over the whole card;
    // its text is kept for screen readers.
    return (
        <section className="eb-home-stats" aria-labelledby="eb-status-title">
            <h2 className="eb-visually-hidden" id="eb-status-title">
                {__("At a glance", "essential-blocks")}
            </h2>
            <div className="eb-home-stats__grid">
                {items.map((item) => (
                    <div key={item.key} className="eb-home-card eb-stat-card">
                        <span className="eb-stat-card__avatar" aria-hidden="true">
                            {icons[item.key]}
                        </span>
                        {item.content || (
                            <span className="eb-stat-card__text">
                                <span className="eb-stat-card__label">{item.label}</span>
                                <span className="eb-stat-card__value">{item.value}</span>
                            </span>
                        )}
                        {item.tab && (
                            <a
                                className="eb-stat-card__link"
                                href={getTabUrl(item.tab)}
                                onClick={onTabLinkClick(item.tab)}
                            >
                                <span className="eb-visually-hidden">{item.action}</span>
                            </a>
                        )}
                        {item.anchor && (
                            <a
                                className="eb-stat-card__link"
                                href={`#${item.anchor}`}
                                onClick={(event) => {
                                    event.preventDefault();
                                    onShowChangelog?.();
                                }}
                            >
                                <span className="eb-visually-hidden">{item.action}</span>
                            </a>
                        )}
                        {item.href && (
                            <a
                                className="eb-stat-card__link"
                                href={item.href}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <span className="eb-visually-hidden">
                                    {item.action}{" "}
                                    {__("(opens in a new tab)", "essential-blocks")}
                                </span>
                            </a>
                        )}
                    </div>
                ))}
            </div>
        </section>
    );
}

export default function TabGeneral() {
    const { show: showToast } = useToast();
    // Play button with two pulsing rings around it (scss: .eb-play-button).
    const videoPlayIcon = (
        <span className="eb-play-button">
            <img src={playIcon} alt="" />
        </span>
    );

    // Figma What's new: the "Improved:" / "Fixed:" prefix of each line is
    // bold. The <li> markup is written by the release script (and by Pro via
    // eb_admin_general_changelog), so the prefix is wrapped after render.
    const changelogRef = useRef(null);
    useEffect(() => {
        const root = changelogRef.current;
        if (!root) {
            return undefined;
        }
        const wrapPrefixes = () => {
            root.querySelectorAll(".changelog-content li:not([data-eb-prefix])").forEach((li) => {
                li.setAttribute("data-eb-prefix", "");
                const node = li.firstChild;
                const match = node?.nodeType === 3 && node.nodeValue.match(/^(\s*[^:|]{1,30}:)(\s)/);
                if (!match) {
                    return;
                }
                const strong = document.createElement("strong");
                strong.className = "changelog-prefix";
                strong.textContent = match[1].trim();
                node.nodeValue = node.nodeValue.slice(match[1].length);
                li.insertBefore(strong, node);
            });
        };
        wrapPrefixes();
        const observer = new window.MutationObserver(wrapPrefixes);
        observer.observe(root, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);

    // react-player's preview is a focusable div without a role or name:
    // expose it as a named button for keyboard and screen-reader users.
    const videoRef = useRef(null);
    useEffect(() => {
        const root = videoRef.current;
        if (!root) {
            return undefined;
        }
        // The preview is rendered lazily: label it once it appears.
        const label = () => {
            const preview = root.querySelector(".react-player__preview");
            if (preview && !preview.hasAttribute("aria-label")) {
                preview.setAttribute("role", "button");
                preview.setAttribute(
                    "aria-label",
                    __("Play video: Welcome to Essential Blocks", "essential-blocks")
                );
            }
        };
        label();
        const observer = new window.MutationObserver(label);
        observer.observe(root, { childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);

    return (
        // Figma Pro / Free Dashboard (8321:65169 / 8321:65912): header, then
        // Welcome, Stats, Bento (What's new + license or Pro teaser) and
        // Resources, 16px apart (scss/_general.scss).
        <div className="eb-home-page">
            <PageHeader title={__("Dashboard", "essential-blocks")} />
            <div className="eb-home">
                {/* Figma Welcome (8321:65186). */}
                <section className="eb-home-card eb-home-welcome" aria-labelledby="eb-welcome-title">
                    <div className="eb-home-welcome__body">
                        <div className="eb-home-welcome__header">
                            <h2 className="eb-home-welcome__title" id="eb-welcome-title">
                                {__("Welcome to Essential Blocks", "essential-blocks")}
                            </h2>
                            {/* Figma Card Header checklist (8321:65190). */}
                            <ul className="eb-home-welcome__list">
                                {(EssentialBlocksLocalize?.is_pro_active === "true"
                                    ? WELCOME_POINTS_PRO
                                    : WELCOME_POINTS_FREE
                                )().map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>
                        </div>
                        <div className="eb-home-welcome__actions">
                            <Button
                                href={getTabUrl("blocks")}
                                onClick={onTabLinkClick("blocks")}
                            >
                                {__("Manage blocks", "essential-blocks")}
                            </Button>
                            <Button
                                variant="secondary"
                                href={getTabUrl("extensions")}
                                onClick={onTabLinkClick("extensions")}
                            >
                                {__("Explore extensions", "essential-blocks")}
                            </Button>
                        </div>
                    </div>
                    <div className="eb-admin-video-block eb-home-welcome__video" ref={videoRef}>
                        <ReactPlayer
                            url="https://www.youtube.com/watch?v=4xGN84xXuZ4"
                            loop={true}
                            muted={true}
                            // No autoplay: the light preview starts it on click.
                            playing={true}
                            controls={true}
                            light={`${EssentialBlocksLocalize.image_url}/admin/intro-video-thumb.jpg`}
                            playIcon={videoPlayIcon}
                            className="eb-react-player"
                            width="100%"
                            height="100%"
                        />
                    </div>
                </section>

                {/* Figma Stats (8321:65732). */}
                <StatusSummary onShowChangelog={() => focusTarget("eb-changelog")} />

                {/* Figma Bento B (8321:65760): What's new on the left; the
                    license card (Pro) or the Pro teaser (Free) on the right. */}
                <div className="eb-home-bento">
                    <div className="eb-home-card changelog-block" id="eb-changelog" ref={changelogRef}>
                        {/* Figma What's new (8321:66504): heading, free + Pro
                            version groups (first 3 lines each, scss), full changelog link. */}
                        <h2 className="changelog-heading">
                            {__("What’s new in Essential Blocks", "essential-blocks")}
                        </h2>

                        {/* The changelog markup below is rewritten by the release
                            script (scripts/config/release-config.yaml): keep the
                            changelog-title / changelog-content structure. */}
                        <div id="eb-changelog-details" className="changelog-details">
                            <div className="changelog-wrapper">
                                <div className="changelog-title">
                                    {__("Version: 6.6.1", "essential-blocks")}
                                    <span className="changelog-date">
                                        {__("22/12/2026", "essential-blocks")}
                                    </span>
                                </div>
                                <ul className="changelog-content">
                                    <li>
                                        {__(
                                            "Added: Advanced Heading | Title Layout option to stack titles per device",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Added: Countdown | On Expire actions",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Added: Advanced Video | Overlay Duration before autoplay",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Improved: Testimonial | Accessible rating, avatar size, name/company links & Review schema",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Improved: Security enhancements",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Fixed: Countdown | Due date, evergreen, recurring & hidden unit issues",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Fixed: Testimonial | Avatar position, rating reset & round avatar issues",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Fixed: Advanced Video | Image Overlay, play icon & autoplay issues",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Fixed: Flipbox | Long content not scrolling inside the card",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Fixed: Post Grid & Product Images | Column Gap can't be set to 0",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Fixed: Slider | Carousels & product zoom not working on jQuery 4",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Fixed: Woo Product Grid | Editor error when switching between Grid & List",
                                            "essential-blocks"
                                        )}

                                    </li>
                                    <li>
                                        {__(
                                            "Few minor bug fixes & improvements",
                                            "essential-blocks"
                                        )}

                                    </li>
                                </ul>
                            </div>
                            {applyFilters("eb_admin_general_changelog", "")}
                            <div className="eb_all_changelog_btn">
                                <a
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    href="https://essential-blocks.com/changelog"
                                    className="eb-btn eb-btn-border eb-btn-md"
                                >
                                    {__("View full changelog", "essential-blocks")}
                                </a>
                            </div>
                        </div>
                    </div>

                    <div className="eb-home-bento__aside">
                        <div className="eb-dash-license-slot">
                            {/* Pro license card; it reports results through the dashboard toasts. */}
                            {applyFilters("eb_manage_license", null, { showToast })}
                            {applyFilters("eb_bottom_manage_license", "", eblogo)}
                        </div>

                        {EssentialBlocksLocalize?.is_pro_active === "false" && (
                            // Figma Free Dashboard Pro teaser (8321:66550).
                            <div className="eb-home-card pro-teaser-block">
                                <div className="pro-teaser-icon" aria-hidden="true">
                                    {/* Figma fi_6941697 crown (icons/crown-pro.svg), white via mask. */}
                                    <span className="pro-teaser-crown" />
                                </div>
                                {/* Figma Free teaser (8321:66550): title, description, 5 Pro
                                    highlights with line icons, CTA. */}
                                <div className="pro-teaser-content">
                                    <h2 className="pro-teaser-title">
                                        {__("Get Exclusive Features", "essential-blocks")}
                                    </h2>
                                    <p className="pro-teaser-description">
                                        {__(
                                            "Unleash premium blocks and features from Essential Blocks to power up your website.",
                                            "essential-blocks"
                                        )}
                                    </p>
                                    <ul className="pro-teaser-list">
                                        {PRO_TEASER_ITEMS.map((item) => (
                                            <li key={item.key}>
                                                <span className="pro-teaser-list__icon" aria-hidden="true">
                                                    <svg
                                                        width="20"
                                                        height="20"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        focusable="false"
                                                    >
                                                        {item.paths.map((d) => (
                                                            <path key={d} d={d} />
                                                        ))}
                                                    </svg>
                                                </span>
                                                {item.label()}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="teaser-cta">
                                        <Button
                                            href={EssentialBlocksLocalize?.upgrade_pro_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            icon={<span className="pro-teaser-crown pro-teaser-crown--sm" aria-hidden="true" />}
                                        >
                                            {__("Upgrade to Pro", "essential-blocks")}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Figma Resources (8321:65838). */}
                <div className="eb-home-resources">
                    {RESOURCES().map((resource) => (
                        <div
                            key={resource.key}
                            className={`eb-home-card eb-resource-card eb-resource-card--${resource.key}`}
                        >
                            <span className="eb-resource-card__avatar" aria-hidden="true">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                                    {RESOURCE_ICONS[resource.key].map((d) => (
                                        <path key={d} d={d} />
                                    ))}
                                </svg>
                            </span>
                            <div className="eb-resource-card__body">
                                <h3 className="eb-resource-card__title">{resource.title}</h3>
                                <p className="eb-resource-card__text">{resource.text}</p>
                                <a
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    href={resource.link}
                                    className="eb-resource-card__link"
                                >
                                    {resource.label}
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                                        <path d="M7 7h10v10" />
                                        <path d="M7 17 17 7" />
                                    </svg>
                                    <span className="eb-visually-hidden">
                                        {__("(opens in a new tab)", "essential-blocks")}
                                    </span>
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
