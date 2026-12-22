/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
import { useEffect, useRef, useState, memo } from "@wordpress/element";
import { applyFilters } from "@wordpress/hooks";
import { select } from "@wordpress/data";
import { RichText } from "@wordpress/block-editor";

/**
 * Internal dependencies
 */
import {
    BlockProps,
    BrowseTemplate,
    withBlockContext
} from "@essential-blocks/controls";
import Inspector from "./inspector";
import Style from "./style";
import defaultAttributes from './attributes';
import Templates from '../../../../patterns/countdown.json'
import { ReactComponent as Icon } from "./icon.svg";
import { EXPIRE_ACTIONS_WITH_EFFECT } from "./constants/expire";
import {
    createEvergreenTimer,
    createMemoryStorage,
    formatDigit,
    getDefaultEndTime,
    getSecondsLeft,
    splitTime,
} from "./helpers/countdown";

// Formats the On Expire message keeps (saved as HTML, save.js).
const MESSAGE_FORMATS = ["core/bold", "core/italic", "core/link"];

function Edit(props) {
    const {
        attributes,
        setAttributes,
        isSelected,
        clientId,
    } = props;

    const daysRef = useRef(null);
    const hoursRef = useRef(null);
    const minutesRef = useRef(null);
    const secondsRef = useRef(null);

    const {
        resOption,
        blockId,
        blockMeta,

        //  deadline Date timestamp
        endTimeStamp,

        //
        showDays,
        showHours,
        showMinutes,
        showSeconds,

        //
        daysLabel,
        hoursLabel,
        minutesLabel,
        secondsLabel,

        //
        preset,
        classHook,
        isEvergreenTimer,
        evergreenTimerHours,
        evergreenTimerMinutes,
        recurringCountdown,
        restartTime,
        recurringCountdownEnd,
        showBlockContent,
        expireAction,
        expireTitle,
        expireMessage,
        expireRedirectUrl,
    } = attributes;

    // Editor-only "Preview Expired State" toggle; never saved.
    const [previewExpired, setPreviewExpired] = useState(false);
    const showExpiredPreview =
        previewExpired && EXPIRE_ACTIONS_WITH_EFFECT.includes(expireAction);

    // Evergreen preview state lives in memory, so previewing in the editor
    // does not move the timer the same browser sees on the site
    // (localStorage `<blockId>_evergreen_*`).
    const previewStorage = useRef(null);
    if (!previewStorage.current) {
        previewStorage.current = createMemoryStorage();
    }

    // A block inserted in this session (no blockId yet, or just inserted /
    // replaced by a template) gets a due date a week ahead, so it shows a
    // running countdown. Saved blocks are left as they are.
    const isNewBlock = useRef(null);
    if (null === isNewBlock.current) {
        const blockEditor = select("core/block-editor");
        isNewBlock.current =
            !blockId ||
            Boolean(blockEditor?.wasBlockJustInserted?.(clientId));
    }
    useEffect(() => {
        if (
            isNewBlock.current &&
            showBlockContent &&
            !isEvergreenTimer &&
            !endTimeStamp
        ) {
            setAttributes({ endTimeStamp: getDefaultEndTime() });
        }
    }, [showBlockContent, isEvergreenTimer, endTimeStamp, setAttributes]);

    // you must declare this variable
    const enhancedProps = {
        ...props,
        blockPrefix: 'eb-countdown',
        style: <Style {...props} />
    };

    // this useEffect is for the countdown animation effect. The maths is
    // shared with frontend.js (helpers/countdown.js), so the preview matches
    // the site.
    useEffect(() => {
        // Read each ref live on every tick. In the WP 7.0 iframed editor
        // canvas the digit spans mount a tick after this effect first runs,
        // so snapshotting `daysRef.current ? daysRef : fake` here would lock
        // onto a ref whose `.current` is still null and throw
        // "Cannot set properties of null (setting 'textContent')".
        const setDigit = (ref, value) => {
            if (ref && ref.current) {
                ref.current.textContent = formatDigit(value);
            }
        };

        const visible = { showDays, showHours, showMinutes };

        // Renders the time left; returns false (and shows 00) once ended.
        const showTime = (deadlineTimeStamp) => {
            const secondsLeft = getSecondsLeft(deadlineTimeStamp, Date.now());
            const { days, hours, minutes, seconds } = splitTime(
                secondsLeft,
                visible
            );
            setDigit(daysRef, days);
            setDigit(hoursRef, hours);
            setDigit(minutesRef, minutes);
            setDigit(secondsRef, seconds);
            return secondsLeft >= 0;
        };

        let tick;
        if (isEvergreenTimer) {
            const timer = createEvergreenTimer({
                storage: previewStorage.current,
                keyPrefix: blockId,
                hours: evergreenTimerHours,
                minutes: evergreenTimerMinutes,
                isRecurring: !!recurringCountdown,
                restartAfter: restartTime,
                hardDeadline: recurringCountdownEnd,
            });
            // A recurring round restarts on a later tick, as on the site.
            tick = () => showTime(timer.getEnd()) || !timer.isFinished();
        } else {
            tick = () => showTime(endTimeStamp || 0);
        }

        if (!tick()) {
            return;
        }
        const intervalId = setInterval(() => {
            if (!tick()) {
                clearInterval(intervalId);
            }
        }, 1000);

        return () => {
            clearInterval(intervalId);
        };
    }, [
        endTimeStamp,
        showDays,
        showHours,
        showMinutes,
        showSeconds,
        isEvergreenTimer,
        evergreenTimerHours,
        evergreenTimerMinutes,
        recurringCountdown,
        restartTime,
        recurringCountdownEnd,
        blockId,
        showExpiredPreview,
    ]);

    return (
        <>
            {isSelected && showBlockContent && (
                <Inspector
                    attributes={attributes}
                    setAttributes={setAttributes}
                    previewExpired={previewExpired}
                    setPreviewExpired={setPreviewExpired}
                />
            )}


            <BlockProps.Edit {...enhancedProps}>

                <BrowseTemplate
                    {...props}
                    Icon={Icon}
                    title={"Countdown"}
                    description={"Choose a template for the Countdown or start blank."}
                    patterns={applyFilters('eb_pro_templates_countdown', Templates)}
                />

                {showBlockContent && (
                    <>
                        <div
                            className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}
                        >
                            <div className={`${blockId} eb-cd-wrapper ${preset}`}>
                                {showExpiredPreview && "message" === expireAction ? (
                                    <div className="eb-cd-expire-message">
                                        <RichText
                                            tagName="div"
                                            className="eb-cd-expire-title"
                                            value={expireTitle}
                                            onChange={(value) =>
                                                setAttributes({ expireTitle: value })
                                            }
                                            allowedFormats={MESSAGE_FORMATS}
                                            placeholder={__(
                                                "Message title",
                                                "essential-blocks"
                                            )}
                                        />
                                        <RichText
                                            tagName="div"
                                            className="eb-cd-expire-text"
                                            value={expireMessage}
                                            onChange={(value) =>
                                                setAttributes({ expireMessage: value })
                                            }
                                            allowedFormats={MESSAGE_FORMATS}
                                            placeholder={__(
                                                "Message shown when the countdown ends",
                                                "essential-blocks"
                                            )}
                                        />
                                    </div>
                                ) : (
                                <div
                                    className="eb-cd-inner"
                                    style={showExpiredPreview ? { opacity: 0.4 } : undefined}
                                >
                                    {showDays ? (
                                        <div className="box cd-box-day">
                                            <span ref={daysRef} className="eb-cd-digit">
                                                00
                                            </span>
                                            {daysLabel ? (
                                                <span className="eb-cd-label">
                                                    {daysLabel}
                                                </span>
                                            ) : null}
                                        </div>
                                    ) : null}

                                    {showHours ? (
                                        <div className="box cd-box-hour">
                                            <span
                                                ref={hoursRef}
                                                className="eb-cd-digit"
                                            >
                                                00
                                            </span>
                                            {hoursLabel ? (
                                                <span className="eb-cd-label">
                                                    {hoursLabel}
                                                </span>
                                            ) : null}
                                        </div>
                                    ) : null}

                                    {showMinutes ? (
                                        <div className="box cd-box-minute">
                                            <span
                                                ref={minutesRef}
                                                className="eb-cd-digit"
                                            >
                                                00
                                            </span>
                                            {minutesLabel ? (
                                                <span className="eb-cd-label">
                                                    {minutesLabel}
                                                </span>
                                            ) : null}
                                        </div>
                                    ) : null}

                                    {showSeconds ? (
                                        <div className="box cd-box-second">
                                            <span
                                                ref={secondsRef}
                                                className="eb-cd-digit"
                                            >
                                                00
                                            </span>
                                            {secondsLabel ? (
                                                <span className="eb-cd-label">
                                                    {secondsLabel}
                                                </span>
                                            ) : null}
                                        </div>
                                    ) : null}
                                </div>
                                )}
                                {showExpiredPreview && "hide" === expireAction ? (
                                    <p className="eb-cd-expire-preview-note">
                                        {__(
                                            "After the countdown ends, this block is hidden on the site.",
                                            "essential-blocks"
                                        )}
                                    </p>
                                ) : null}
                                {showExpiredPreview && "redirect" === expireAction ? (
                                    <p className="eb-cd-expire-preview-note">
                                        {expireRedirectUrl
                                            ? sprintf(
                                                /* translators: %s: redirect URL */
                                                __(
                                                    "After the countdown ends, visitors are sent to %s.",
                                                    "essential-blocks"
                                                ),
                                                expireRedirectUrl
                                            )
                                            : __(
                                                "Add a Redirect URL in Countdown Settings.",
                                                "essential-blocks"
                                            )}
                                    </p>
                                ) : null}
                            </div>
                        </div>
                    </>
                )}
            </BlockProps.Edit>
        </>
    );
}

export default memo(withBlockContext(defaultAttributes)(Edit))
