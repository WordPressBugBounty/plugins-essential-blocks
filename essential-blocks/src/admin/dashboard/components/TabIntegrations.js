/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import { useEffect } from "@wordpress/element";

/**
 * Internal dependencies
 */
import PageHeader from "./ui/PageHeader";
import ConnectedServices from "./integrations/ConnectedServices";
import { getRouteParams } from "../routing";

export default function TabIntegrations() {
    // Deep link: &section=connected scrolls to and focuses it.
    useEffect(() => {
        if (getRouteParams().section === "connected") {
            window.requestAnimationFrame(() => {
                document.getElementById("connected")?.scrollIntoView({ block: "start" });
                document.getElementById("connected-title")?.focus({ preventScroll: true });
            });
        }
    }, []);

    return (
        <>
            <PageHeader
                title={__("Integrations", "essential-blocks")}
                description={__(
                    "Add the API keys and accounts that blocks like Google Maps, Instagram Feed and Form use.",
                    "essential-blocks"
                )}
            />
            <section
                id="connected"
                className="eb-integrations-connected"
                aria-labelledby="connected-title"
            >
                <h2 id="connected-title" className="eb-visually-hidden" tabIndex={-1}>
                    {__("Connected services", "essential-blocks")}
                </h2>
                <ConnectedServices />
            </section>
        </>
    );
}
