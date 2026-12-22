import { useCallback, useEffect, useState } from "@wordpress/element";
import { __ } from "@wordpress/i18n";

import { ReactComponent as ArrowRight } from "../icons/arrow-right.svg";
import { ReactComponent as InfoIcon } from "../icons/info.svg";
import { ReactComponent as CloseIcon } from "../icons/close.svg";
import useEscape from "../useEscape";

/**
 * GetStartedContent Components
 * @returns
 */
export default function GetStartedContent({ handleTabChange, setTracking, ebUserType }) {
    const [collectModal, setCollectModal] = useState(false);
    // Usage tracking is opt-in only (WP.org Guideline 7): unchecked by default,
    // and continuing the wizard never implies consent.
    const [shareUsageData, setShareUsageData] = useState(false);

    const nextTab = ebUserType === "new" ? 'configuration' : 'blocks';

    const handleCollectModal = () => {
        setCollectModal(true);
    };
    const closeCollectModal = useCallback(() => setCollectModal(false), []);
    useEscape(collectModal, closeCollectModal);

    const handleTracking = (value) => {
        setTracking(value);
        handleTabChange(nextTab);
    };

    const acceptTracking = () => {
        let trackingData = new FormData();
        trackingData.append("action", "eb_quick_setup_save_tracking");
        trackingData.append("admin_nonce", EssentialBlocksLocalize.admin_nonce);
        trackingData.append("is_tracking", true);

        fetch(EssentialBlocksLocalize.ajax_url, {
            method: "POST",
            body: trackingData,
        }) // wrapped
            .then((res) => res.text())
            .then((data) => {
                const res = JSON.parse(data);
                if (res.success) {
                    setTracking(true);
                    handleTabChange(nextTab);
                } else {
                    setTracking(false);
                    handleTabChange(nextTab);
                }
            })
            .catch((err) => console.log(err));
    };

    return (
        <>
            <div className="eb-setup-getstarted">
                <div className="eb-quick-setup-content">
                    <div className="get-started-intro-content eb-flex-column-center">
                        <a
                            href="https://youtu.be/4xGN84xXuZ4"
                            target="_blank"
                        >
                            <img
                                src={`${EssentialBlocksLocalize.image_url}/admin/get-started-video.png`}
                                alt={__("Youtube Promo", "essential-blocks")}
                            />
                        </a>
                        <h3>
                            {__("Let’s Get Started With Essential Blocks", "essential-blocks")}
                        </h3>
                        <p>{__("Thank you for choosing Essential Blocks for Gutenberg. Simply follow easy setup wizard steps to instantly elevate Gutenberg web-building experience!", "essential-blocks")}</p>
                    </div>
                    <div className="step-wrapper eb-flex-column-center">
                        <button
                            className="eb-setup-btn eb-setup-btn-next eael-user-email-address eb-flex-row-center"
                            type="button"
                            onClick={() => (shareUsageData ? acceptTracking() : handleTracking(false))}
                        >
                            {__(
                                "Proceed To Next Step",
                                "essential-blocks"
                            )}
                            <ArrowRight />
                        </button>
                        <button
                            className="skip-setup-btn"
                            type="button"
                            onClick={() => handleTracking(false)}
                        >
                            {__("Skip It", "essential-blocks")}
                        </button>
                    </div>

                    <p className="get-started-footer eb-flex-row-center">
                        <InfoIcon />

                        <label className="get-started-consent" htmlFor="eb-quick-setup-share-usage">
                            <input
                                id="eb-quick-setup-share-usage"
                                type="checkbox"
                                checked={shareUsageData}
                                onChange={(event) => setShareUsageData(event.target.checked)}
                            />
                            {__(
                                "Share usage data and my email address with Essential Blocks (optional).",
                                "essential-blocks"
                            )}
                        </label>
                        <button type="button" className="get-started-collect-info" onClick={handleCollectModal}>
                            {__("Find out what we collect?", "essential-blocks")}
                        </button>
                    </p>
                </div >
            </div>

            {collectModal && (
                <div className="option-modal collect-modal">
                    <div
                        className="option-modal__inner"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="eb-collect-modal-title"
                    >
                        <button
                            type="button"
                            className="close-btn"
                            onClick={closeCollectModal}
                            aria-label={__("Close", "essential-blocks")}
                            autoFocus
                        >
                            <CloseIcon aria-hidden="true" focusable="false" />
                        </button>
                        <div className="option-modal-content">
                            <h5 className="option-modal__title" id="eb-collect-modal-title">
                                {__("What We Collect?", "essential-blocks")}
                            </h5>
                            <p className="option-modal__content">
                                {__(
                                    "If you tick the box, we send your site URL and name, WordPress and PHP versions, site language, server software, active and inactive plugins and theme, Essential Blocks block usage counts, and your email address to WPDeveloper, the makers of Essential Blocks. We use it to keep Essential Blocks compatible with the plugins and themes people use. Nothing is sent if the box is unticked.",
                                    "essential-blocks"
                                )}
                            </p>
                        </div>
                    </div>
                </div >
            )}
        </>
    );
}
