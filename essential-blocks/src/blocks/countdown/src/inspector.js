/**
 * WordPress dependencies
 */
import { __ } from "@wordpress/i18n";
import {
    SelectControl,
    ToggleControl,
    TextControl,
    BaseControl,
    DateTimePicker,
    Notice,
    __experimentalToggleGroupControl as ToggleGroupControl,
    __experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from "@wordpress/components";
import { applyFilters } from "@wordpress/hooks";

/**
 * Internal dependencies
 */

import SingleBoxControl from "./singleBoxControl";

import {
    TypographyDropdown,
    ResponsiveDimensionsControl,
    ResponsiveRangeController,
    ColorControl,
    BorderShadowControl,
    BackgroundControl,
    InspectorPanel
} from "@essential-blocks/controls";

import objAttributes from "./attributes";

import {
    typoPrefix_digits,
    typoPrefix_labels,
    typoPrefix_separator,
    typoPrefix_expireTitle,
    typoPrefix_expireText,
} from "./constants/typographyPrefixConstants";

import { wrapperWidth, boxsSpaceConst, separatorPosTop, separatorPosRight } from "./constants/rangeNames";

import {
    cdBoxsPaddingConst,
    cdWrapMarginConst,
    cdWrapPaddingConst,
    cdDigitsPaddingConst,
    cdLabelsPaddingConst,
} from "./constants/dimensionsConstants";

import {
    cdBoxsBgConst,
    cdDayBoxBgConst,
    cdHourBoxBgConst,
    cdMinuteBoxBgConst,
    cdSecondBoxBgConst,
    WrpBgConst,
} from "./constants/backgroundsConstants";

import { cdBoxsBdShadowConst, WrpBdShadowConst } from "./constants/borderShadowConstants";

import {
    ALIGN_ITEMS,
    SEPARATOR_TYPES,
    LAYOUT_TYPES,
    JUSTIFY_CONTENTS,
    FLEX_DIRECTIONS,
} from "./constants";
import { EXPIRE_ACTIONS } from "./constants/expire";
import { pickerValueToTimestamp, timestampToPickerValue } from "./helpers/site-time";
import {
    getDefaultEndTime,
    getSafeRedirectUrl,
    sanitizeNumberField,
} from "./helpers/countdown";

function Inspector({
    attributes,
    setAttributes,
    previewExpired = false,
    setPreviewExpired = () => { },
}) {
    const {
        resOption,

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

        //
        flexDirection,

        //
        showSeparator,
        separatorType,
        // sepPositionRight,
        // sepPositionTop,
        separatorColor,

        //
        contentsAlign,

        //
        contentsDirection,

        //
        contentsJustify,

        //
        digitsColor,

        //
        labelsColor,

        // evergreen timer
        isEvergreenTimer,
        evergreenTimerHours,
        evergreenTimerMinutes,
        recurringCountdown,
        restartTime,
        recurringCountdownEnd,
        dayDgColor,

        // on expire
        expireAction,
        expireTitle,
        expireMessage,
        expireRedirectUrl,
        expireTitleColor,
        expireTextColor,
    } = attributes;

    const resRequiredProps = {
        setAttributes,
        resOption,
        attributes,
        objAttributes,
    };

    // The pickers show and return site-timezone time (helpers/site-time.js).
    const handleDateChange = (newDate) => {
        setAttributes({ endTimeStamp: pickerValueToTimestamp(newDate) });
    };

    const handleRecurringEndDateChange = (newDate) => {
        setAttributes({
            recurringCountdownEnd: pickerValueToTimestamp(newDate),
        });
    };

    const isRecurringEndPast =
        recurringCountdownEnd > 0 && recurringCountdownEnd < Date.now();

    const hasExpireAction = expireAction && "none" !== expireAction;

    const isRedirectUrlInvalid =
        "redirect" === expireAction &&
        !!expireRedirectUrl &&
        !getSafeRedirectUrl(expireRedirectUrl, window.location.href);

    const handleExpireActionChange = (value) => {
        const changes = { expireAction: value };
        // Start a new message with a title the editor can change.
        if ("message" === value && !expireTitle && !expireMessage) {
            changes.expireTitle = __("This offer has ended", "essential-blocks");
        }
        setAttributes(changes);
        if ("none" === value) {
            setPreviewExpired(false);
        } else if ("message" === value) {
            // The message is edited in the block (rich text, edit.js).
            setPreviewExpired(true);
        }
    };

    return (
        <InspectorPanel advancedControlProps={{
            marginPrefix: cdWrapMarginConst,
            paddingPrefix: cdWrapPaddingConst,
            backgroundPrefix: WrpBgConst,
            borderPrefix: WrpBdShadowConst,
            hasMargin: true
        }}>
            <InspectorPanel.General>
                <>
                    <InspectorPanel.PanelBody
                        title={__("Countdown Settings", "essential-blocks")}
                        initialOpen={true}
                    >
                        <ToggleControl
                            label={__("Evergreen Timer?", "essential-blocks")}
                            checked={isEvergreenTimer}
                            onChange={() =>
                                setAttributes({
                                    isEvergreenTimer: !isEvergreenTimer,
                                })
                            }
                            __nextHasNoMarginBottom
                        />
                        {!isEvergreenTimer && (
                            <>
                                {!endTimeStamp && (
                                    <Notice status="warning" isDismissible={false}>
                                        {__(
                                            "Pick a due date. Until one is set, the countdown shows 00.",
                                            "essential-blocks"
                                        )}
                                    </Notice>
                                )}
                                <BaseControl
                                    label={__("Countdown Due Date", "essential-blocks")}
                                    className="customDatePickerStyle"
                                    __nextHasNoMarginBottom
                                >
                                    <DateTimePicker
                                        currentDate={timestampToPickerValue(
                                            endTimeStamp || Date.now()
                                        )}
                                        onChange={(newDate) => handleDateChange(newDate)}
                                        is12Hour={true}
                                    />
                                </BaseControl>
                            </>
                        )}
                        {isEvergreenTimer && (
                            <>
                                <TextControl
                                    label={__("Hours", "essential-blocks")}
                                    value={evergreenTimerHours}
                                    type="number"
                                    min={0}
                                    step={1}
                                    onChange={(value) =>
                                        setAttributes({
                                            evergreenTimerHours: sanitizeNumberField(value),
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />
                                <TextControl
                                    label={__("Minutes", "essential-blocks")}
                                    value={evergreenTimerMinutes}
                                    type="number"
                                    min={0}
                                    step={1}
                                    help={__(
                                        "Minutes above 59 are added to the hours.",
                                        "essential-blocks"
                                    )}
                                    onChange={(value) =>
                                        setAttributes({
                                            evergreenTimerMinutes: sanitizeNumberField(value),
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />
                                <ToggleControl
                                    label={__("Recurring Countdown", "essential-blocks")}
                                    checked={recurringCountdown}
                                    onChange={() => {
                                        const changes = {
                                            recurringCountdown: !recurringCountdown,
                                        };
                                        // 6.5.x saved an end date a week after
                                        // insert even with Recurring off; once
                                        // passed it would end the timer at once.
                                        if (!recurringCountdown && isRecurringEndPast) {
                                            changes.recurringCountdownEnd = undefined;
                                        }
                                        setAttributes(changes);
                                    }}
                                    help={__(
                                        "Specify how much time it will take to restart the countdown. If you set 0, the countdown will restart immediately.",
                                        "essential-blocks"
                                    )}
                                    __nextHasNoMarginBottom
                                />
                                {recurringCountdown && (
                                    <>
                                        <TextControl
                                            label={__("Restart After(In Hours)", "essential-blocks")}
                                            value={restartTime}
                                            type="number"
                                            min={0}
                                            step="any"
                                            onChange={(value) =>
                                                setAttributes({
                                                    restartTime: sanitizeNumberField(value, true),
                                                })
                                            }
                                            __next40pxDefaultSize
                                            __nextHasNoMarginBottom
                                        />
                                        <ToggleControl
                                            label={__("Stop Recurring On A Date", "essential-blocks")}
                                            checked={!!recurringCountdownEnd}
                                            onChange={(checked) =>
                                                setAttributes({
                                                    recurringCountdownEnd: checked
                                                        ? getDefaultEndTime()
                                                        : undefined,
                                                })
                                            }
                                            help={
                                                recurringCountdownEnd
                                                    ? undefined
                                                    : __(
                                                        "Off: the countdown keeps restarting.",
                                                        "essential-blocks"
                                                    )
                                            }
                                            __nextHasNoMarginBottom
                                        />
                                        {!!recurringCountdownEnd && (
                                            <>
                                                {isRecurringEndPast && (
                                                    <Notice status="warning" isDismissible={false}>
                                                        {__(
                                                            "This end date has passed, so the countdown no longer restarts and shows 00.",
                                                            "essential-blocks"
                                                        )}
                                                    </Notice>
                                                )}
                                                <BaseControl
                                                    label={__(
                                                        "Recurring Countdown End Date",
                                                        "essential-blocks"
                                                    )}
                                                    className="customDatePickerStyle"
                                                    __nextHasNoMarginBottom
                                                >
                                                    <DateTimePicker
                                                        currentDate={timestampToPickerValue(
                                                            recurringCountdownEnd
                                                        )}
                                                        onChange={(newDate) =>
                                                            handleRecurringEndDateChange(newDate)
                                                        }
                                                        is12Hour={true}
                                                    />
                                                </BaseControl>
                                            </>
                                        )}
                                    </>
                                )}
                            </>
                        )}

                        <SelectControl
                            label={__("On Expire", "essential-blocks")}
                            value={expireAction}
                            options={EXPIRE_ACTIONS}
                            onChange={handleExpireActionChange}
                            help={
                                isEvergreenTimer && recurringCountdown
                                    ? __(
                                        "A recurring countdown expires after its end date. Without an end date it never expires.",
                                        "essential-blocks"
                                    )
                                    : undefined
                            }
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        />
                        {"message" === expireAction && (
                            <p className="components-base-control__help">
                                {__(
                                    "Edit the message title and text in the block while Preview Expired State is on. Bold, italic and links are kept.",
                                    "essential-blocks"
                                )}
                            </p>
                        )}
                        {"redirect" === expireAction && (
                            <>
                                <TextControl
                                    label={__("Redirect URL", "essential-blocks")}
                                    value={expireRedirectUrl}
                                    type="url"
                                    placeholder="https://"
                                    help={__(
                                        "A full http(s) address or a path on this site, such as /offer-ended/.",
                                        "essential-blocks"
                                    )}
                                    onChange={(value) =>
                                        setAttributes({ expireRedirectUrl: value })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />
                                {isRedirectUrlInvalid && (
                                    <Notice status="error" isDismissible={false}>
                                        {__(
                                            "Use an http(s) address or a path. Visitors are not redirected to this URL.",
                                            "essential-blocks"
                                        )}
                                    </Notice>
                                )}
                            </>
                        )}
                        {hasExpireAction && (
                            <ToggleControl
                                label={__("Preview Expired State", "essential-blocks")}
                                checked={previewExpired}
                                onChange={(checked) => setPreviewExpired(checked)}
                                help={__(
                                    "Editor preview only. Not saved.",
                                    "essential-blocks"
                                )}
                                __nextHasNoMarginBottom
                            />
                        )}
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("Content Settings", "essential-blocks")} initialOpen={false}>
                        <ToggleControl
                            label={__("Display Days", "essential-blocks")}
                            checked={showDays}
                            onChange={() =>
                                setAttributes({
                                    showDays: !showDays,
                                })
                            }
                            __nextHasNoMarginBottom
                        />

                        {showDays && (
                            <>
                                <TextControl
                                    label={__("Custom Label For Days", "essential-blocks")}
                                    value={daysLabel}
                                    type="text"
                                    onChange={(daysLabel) =>
                                        setAttributes({
                                            daysLabel,
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />

                                <p
                                    style={{
                                        marginTop: "-5px",
                                    }}
                                >
                                    <i>Leave blank to hide</i>
                                </p>
                            </>
                        )}

                        <ToggleControl
                            label={__("Display Hours", "essential-blocks")}
                            checked={showHours}
                            onChange={() =>
                                setAttributes({
                                    showHours: !showHours,
                                })
                            }
                            __nextHasNoMarginBottom
                        />

                        {showHours && (
                            <>
                                <TextControl
                                    label={__("Custom Label For Hours", "essential-blocks")}
                                    value={hoursLabel}
                                    type="text"
                                    onChange={(hoursLabel) =>
                                        setAttributes({
                                            hoursLabel,
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />

                                <p
                                    style={{
                                        marginTop: "-5px",
                                    }}
                                >
                                    <i>Leave blank to hide</i>
                                </p>
                            </>
                        )}

                        <ToggleControl
                            label={__("Display Minutes", "essential-blocks")}
                            checked={showMinutes}
                            onChange={() =>
                                setAttributes({
                                    showMinutes: !showMinutes,
                                })
                            }
                            __nextHasNoMarginBottom
                        />

                        {showMinutes && (
                            <>
                                <TextControl
                                    label={__("Custom Label For Minutes", "essential-blocks")}
                                    value={minutesLabel}
                                    type="text"
                                    onChange={(minutesLabel) =>
                                        setAttributes({
                                            minutesLabel,
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />

                                <p
                                    style={{
                                        marginTop: "-5px",
                                    }}
                                >
                                    <i>Leave blank to hide</i>
                                </p>
                            </>
                        )}

                        <ToggleControl
                            label={__("Display Seconds", "essential-blocks")}
                            checked={showSeconds}
                            onChange={() =>
                                setAttributes({
                                    showSeconds: !showSeconds,
                                })
                            }
                            __nextHasNoMarginBottom
                        />

                        {showSeconds && (
                            <>
                                <TextControl
                                    label={__("Custom Label For Seconds", "essential-blocks")}
                                    value={secondsLabel}
                                    type="text"
                                    onChange={(secondsLabel) =>
                                        setAttributes({
                                            secondsLabel,
                                        })
                                    }
                                    __next40pxDefaultSize
                                    __nextHasNoMarginBottom
                                />

                                <p
                                    style={{
                                        marginTop: "-5px",
                                    }}
                                >
                                    <i>Leave blank to hide</i>
                                </p>
                            </>
                        )}
                    </InspectorPanel.PanelBody>
                </>
            </InspectorPanel.General>
            <InspectorPanel.Style>
                <>
                    <InspectorPanel.PanelBody title={__("Boxes Styles", "essential-blocks")} initialOpen={true}>
                        <ToggleGroupControl
                            label={__("Layout", "essential-blocks")}

                            value={flexDirection}
                            onChange={(value) =>
                                setAttributes({
                                    flexDirection: value,
                                })
                            }
                            isBlock
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        >
                            {LAYOUT_TYPES.map(({ value, label }, index) => (
                                <ToggleGroupControlOption
                                    key={index}
                                    value={value}
                                    label={label}
                                />
                            ))}
                        </ToggleGroupControl>

                        <ResponsiveRangeController
                            noUnits
                            baseLabel={__("Container Max Width", "essential-blocks")}
                            controlName={wrapperWidth}
                            min={100}
                            max={2000}
                            step={1}
                        />

                        <ResponsiveRangeController
                            noUnits
                            baseLabel={__("Space Between Boxs", "essential-blocks")}
                            controlName={boxsSpaceConst}
                            min={0}
                            max={200}
                            step={1}
                        />

                        <BaseControl label={__("Contents Direction", "essential-blocks")} __nextHasNoMarginBottom>
                            <SelectControl
                                value={contentsDirection}
                                options={FLEX_DIRECTIONS}
                                onChange={(contentsDirection) =>
                                    setAttributes({
                                        contentsDirection,
                                    })
                                }
                                __next40pxDefaultSize
                                __nextHasNoMarginBottom
                            />
                        </BaseControl>

                        {contentsDirection.includes("row") && (
                            <>
                                <BaseControl
                                    label={__("Contents Justify Position", "essential-blocks")}
                                    __nextHasNoMarginBottom
                                >
                                    <SelectControl
                                        value={contentsJustify}
                                        options={JUSTIFY_CONTENTS}
                                        onChange={(contentsJustify) =>
                                            setAttributes({
                                                contentsJustify,
                                            })
                                        }
                                        __next40pxDefaultSize
                                        __nextHasNoMarginBottom
                                    />
                                </BaseControl>
                            </>
                        )}

                        <ToggleGroupControl
                            label={__("Contents Alignment", "essential-blocks")}

                            value={contentsAlign}
                            onChange={(value) =>
                                setAttributes({
                                    contentsAlign: value,
                                })
                            }
                            isBlock
                            __next40pxDefaultSize
                            __nextHasNoMarginBottom
                        >
                            {ALIGN_ITEMS.map(({ value, label }, index) => (
                                <ToggleGroupControlOption
                                    key={index}
                                    value={value}
                                    label={label}
                                />
                            ))}
                        </ToggleGroupControl>

                        <InspectorPanel.PanelBody title={__("Background", "essential-blocks")} initialOpen={false}>
                            <BackgroundControl
                                controlName={cdBoxsBgConst}
                                noOverlay
                                noMainBgi
                            // noOverlayBgi // if U pass 'noOverlay' prop U don't need to pass 'noOverlayBgi'
                            />
                        </InspectorPanel.PanelBody>

                        <InspectorPanel.PanelBody title={__("Padding", "essential-blocks")} initialOpen={false}>
                            <ResponsiveDimensionsControl
                                controlName={cdBoxsPaddingConst}
                                baseLabel="Padding"
                            />
                        </InspectorPanel.PanelBody>
                        <InspectorPanel.PanelBody title={__("Border & Shadow")} initialOpen={false}>
                            <BorderShadowControl
                                controlName={cdBoxsBdShadowConst}
                            // noShadow
                            // noBorder
                            />
                        </InspectorPanel.PanelBody>
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("Digits", "essential-blocks")} initialOpen={false}>
                        <ColorControl
                            label={__("Color", "essential-blocks")}
                            color={digitsColor}
                            attributeName={'digitsColor'}
                        />

                        <TypographyDropdown
                            baseLabel="Typography"
                            typographyPrefixConstant={typoPrefix_digits}
                        />

                        <ResponsiveDimensionsControl
                            controlName={cdDigitsPaddingConst}
                            baseLabel="Padding"
                        />
                    </InspectorPanel.PanelBody>

                    <InspectorPanel.PanelBody title={__("Labels", "essential-blocks")} initialOpen={false}>
                        <ColorControl
                            label={__("Color", "essential-blocks")}
                            color={labelsColor}
                            attributeName={'labelsColor'}
                        />

                        {applyFilters(
                            "eb_countdown_label_bg",
                            '',
                            attributes,
                            setAttributes
                        )}

                        <TypographyDropdown
                            baseLabel="Typography"
                            typographyPrefixConstant={typoPrefix_labels}
                        />
                        <ResponsiveDimensionsControl
                            controlName={cdLabelsPaddingConst}
                            baseLabel="Padding"
                        />
                    </InspectorPanel.PanelBody>

                    {flexDirection === "row" && (
                        <InspectorPanel.PanelBody title={__("Separator", "essential-blocks")} initialOpen={false}>
                            <ToggleControl
                                label={__("Show Separator", "essential-blocks")}
                                checked={showSeparator}
                                onChange={() =>
                                    setAttributes({
                                        showSeparator: !showSeparator,
                                    })
                                }
                                __nextHasNoMarginBottom
                            />

                            {showSeparator && (
                                <>
                                    <SelectControl
                                        label={__("Separator Type", "essential-blocks")}
                                        value={separatorType}
                                        options={SEPARATOR_TYPES}
                                        onChange={(separatorType) =>
                                            setAttributes({
                                                separatorType,
                                            })
                                        }
                                        __next40pxDefaultSize
                                        __nextHasNoMarginBottom
                                    />

                                    <ResponsiveRangeController
                                        baseLabel={__("Position Top", "essential-blocks")}
                                        controlName={separatorPosTop}
                                        min={0}
                                        max={900}
                                        step={1}
                                    />

                                    <ResponsiveRangeController
                                        baseLabel={__("Position Right", "essential-blocks")}
                                        controlName={separatorPosRight}
                                        min={0}
                                        max={900}
                                        step={1}
                                    />

                                    <ColorControl
                                        label={__("Color", "essential-blocks")}
                                        color={separatorColor}
                                        attributeName={'separatorColor'}
                                    />

                                    <TypographyDropdown
                                        baseLabel="Typography"
                                        typographyPrefixConstant={typoPrefix_separator}
                                    />
                                </>
                            )}
                        </InspectorPanel.PanelBody>
                    )}

                    {"message" === expireAction && (
                        <InspectorPanel.PanelBody
                            title={__("Expire Message", "essential-blocks")}
                            initialOpen={false}
                        >
                            <ColorControl
                                label={__("Title Color", "essential-blocks")}
                                color={expireTitleColor}
                                attributeName={'expireTitleColor'}
                            />
                            <TypographyDropdown
                                baseLabel={__("Title Typography", "essential-blocks")}
                                typographyPrefixConstant={typoPrefix_expireTitle}
                            />
                            <ColorControl
                                label={__("Message Color", "essential-blocks")}
                                color={expireTextColor}
                                attributeName={'expireTextColor'}
                            />
                            <TypographyDropdown
                                baseLabel={__("Message Typography", "essential-blocks")}
                                typographyPrefixConstant={typoPrefix_expireText}
                            />
                        </InspectorPanel.PanelBody>
                    )}

                    <InspectorPanel.PanelBody
                        title={__("Individual Box Styling", "essential-blocks")}
                        initialOpen={false}
                    >
                        {showDays && (
                            <SingleBoxControl
                                resRequiredProps={resRequiredProps}
                                heading="Days"
                                bgControlName={cdDayBoxBgConst}
                                dayDgColor="dayDgColor"
                                dayLbColor="dayLbColor"
                                dayBdrColor="dayBdrColor"
                            />
                        )}
                        {showHours && (
                            <SingleBoxControl
                                resRequiredProps={resRequiredProps}
                                heading="Hours"
                                bgControlName={cdHourBoxBgConst}
                                dgColorAttrString="hourDgColor"
                                lbColorAttrString="hourLbColor"
                                bdColorAttrString="hourBdrColor"
                            />
                        )}
                        {showMinutes && (
                            <SingleBoxControl
                                resRequiredProps={resRequiredProps}
                                heading="Minutes"
                                bgControlName={cdMinuteBoxBgConst}
                                dgColorAttrString="minuteDgColor"
                                lbColorAttrString="minuteLbColor"
                                bdColorAttrString="minuteBdrColor"
                            />
                        )}
                        {showSeconds && (
                            <SingleBoxControl
                                resRequiredProps={resRequiredProps}
                                heading="Seconds"
                                bgControlName={cdSecondBoxBgConst}
                                dgColorAttrString="secondDgColor"
                                lbColorAttrString="secondLbColor"
                                bdColorAttrString="secondBdrColor"
                            />
                        )}
                    </InspectorPanel.PanelBody>
                </>
            </InspectorPanel.Style>
        </InspectorPanel>
    );
}
export default Inspector;
