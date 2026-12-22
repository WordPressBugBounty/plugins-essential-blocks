/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";

// "On Expire" actions. "none" keeps the old behaviour (the timer stays at 00).
export const EXPIRE_ACTIONS_WITH_EFFECT = ["message", "hide", "redirect"];

export const EXPIRE_ACTIONS = [
    { label: __("None (show 00)", "essential-blocks"), value: "none" },
    { label: __("Show message", "essential-blocks"), value: "message" },
    { label: __("Hide block", "essential-blocks"), value: "hide" },
    { label: __("Redirect to URL", "essential-blocks"), value: "redirect" },
];
