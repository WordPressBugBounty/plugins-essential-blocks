/**
 * Inline "Responsive Breakpoints" form for the Settings tab.
 *
 * Saves exactly what the modal saves: key `responsiveBreakpoints`,
 * value `{"mobile":<int>,"tablet":<int>}`, through the queued eb_settings
 * writer; reset asks for confirmation first.
 */

/**
 * WordPress dependencies
 */
import { __, sprintf } from "@wordpress/i18n";
import { useEffect, useState } from "@wordpress/element";

/**
 * Internal dependencies
 */
import { NumberField } from "../ui/Field";
import Button from "../ui/Button";
import Alert from "../ui/Alert";
import RichSelect from "../ui/RichSelect";
import { useConfirm } from "../ui/ConfirmDialog";
import { useToast } from "../../context/ToastContext";
import { useEbSettings } from "../../context/SettingsContext";
import useSettingMutation from "../../hooks/useSettingMutation";
import useUnsavedGuard from "../../hooks/useUnsavedGuard";
import { resetSetting } from "../../api/actions";

export const BREAKPOINT_KEY = "responsiveBreakpoints";
export const DEFAULT_BREAKPOINTS = { mobile: 767, tablet: 1024 };

// The value arrives as an object (cache), a JSON string, or a slashed JSON
// string (as stored by the server).
const parseBreakpoints = (value) => {
    if (value && typeof value === "object") {
        return value;
    }
    if (typeof value === "string" && value) {
        try {
            return JSON.parse(value.replace(/\\"/g, '"'));
        } catch (e) {
            return null;
        }
    }
    return null;
};

const toValues = (raw) => {
    const parsed = parseBreakpoints(raw);
    return {
        tablet: String(Number(parsed?.tablet) || DEFAULT_BREAKPOINTS.tablet),
        mobile: String(Number(parsed?.mobile) || DEFAULT_BREAKPOINTS.mobile),
    };
};

const isWhole = (value) => /^\d+$/.test(String(value).trim()) && Number(value) >= 1;

// Width the ruler spans: in Figma (8401:44894) 1009px of ranges stand for
// 1440px (767px → 538px, 257px → 180px).
const RULER_MAX = 1440;

const rulerIcon = (children) => (
    <svg
        className="eb-bp-ruler__icon"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
    >
        {children}
    </svg>
);

// lucide smartphone / tablet / monitor.
const RULER_ICONS = {
    mobile: rulerIcon(
        <>
            <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
            <path d="M12 18h.01" />
        </>
    ),
    tablet: rulerIcon(
        <>
            <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
            <path d="M12 18h.01" />
        </>
    ),
    desktop: rulerIcon(
        <>
            <rect width="20" height="14" x="2" y="3" rx="2" />
            <path d="M8 21h8M12 17v4" />
        </>
    ),
};

/**
 * Read-only ruler: which screen width gets which layout (Figma
 * "Breakpoint ruler"). Range widths follow the breakpoint values.
 *
 * @param {Object} props
 * @param {number} props.mobile Mobile breakpoint (px).
 * @param {number} props.tablet Tablet breakpoint (px).
 * @return {JSX.Element} Ruler.
 */
function BreakpointRuler({ mobile, tablet }) {
    const ranges = [
        {
            id: "mobile",
            label: __("Mobile", "essential-blocks"),
            /* translators: %s: mobile breakpoint in pixels. */
            range: sprintf(__("Under %spx", "essential-blocks"), mobile),
            grow: mobile,
            marker: mobile,
        },
        {
            id: "tablet",
            label: __("Tablet", "essential-blocks"),
            range: sprintf(
                /* translators: 1: mobile breakpoint, 2: last tablet width, in pixels. */
                __("%1$s–%2$spx", "essential-blocks"),
                mobile,
                tablet - 1
            ),
            grow: tablet - mobile,
            marker: tablet,
        },
        {
            id: "desktop",
            label: __("Desktop", "essential-blocks"),
            /* translators: %s: tablet breakpoint in pixels. */
            range: sprintf(__("%spx and up", "essential-blocks"), tablet),
            grow: Math.max(RULER_MAX - tablet, 0),
        },
    ];

    return (
        <ul className="eb-bp-ruler">
            {ranges.map((item) => (
                <li
                    key={item.id}
                    className={`eb-bp-ruler__range eb-bp-ruler__range--${item.id}`}
                    style={{ flexGrow: item.grow }}
                >
                    {RULER_ICONS[item.id]}
                    <span className="eb-bp-ruler__text">
                        <span className="eb-bp-ruler__label">{item.label}</span>
                        <span className="eb-bp-ruler__value">{item.range}</span>
                    </span>
                    {item.marker && (
                        <span className="eb-bp-ruler__marker" aria-hidden="true">
                            {`${item.marker}px`}
                        </span>
                    )}
                </li>
            ))}
        </ul>
    );
}

/**
 * Preset list. "Match Elementor" shows only when Elementor is active and
 * PHP sent its widths (EssentialBlocksLocalize.elementorBreakpoints).
 *
 * @return {Array<Object>} Presets { id, label, description, badge?, values? }.
 */
/**
 * @param {{tablet: number, mobile: number}} values Widths in pixels.
 * @return {string} "Tablet below …px · Mobile below …px".
 */
const widthsText = (values) =>
    sprintf(
        /* translators: 1: tablet breakpoint, 2: mobile breakpoint, in pixels. */
        __("Tablet below %1$spx · Mobile below %2$spx", "essential-blocks"),
        values.tablet,
        values.mobile
    );

// Both widths set, and tablet wider than mobile.
const validPair = (pair) =>
    pair && Number(pair.mobile) > 0 && Number(pair.tablet) > Number(pair.mobile);

const getPresets = () => {
    const localize = window.EssentialBlocksLocalize || {};
    const list = [
        {
            id: "default",
            label: __("Essential Blocks default", "essential-blocks"),
            badge: __("Recommended", "essential-blocks"),
            values: DEFAULT_BREAKPOINTS,
            description: sprintf(
                /* translators: %s: tablet and mobile widths, e.g. "Tablet below 1024px · Mobile below 767px". */
                __("%s. Same as Elementor.", "essential-blocks"),
                widthsText(DEFAULT_BREAKPOINTS)
            ),
        },
    ];
    const theme = localize.themeBreakpoints;
    if (validPair(theme)) {
        const values = { mobile: Number(theme.mobile), tablet: Number(theme.tablet) };
        list.push({
            id: "theme",
            label: sprintf(
                /* translators: %s: active theme name. */
                __("Match my theme (%s)", "essential-blocks"),
                theme.name || __("theme", "essential-blocks")
            ),
            badge: __("Detected", "essential-blocks"),
            values,
            description: sprintf(
                /* translators: %s: tablet and mobile widths, e.g. "Tablet below 921px · Mobile below 544px". */
                __("%s. Read from your theme.", "essential-blocks"),
                widthsText(values)
            ),
        });
    }
    const elementor = localize.elementorBreakpoints;
    if (validPair(elementor)) {
        list.push({
            id: "elementor",
            label: __("Match Elementor", "essential-blocks"),
            values: { mobile: Number(elementor.mobile), tablet: Number(elementor.tablet) },
            description: __("Uses the breakpoints from your Elementor settings.", "essential-blocks"),
        });
    }
    list.push({
        id: "custom",
        label: __("Custom", "essential-blocks"),
        description: __("Set your own widths", "essential-blocks"),
    });
    return list;
};

// The preset whose widths match, else Custom. Default wins a tie.
const presetFor = (presets, values) =>
    presets.find(
        (preset) =>
            preset.values &&
            String(preset.values.mobile) === String(values.mobile) &&
            String(preset.values.tablet) === String(values.tablet)
    )?.id || "custom";

/**
 * @return {JSX.Element} Breakpoints form.
 */
export default function BreakpointsSection() {
    const { settings, setLocal } = useEbSettings();
    const { saveSetting, enqueue } = useSettingMutation();
    const confirm = useConfirm();
    const { show } = useToast();

    const initialFrom = () =>
        toValues(
            settings?.[BREAKPOINT_KEY] ??
                window.EssentialBlocksLocalize?.responsiveBreakpoints
        );

    const presets = getPresets();
    const [saved, setSaved] = useState(initialFrom);
    const [values, setValues] = useState(initialFrom);
    const [preset, setPreset] = useState(() => presetFor(presets, initialFrom()));
    const [touched, setTouched] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [busy, setBusy] = useState(null);
    const [error, setError] = useState("");

    // Re-sync when the stored value changes elsewhere (e.g. the modal).
    const storedRaw = settings?.[BREAKPOINT_KEY];
    useEffect(() => {
        if (storedRaw === undefined) {
            return;
        }
        const next = toValues(storedRaw);
        setSaved(next);
        setValues(next);
        setPreset(presetFor(presets, next));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [typeof storedRaw === "object" ? JSON.stringify(storedRaw) : storedRaw]);

    const errors = {};
    ["tablet", "mobile"].forEach((field) => {
        if (!isWhole(values[field])) {
            errors[field] = __("Enter a whole number.", "essential-blocks");
        }
    });
    if (!errors.mobile && !errors.tablet && Number(values.mobile) >= Number(values.tablet)) {
        errors.mobile = sprintf(
            /* translators: %s: tablet breakpoint in pixels. */
            __("Must be smaller than tablet (below %spx).", "essential-blocks"),
            values.tablet
        );
    }
    const showError = (field) =>
        (touched[field] || submitted) && errors[field] ? errors[field] : undefined;

    const dirty = values.tablet !== saved.tablet || values.mobile !== saved.mobile;
    const valid = !errors.tablet && !errors.mobile;

    // Switching dashboard tab (or leaving the page) with an edit asks first.
    useUnsavedGuard(dirty, {
        message: __("Your breakpoint changes haven't been saved.", "essential-blocks"),
    });

    const handleSave = async () => {
        setSubmitted(true);
        if (!valid || !dirty || busy) {
            return;
        }
        setError("");
        setBusy("save");
        const saveData = { mobile: Number(values.mobile), tablet: Number(values.tablet) };
        const res = await saveSetting(BREAKPOINT_KEY, JSON.stringify(saveData));
        setBusy(null);
        if (res.ok) {
            setLocal({ [BREAKPOINT_KEY]: saveData });
            window.EssentialBlocksLocalize.responsiveBreakpoints = { ...saveData };
            const next = toValues(saveData);
            setSaved(next);
            setValues(next);
            if (preset !== "custom") {
                setPreset(presetFor(presets, next));
            }
            setTouched({});
            setSubmitted(false);
            show({ message: __("Breakpoints saved", "essential-blocks") });
        } else {
            setError(__("Something went wrong! Please try again.", "essential-blocks"));
        }
    };

    const handleReset = async () => {
        if (busy) {
            return;
        }
        const ok = await confirm({
            title: __("Reset breakpoints?", "essential-blocks"),
            message: __("Tablet goes back to 1024px and mobile to 767px.", "essential-blocks"),
            confirmLabel: __("Reset", "essential-blocks"),
            tone: "danger",
        });
        if (!ok) {
            return;
        }
        setError("");
        setBusy("reset");
        const res = await enqueue(() => resetSetting(BREAKPOINT_KEY));
        setBusy(null);
        if (res.ok) {
            const next = { ...(settings || {}) };
            delete next[BREAKPOINT_KEY];
            setLocal(next, { replace: true });
            window.EssentialBlocksLocalize.responsiveBreakpoints = { ...DEFAULT_BREAKPOINTS };
            const reset = toValues(DEFAULT_BREAKPOINTS);
            setSaved(reset);
            setValues(reset);
            setPreset("default");
            show({ message: __("Breakpoints reset to defaults", "essential-blocks") });
            setTouched({});
            setSubmitted(false);
        } else {
            setError(__("Something went wrong! Please try again.", "essential-blocks"));
        }
    };

    // The ruler follows the inputs while they are valid (Figma state 3),
    // and keeps the saved widths while they are not (state 4).
    const ruler = valid ? values : saved;

    const choosePreset = (id) => {
        setPreset(id);
        const chosen = presets.find((item) => item.id === id);
        if (chosen?.values) {
            setValues(toValues(chosen.values));
            setTouched({});
            setSubmitted(false);
        }
    };

    const isDefault =
        saved.tablet === String(DEFAULT_BREAKPOINTS.tablet) &&
        saved.mobile === String(DEFAULT_BREAKPOINTS.mobile);

    return (
        <div className="eb-breakpoints">
            <div className="eb-breakpoints__preset">
                <div className="eb-breakpoints__preset-text">
                    <span className="eb-breakpoints__preset-label" id="eb-bp-preset-label">
                        {__("Breakpoint preset", "essential-blocks")}
                    </span>
                    <span className="eb-breakpoints__preset-help">
                        {__(
                            "Use the default, match your theme or page builder, or set your own widths.",
                            "essential-blocks"
                        )}
                    </span>
                </div>
                <RichSelect
                    id="eb-bp-preset"
                    options={presets.map((item) => ({ ...item, value: item.id }))}
                    value={preset}
                    onChange={choosePreset}
                    labelledBy="eb-bp-preset-label"
                />
            </div>

            <BreakpointRuler mobile={Number(ruler.mobile)} tablet={Number(ruler.tablet)} />

            {preset === "custom" && (
                <div className="eb-breakpoints__fields">
                    <NumberField
                        id="eb-breakpoint-tablet"
                        label={__("Tablet layout below", "essential-blocks")}
                        unit="px"
                        min={1}
                        placeholder={String(DEFAULT_BREAKPOINTS.tablet)}
                        value={values.tablet}
                        description={sprintf(
                            /* translators: %s: default width in pixels. */
                            __("Default: %spx", "essential-blocks"),
                            DEFAULT_BREAKPOINTS.tablet
                        )}
                        error={showError("tablet")}
                        onChange={(value) => setValues((prev) => ({ ...prev, tablet: value }))}
                        onBlur={() => setTouched((prev) => ({ ...prev, tablet: true }))}
                    />
                    <NumberField
                        id="eb-breakpoint-mobile"
                        label={__("Mobile layout below", "essential-blocks")}
                        unit="px"
                        min={1}
                        placeholder={String(DEFAULT_BREAKPOINTS.mobile)}
                        value={values.mobile}
                        description={sprintf(
                            /* translators: %s: default width in pixels. */
                            __("Default: %spx", "essential-blocks"),
                            DEFAULT_BREAKPOINTS.mobile
                        )}
                        error={showError("mobile")}
                        onChange={(value) => setValues((prev) => ({ ...prev, mobile: value }))}
                        onBlur={() => setTouched((prev) => ({ ...prev, mobile: true }))}
                    />
                </div>
            )}

            {error && (
                <Alert tone="error" role="alert">
                    {error}
                </Alert>
            )}

            <div className="eb-breakpoints__footer">
                <p className="eb-breakpoints__status">
                    {preset === "custom" && !valid ? (
                        <span className="eb-breakpoints__invalid">
                            {__("Fix the highlighted width to save.", "essential-blocks")}
                        </span>
                    ) : dirty ? (
                        <span className="eb-breakpoints__dirty">
                            {__(
                                "Unsaved changes. Check your pages on tablet and mobile after saving.",
                                "essential-blocks"
                            )}
                        </span>
                    ) : (
                        __(
                            "Most themes work with the default. Changes apply to every Essential Blocks block.",
                            "essential-blocks"
                        )
                    )}
                </p>
                <div className="eb-breakpoints__actions">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleReset}
                        disabled={!!busy || isDefault}
                        loading={busy === "reset"}
                    >
                        {__("Reset to defaults", "essential-blocks")}
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        onClick={handleSave}
                        disabled={!dirty || !valid || !!busy}
                        loading={busy === "save"}
                    >
                        {__("Save changes", "essential-blocks")}
                    </Button>
                </div>
            </div>
        </div>
    );
}
