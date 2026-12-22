/**
 * WordPress dependencies
 */
import { useBlockProps } from "@wordpress/block-editor";
import { escapeHTML } from "@wordpress/escape-html";
import { omit } from "lodash";
import { BlockProps } from "@essential-blocks/controls";

import attributes from "./attributes";
import { EXPIRE_ACTIONS_WITH_EFFECT } from "./constants/expire";

// Same as save.js, as it was before.
const evergreenValue = (value, fallback) =>
    "" === value ? "0" : value || fallback;

const deprecated = [
    // On Expire message saved as plain text (before it became rich text).
    // The text is escaped so it reads the same as HTML.
    {
        attributes: { ...attributes },
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        apiVersion: 3,
        migrate: (attributes) => ({
            ...attributes,
            expireTitle: escapeHTML(attributes.expireTitle || ""),
            expireMessage: escapeHTML(attributes.expireMessage || ""),
        }),
        save: ({ attributes }) => {
            const {
                blockId,
                endTimeStamp,
                showDays,
                showHours,
                showMinutes,
                showSeconds,
                daysLabel,
                hoursLabel,
                minutesLabel,
                secondsLabel,
                classHook,
                isEvergreenTimer,
                evergreenTimerHours,
                evergreenTimerMinutes,
                recurringCountdown,
                restartTime,
                recurringCountdownEnd,
                preset,
                showBlockContent,
                expireAction,
                expireTitle,
                expireMessage,
                expireRedirectUrl,
            } = attributes;

            if (!showBlockContent) {
                return;
            }

            const hasExpireAction = EXPIRE_ACTIONS_WITH_EFFECT.includes(expireAction);
            const box = (name, label) => (
                <div className={`box cd-box-${name}`}>
                    <span className="eb-cd-digit">00</span>
                    {label ? <span className="eb-cd-label">{label}</span> : null}
                </div>
            );

            return (
                <BlockProps.Save attributes={attributes}>
                    <div
                        className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ''}`}
                    >
                        <div className={`${blockId} eb-cd-wrapper ${preset}`}>
                            <div
                                className="eb-cd-inner"
                                blockId={blockId}
                                data-deadline-time={`${endTimeStamp || 0}`}
                                data-is-evergreen-time={isEvergreenTimer || false}
                                data-evergreen-time-hours={evergreenValue(evergreenTimerHours, "11")}
                                data-evergreen-time-minutes={evergreenValue(evergreenTimerMinutes, "59")}
                                data-evergreen-recurring={recurringCountdown || false}
                                data-evergreen-restart-time={restartTime || "0"}
                                data-evergreen-deadline-time={`${recurringCountdownEnd || 0}`}
                                data-expire-action={hasExpireAction ? expireAction : undefined}
                                data-expire-redirect={
                                    "redirect" === expireAction && expireRedirectUrl
                                        ? expireRedirectUrl
                                        : undefined
                                }
                            >
                                {showDays ? box("day", daysLabel) : null}
                                {showHours ? box("hour", hoursLabel) : null}
                                {showMinutes ? box("minute", minutesLabel) : null}
                                {showSeconds ? box("second", secondsLabel) : null}
                            </div>
                            {"message" === expireAction && (
                                <div className="eb-cd-expire-message" hidden>
                                    {expireTitle ? (
                                        <div className="eb-cd-expire-title">{expireTitle}</div>
                                    ) : null}
                                    {expireMessage ? (
                                        <div className="eb-cd-expire-text">{expireMessage}</div>
                                    ) : null}
                                </div>
                            )}
                        </div>
                    </div>
                </BlockProps.Save>
            );
        },
    },
    // 6.5.x: empty Hours / Minutes saved as 11 / 59; no On Expire markup.
    {
        attributes: { ...attributes },
        supports: {
            anchor: true,
            align: ["wide", "full"],
        },
        apiVersion: 3,
        save: ({ attributes }) => {
            const {
                blockId,
                endTimeStamp,
                showDays,
                showHours,
                showMinutes,
                showSeconds,
                daysLabel,
                hoursLabel,
                minutesLabel,
                secondsLabel,
                classHook,
                isEvergreenTimer,
                evergreenTimerHours,
                evergreenTimerMinutes,
                recurringCountdown,
                restartTime,
                recurringCountdownEnd,
                preset,
                showBlockContent
            } = attributes;

            if (!showBlockContent) {
                return
            }

            return (
                <BlockProps.Save
                    attributes={attributes}
                >
                    <div
                        className={`eb-parent-wrapper eb-parent-${blockId} ${classHook || ''}`}
                    >
                        <div className={`${blockId} eb-cd-wrapper ${preset}`}>
                            <div
                                className="eb-cd-inner"
                                blockId={blockId}
                                data-deadline-time={`${endTimeStamp || 0}`}
                                data-is-evergreen-time={isEvergreenTimer || false}
                                data-evergreen-time-hours={evergreenTimerHours || "11"}
                                data-evergreen-time-minutes={
                                    evergreenTimerMinutes || "59"
                                }
                                data-evergreen-recurring={recurringCountdown || false}
                                data-evergreen-restart-time={restartTime || "0"}
                                data-evergreen-deadline-time={`${recurringCountdownEnd || 0
                                    }`}
                            >
                                {showDays ? (
                                    <div className="box cd-box-day">
                                        <span className="eb-cd-digit">00</span>
                                        {daysLabel ? (
                                            <span className="eb-cd-label">
                                                {daysLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showHours ? (
                                    <div className="box cd-box-hour">
                                        <span className="eb-cd-digit">00</span>
                                        {hoursLabel ? (
                                            <span className="eb-cd-label">
                                                {hoursLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showMinutes ? (
                                    <div className="box cd-box-minute">
                                        <span className="eb-cd-digit">00</span>
                                        {minutesLabel ? (
                                            <span className="eb-cd-label">
                                                {minutesLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showSeconds ? (
                                    <div className="box cd-box-second">
                                        <span className="eb-cd-digit">00</span>
                                        {secondsLabel ? (
                                            <span className="eb-cd-label">
                                                {secondsLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </BlockProps.Save>
            );
        },
    },
    {
        attributes: { ...attributes },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
            const {
                blockId,
                endTimeStamp,
                showDays,
                showHours,
                showMinutes,
                showSeconds,
                daysLabel,
                hoursLabel,
                minutesLabel,
                secondsLabel,
                classHook,
                isEvergreenTimer,
                evergreenTimerHours,
                evergreenTimerMinutes,
                recurringCountdown,
                restartTime,
                recurringCountdownEnd,
                preset,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div
                        className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}
                    >
                        <div className={`${blockId} eb-cd-wrapper ${preset}`}>
                            <div
                                className="eb-cd-inner"
                                blockId={blockId}
                                data-deadline-time={`${endTimeStamp || 0}`}
                                data-is-evergreen-time={isEvergreenTimer || false}
                                data-evergreen-time-hours={evergreenTimerHours || "11"}
                                data-evergreen-time-minutes={
                                    evergreenTimerMinutes || "59"
                                }
                                data-evergreen-recurring={recurringCountdown || false}
                                data-evergreen-restart-time={restartTime || "0"}
                                data-evergreen-deadline-time={`${recurringCountdownEnd || 0
                                    }`}
                            >
                                {showDays ? (
                                    <div className="box cd-box-day">
                                        <span className="eb-cd-digit">00</span>
                                        {daysLabel ? (
                                            <span className="eb-cd-label">
                                                {daysLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showHours ? (
                                    <div className="box cd-box-hour">
                                        <span className="eb-cd-digit">00</span>
                                        {hoursLabel ? (
                                            <span className="eb-cd-label">
                                                {hoursLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showMinutes ? (
                                    <div className="box cd-box-minute">
                                        <span className="eb-cd-digit">00</span>
                                        {minutesLabel ? (
                                            <span className="eb-cd-label">
                                                {minutesLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showSeconds ? (
                                    <div className="box cd-box-second">
                                        <span className="eb-cd-digit">00</span>
                                        {secondsLabel ? (
                                            <span className="eb-cd-label">
                                                {secondsLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: { ...attributes },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
            const {
                blockId,
                endTimeStamp,
                showDays,
                showHours,
                showMinutes,
                showSeconds,
                daysLabel,
                hoursLabel,
                minutesLabel,
                secondsLabel,
                classHook,
                isEvergreenTimer,
                evergreenTimerHours,
                evergreenTimerMinutes,
                recurringCountdown,
                restartTime,
                recurringCountdownEnd,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div
                        className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}
                    >
                        <div className={`${blockId} eb-cd-wrapper`}>
                            <div
                                className="eb-cd-inner"
                                blockId={blockId}
                                data-deadline-time={`${endTimeStamp || 0}`}
                                data-is-evergreen-time={
                                    isEvergreenTimer || false
                                }
                                data-evergreen-time-hours={
                                    evergreenTimerHours || "11"
                                }
                                data-evergreen-time-minutes={
                                    evergreenTimerMinutes || "59"
                                }
                                data-evergreen-recurring={
                                    recurringCountdown || false
                                }
                                data-evergreen-restart-time={restartTime || "0"}
                                data-evergreen-deadline-time={`${recurringCountdownEnd || 0
                                    }`}
                            >
                                {showDays ? (
                                    <div className="box cd-box-day">
                                        <span className="eb-cd-digit">00</span>
                                        {daysLabel ? (
                                            <span className="eb-cd-label">
                                                {daysLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showHours ? (
                                    <div className="box cd-box-hour">
                                        <span className="eb-cd-digit">00</span>
                                        {hoursLabel ? (
                                            <span className="eb-cd-label">
                                                {hoursLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showMinutes ? (
                                    <div className="box cd-box-minute">
                                        <span className="eb-cd-digit">00</span>
                                        {minutesLabel ? (
                                            <span className="eb-cd-label">
                                                {minutesLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showSeconds ? (
                                    <div className="box cd-box-second">
                                        <span className="eb-cd-digit">00</span>
                                        {secondsLabel ? (
                                            <span className="eb-cd-label">
                                                {secondsLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: omit(attributes, [
            "isEvergreenTimer",
            "evergreenTimerHours",
            "evergreenTimerMinutes",
            "recurringCountdown",
            "restartTime",
            "recurringCountdownEnd",
        ]),
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
            const {
                blockId,
                endTimeStamp,
                showDays,
                showHours,
                showMinutes,
                showSeconds,
                daysLabel,
                hoursLabel,
                minutesLabel,
                secondsLabel,
                classHook,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div
                        className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}
                    >
                        <div className={`${blockId} eb-cd-wrapper`}>
                            <div
                                className="eb-cd-inner"
                                data-deadline-time={`${endTimeStamp || 0}`}
                            >
                                {showDays ? (
                                    <div className="box cd-box-day">
                                        <span className="eb-cd-digit">00</span>
                                        {daysLabel ? (
                                            <span className="eb-cd-label">
                                                {daysLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showHours ? (
                                    <div className="box cd-box-hour">
                                        <span className="eb-cd-digit">00</span>
                                        {hoursLabel ? (
                                            <span className="eb-cd-label">
                                                {hoursLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showMinutes ? (
                                    <div className="box cd-box-minute">
                                        <span className="eb-cd-digit">00</span>
                                        {minutesLabel ? (
                                            <span className="eb-cd-label">
                                                {minutesLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}

                                {showSeconds ? (
                                    <div className="box cd-box-second">
                                        <span className="eb-cd-digit">00</span>
                                        {secondsLabel ? (
                                            <span className="eb-cd-label">
                                                {secondsLabel}
                                            </span>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            );
        },
    },
    {
        attributes: { ...attributes },
        supports: {
            align: ["wide", "full"],
        },
        save: ({ attributes }) => {
            const {
                blockId,
                endTimeStamp,
                showDays,
                showHours,
                showMinutes,
                showSeconds,
                daysLabel,
                hoursLabel,
                minutesLabel,
                secondsLabel,
            } = attributes;

            return (
                <div {...useBlockProps.save()}>
                    <div className={`${blockId} eb-cd-wrapper`}>
                        <div
                            className="eb-cd-inner"
                            data-deadline-time={`${endTimeStamp || 0}`}
                        >
                            {showDays ? (
                                <div className="box cd-box-day">
                                    <span className="eb-cd-digit">00</span>
                                    {daysLabel ? (
                                        <span className="eb-cd-label">
                                            {daysLabel}
                                        </span>
                                    ) : null}
                                </div>
                            ) : null}

                            {showHours ? (
                                <div className="box cd-box-hour">
                                    <span className="eb-cd-digit">00</span>
                                    {hoursLabel ? (
                                        <span className="eb-cd-label">
                                            {hoursLabel}
                                        </span>
                                    ) : null}
                                </div>
                            ) : null}

                            {showMinutes ? (
                                <div className="box cd-box-minute">
                                    <span className="eb-cd-digit">00</span>
                                    {minutesLabel ? (
                                        <span className="eb-cd-label">
                                            {minutesLabel}
                                        </span>
                                    ) : null}
                                </div>
                            ) : null}

                            {showSeconds ? (
                                <div className="box cd-box-second">
                                    <span className="eb-cd-digit">00</span>
                                    {secondsLabel ? (
                                        <span className="eb-cd-label">
                                            {secondsLabel}
                                        </span>
                                    ) : null}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            );
        },
    },
];

export default deprecated;
