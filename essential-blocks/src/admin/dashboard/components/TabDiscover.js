/**
 * Discover tab: other plugins from the WPDeveloper family (moved from the
 * Integrations tab's Recommended plugins section).
 */
/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";

/**
 * Internal dependencies
 */
import betterDocs from "../icons/intregrations/bd.svg";
import betterlinks from "../icons/intregrations/btl.svg";
import easyjobs from "../icons/intregrations/ej.svg";
import embedpress from "../icons/intregrations/ep.svg";
import notificationx from "../icons/intregrations/nx.svg";
import betterPayment from "../icons/intregrations/bp.svg";
import scheduledPress from "../icons/intregrations/wscp.svg";
import essentialAddons from "../icons/intregrations/ea.svg";
import thinkrank from "../icons/intregrations/thinkrank.svg";
import xspeed from "../../../assets/images/admin/logo-xspeed.svg";

import PageHeader from "./ui/PageHeader";
import Button from "./ui/Button";
import Badge from "./ui/Badge";
import { useToast } from "../context/ToastContext";
import usePluginInstaller from "../hooks/usePluginInstaller";
import { Section } from "./ui/Page";

const integrations = [
    {
        slug: "xspeed",
        basename: "xspeed/xspeed.php",
        logo: xspeed,
        title: "xSpeed Cache",
        desc: __(
            "Speed up your site with caching, optimization and built-in performance tools.",
            "essential-blocks"
        ),
    },
    {
        slug: "thinkrank",
        basename: "thinkrank/thinkrank.php",
        logo: thinkrank,
        title: "ThinkRank AI SEO",
        desc: __(
            "Improve SEO with metadata optimization, schema markup, sitemaps and AI tools.",
            "essential-blocks"
        ),
    },
    {
        slug: "betterdocs",
        basename: "betterdocs/betterdocs.php",
        logo: betterDocs,
        title: "BetterDocs",
        desc: __(
            "Create and organize a beautiful documentation and knowledge base for your site.",
            "essential-blocks"
        ),
    },
    {
        slug: "embedpress",
        basename: "embedpress/embedpress.php",
        logo: embedpress,
        title: "EmbedPress",
        desc: __(
            "Embed videos, posts, audio, maps and PDF, DOC or PPT files into WordPress.",
            "essential-blocks"
        ),
    },
    {
        slug: "betterlinks",
        basename: "betterlinks/betterlinks.php",
        logo: betterlinks,
        title: "BetterLinks",
        desc: __(
            "Create, shorten and manage links, track analytics and run marketing campaigns.",
            "essential-blocks"
        ),
    },
    {
        slug: "notificationx",
        basename: "notificationx/notificationx.php",
        logo: notificationx,
        title: "NotificationX",
        desc: __(
            "Boost conversions with FOMO social proof, sales popups and notification bars.",
            "essential-blocks"
        ),
    },
    {
        slug: "easyjobs",
        basename: "easyjobs/easyjobs.php",
        logo: easyjobs,
        title: "easy.jobs",
        desc: __(
            "Attract, manage and hire talent faster with job listings and career pages.",
            "essential-blocks"
        ),
    },
    {
        slug: "wp-scheduled-posts",
        basename: "wp-scheduled-posts/wp-scheduled-posts.php",
        logo: scheduledPress,
        title: "SchedulePress",
        desc: __(
            "Schedule, organize and auto-share blog posts from a content calendar.",
            "essential-blocks"
        ),
    },
    {
        slug: "essential-addons-for-elementor-lite",
        basename:
            "essential-addons-for-elementor-lite/essential_adons_elementor.php",
        logo: essentialAddons,
        title: "Essential Addons for Elementor",
        desc: __(
            "100+ customizable Elementor widgets and extensions to enhance your designs.",
            "essential-blocks"
        ),
    },
    {
        slug: "better-payment",
        basename: "better-payment/better-payment.php",
        logo: betterPayment,
        title: "Better Payment",
        desc: __(
            "Accept PayPal and Stripe payments in Elementor forms, with built-in analytics.",
            "essential-blocks"
        ),
    },
];

// Module scope, so the array is stable across renders.
const BASENAMES = integrations.map((item) => item.basename);

const learnMoreUrl = (slug) => `https://wordpress.org/plugins/${slug}/`;

const ArrowIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M7 17 17 7M7 7h10v10" />
    </svg>
);

const CheckCircleIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="10" />
        <path d="m9 12 2 2 4-4" />
    </svg>
);

export default function TabDiscover() {
    const { show } = useToast();
    const { entries, install, isBusy } = usePluginInstaller(BASENAMES);

    const installIntegration = (item) => {
        const { status } = entries[item.basename];
        if (status === "active" || isBusy(item.basename)) {
            return;
        }

        // The shared store reports ok only when the installer really
        // succeeded (a wrapped {success:true,data:{success:false}} is a failure).
        install(item.slug, item.basename).then((result) => {
            if (result.ok) {
                show({
                    message: sprintf(
                        /* translators: %s: plugin name. */
                        __("%s is installed and activated.", "essential-blocks"),
                        item.title
                    ),
                });
            } else {
                show({
                    type: "error",
                    message: sprintf(
                        /* translators: %s: plugin name. */
                        __("Couldn't activate %s. Please try again.", "essential-blocks"),
                        item.title
                    ),
                });
            }
        });
    };

    const buttonProps = (state) => {
        switch (state) {
            case "active":
                return { label: __("Activated", "essential-blocks"), variant: "secondary", disabled: true };
            case "inactive":
                return { label: __("Activate", "essential-blocks"), variant: "outline" };
            case "installing":
                return { label: __("Installing…", "essential-blocks"), variant: "primary", loading: true };
            case "activating":
                return { label: __("Activating…", "essential-blocks"), variant: "primary", loading: true };
            default:
                return { label: __("Install", "essential-blocks"), variant: "primary" };
        }
    };

    return (
        <>
            <PageHeader
                title={__("Discover", "essential-blocks")}
                description={__(
                    "Plugins from the WPDeveloper family to power up your website.",
                    "essential-blocks"
                )}
            />
            <Section
                id="plugins"
                className="eb-integrations-section eb-discover"
                title={
                    <>
                        {__("Plugins", "essential-blocks")}
                        <span className="eb-discover__count">{integrations.length}</span>
                    </>
                }
            >
                <div className="eb-card-grid eb-integrations">
                    {integrations.map((item) => {
                        const state = entries[item.basename].status;
                        const { label, variant, loading } = buttonProps(state);
                        const titleId = `eb-plugin-${item.slug}`;
                        return (
                            <div
                                key={item.basename}
                                className="eb-card eb-service-card eb-plugin-card"
                                role="group"
                                aria-labelledby={titleId}
                            >
                                <div className="eb-service-card__head">
                                    <span className="eb-service-card__icon">
                                        <img src={item.logo} alt="" width="20" height="20" />
                                    </span>
                                    <h3 className="eb-service-card__title" id={titleId}>
                                        {item.title}
                                    </h3>
                                </div>
                                <p className="eb-service-card__text">{item.desc}</p>
                                <div className="eb-service-card__footer">
                                    <a
                                        className="eb-service-card__link"
                                        href={learnMoreUrl(item.slug)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={sprintf(
                                            /* translators: %s: plugin name. */
                                            __("Learn more about %s (opens in a new tab)", "essential-blocks"),
                                            item.title
                                        )}
                                    >
                                        {__("Learn more", "essential-blocks")}
                                        <ArrowIcon />
                                    </a>
                                    {state === "active" ? (
                                        <Badge tone="active" icon={<CheckCircleIcon />}>
                                            {__("Active", "essential-blocks")}
                                        </Badge>
                                    ) : (
                                        <Button
                                            variant={variant}
                                            size="sm"
                                            loading={loading}
                                            onClick={() => installIntegration(item)}
                                            aria-label={`${label} ${item.title}`}
                                        >
                                            {label}
                                        </Button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </Section>
        </>
    );
}
