/**
 * WordPress dependencies
 */
import { useEffect, useRef, useState } from "@wordpress/element";
import { __, sprintf } from "@wordpress/i18n";
import { EB_LINKS } from "../../../controls/src/helpers/ebLinks";
/**
 * External dependencies
 */
import AsyncSelect from "react-select/async";
import { useSelect } from "@wordpress/data";

/**
 * Internal dependencies
 */
import PageHeader from "./ui/PageHeader";
import Toggle from "./ui/Toggle";
import Button from "./ui/Button";
import { Section } from "./ui/Page";
import Alert from "./ui/Alert";
import Badge from "./ui/Badge";
import RichSelect from "./ui/RichSelect";
import useUnsavedGuard, { drafts } from "../hooks/useUnsavedGuard";
import { saveAiSettings, isApiKeyError } from "../api/actions";
import { useEbOption } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";

const DRAFT_KEY = "ai-suite";

// The model list comes from OpenAI::CONTENT_MODELS on the server
const DEFAULT_CONTENT_MODEL = window.EssentialBlocksLocalize?.aiDefaultContentModel || "gpt-4.1-mini";
const CONTENT_MODEL_OPTIONS = window.EssentialBlocksLocalize?.aiContentModels?.length
    ? window.EssentialBlocksLocalize.aiContentModels
    : [{ value: DEFAULT_CONTENT_MODEL, label: DEFAULT_CONTENT_MODEL }];
const LEGACY_CONTENT_MODELS = window.EssentialBlocksLocalize?.aiLegacyContentModels || {};

// One line per model in the Content generation model dropdown.
const MODEL_DESCRIPTIONS = () => ({
    "gpt-4.1-mini": __("Fast and affordable for everyday writing.", "essential-blocks"),
    "gpt-4.1-nano": __("Fastest and cheapest, for short snippets.", "essential-blocks"),
    "gpt-4.1": __("Best quality for long posts and complex prompts.", "essential-blocks"),
    "gpt-4o-mini": __("Lowest cost for short, simple text.", "essential-blocks"),
    "gpt-4o": __("Strong all-rounder with good speed.", "essential-blocks"),
    "gpt-5-nano": __("Newer model for quick, light tasks.", "essential-blocks"),
    "gpt-5-mini": __("Newer model with a balance of quality and cost.", "essential-blocks"),
    "gpt-5": __("Strong reasoning for detailed, structured content.", "essential-blocks"),
    "gpt-5.5": __("Most capable, highest cost per request.", "essential-blocks"),
});

const ArrowIcon = () => (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M7 17 17 7M7 7h10v10" />
    </svg>
);

const rowIcon = (children) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {children}
    </svg>
);

// lucide file-text / text-cursor-input / type / image-plus.
const FEATURE_ICONS = {
    writePageContent: rowIcon(
        <>
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" />
        </>
    ),
    writeInputFields: rowIcon(
        <>
            <path d="M5 4h1a3 3 0 0 1 3 3 3 3 0 0 1 3-3h1M13 20h-1a3 3 0 0 1-3-3 3 3 0 0 1-3 3H5M5 16H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h1M13 8h7a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-7M9 7v10" />
        </>
    ),
    writeRichtext: rowIcon(
        <>
            <path d="M4 7V4h16v3M9 20h6M12 4v16" />
        </>
    ),
    generateImage: rowIcon(
        <>
            <path d="M16 5h6M19 2v6M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            <circle cx="9" cy="9" r="2" />
        </>
    ),
};

// Map a saved model that is no longer offered to its replacement
const normalizeContentModel = (model) => {
    if (CONTENT_MODEL_OPTIONS.some((option) => option.value === model)) {
        return model;
    }
    return LEGACY_CONTENT_MODELS[model] || DEFAULT_CONTENT_MODEL;
};

// Form values equal? postTypes is the only array in the shape.
const sameSettings = (a, b) => {
    const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    for (const key of keys) {
        const x = a?.[key];
        const y = b?.[key];
        if (Array.isArray(x) || Array.isArray(y)) {
            if (!Array.isArray(x) || !Array.isArray(y) || x.join("\n") !== y.join("\n")) {
                return false;
            }
        } else if (x !== y) {
            return false;
        }
    }
    return true;
};

export default function TabAISuite() {
    const [aiSettings, setAiSettings] = useState({
        writePageContent: true,
        writeRichtext: true,
        writeInputFields: true,
        generateImage: true,
        postTypes: ['all'],
        apiKey: "",
        maxTokens: 1500,
        contentModel: DEFAULT_CONTENT_MODEL,
    });

    // Track if settings have been loaded from the server
    const [settingsLoaded, setSettingsLoaded] = useState(false);

    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState({});
    const [apiKeyError, setApiKeyError] = useState('');
    const [postTypeOptions, setPostTypeOptions] = useState([
        { value: 'all', label: __('All Post Types', 'essential-blocks') }
    ]);

    const filterablePostTypes = useSelect((select) => {
        const postTypes = select("core").getPostTypes({ per_page: -1 });

        if (!postTypes) {
            return []; // Or default value if needed
        }

        const filteredValues = postTypes.filter((item) => (!['attachment', 'docs', 'product'].includes(item.slug)) && item.viewable)
            .map((item) => ({
                label: item.name,
                value: item.slug
            }));

        return filteredValues.length > 0 ? filteredValues : [{ label: "Post", value: "posts" }];
    }, []);

    // Function to load post types
    const loadPostTypes = (inputValue, callback) => {
        const options = [
            { value: 'all', label: __('All Post Types', 'essential-blocks') },
            ...filterablePostTypes
        ];

        setPostTypeOptions(options);
        callback(options.filter(option =>
            option.label.toLowerCase().includes(inputValue.toLowerCase())
        ));
    };

    // eb_write_with_ai comes from the shared cache (fetched once per page).
    const { data: savedAiSettings, loading: aiLoading, setLocal: setCachedAiSettings } =
        useEbOption("eb_write_with_ai");
    const { show } = useToast();
    const [showApiKey, setShowApiKey] = useState(false);
    // Saved key and model; the server validates only when either changes.
    const initialApiKey = useRef("");
    const initialModel = useRef("");
    const [validating, setValidating] = useState(false);
    // Last saved values; the form is dirty while it differs.
    const [savedSnapshot, setSavedSnapshot] = useState(null);
    const [draftRestored, setDraftRestored] = useState(false);

    // Seed the form once the saved settings arrive.
    useEffect(() => {
        if (aiLoading || settingsLoaded) {
            return;
        }
        let data = { ...aiSettings, ...savedAiSettings };

        // Ensure postTypes is always an array
        if (!Array.isArray(data.postTypes)) {
            data.postTypes = ['all'];
        }

        if ('enableAi' in data) {
            const enabled = data.enableAi === true;
            data = { ...data, writePageContent: enabled, writeRichtext: enabled, writeInputFields: enabled };
            delete data.enableAi;
        }

        data.contentModel = normalizeContentModel(data.contentModel);

        initialApiKey.current = data.apiKey || "";
        initialModel.current = data.contentModel || "";
        setSavedSnapshot(data);
        // Edits left via browser Back/Forward earlier in this page session.
        const draft = drafts.get(DRAFT_KEY);
        if (draft && !sameSettings(draft, data)) {
            setAiSettings(draft);
            setDraftRestored(true);
        } else {
            drafts.clear(DRAFT_KEY);
            setAiSettings(data);
        }
        setSettingsLoaded(true);
    }, [aiLoading]);

    const isDirty = settingsLoaded && !!savedSnapshot && !sameSettings(aiSettings, savedSnapshot);

    // Keep unsaved edits if the tab unmounts while dirty (Back/Forward).
    const unmountState = useRef({});
    unmountState.current = { isDirty, aiSettings };
    useEffect(
        () => () => {
            if (unmountState.current.isDirty) {
                drafts.set(DRAFT_KEY, unmountState.current.aiSettings);
            }
        },
        []
    );

    useUnsavedGuard(isDirty, {
        message: __("Your AI Suite changes haven't been saved.", "essential-blocks"),
        onConfirmLeave: () => {
            unmountState.current.isDirty = false;
            drafts.clear(DRAFT_KEY);
        },
    });

    const discardDraft = () => {
        drafts.clear(DRAFT_KEY);
        setDraftRestored(false);
        setApiKeyError("");
        setAiSettings(savedSnapshot);
    };

    // Effect to update post type options when filterablePostTypes changes
    useEffect(() => {
        if (filterablePostTypes && filterablePostTypes.length > 0) {
            const options = [
                { value: 'all', label: __('All Post Types', 'essential-blocks') },
                ...filterablePostTypes
            ];
            setPostTypeOptions(options);
        }
    }, [filterablePostTypes]);

    const allContentEnabled = aiSettings.writePageContent && aiSettings.writeRichtext && aiSettings.writeInputFields;

    const onChangeAllContentSwitch = (value) => {
        setAiSettings({
            ...aiSettings,
            writePageContent: value,
            writeRichtext: value,
            writeInputFields: value,
        });
    };

    const onChangewritePageContent = (value) => {
        setAiSettings({
            ...aiSettings,
            writePageContent: value,
        });
    };

    const onChangewriteRichtext = (value) => {
        setAiSettings({
            ...aiSettings,
            writeRichtext: value,
        });
    };

    const onChangewriteInputFields = (value) => {
        setAiSettings({
            ...aiSettings,
            writeInputFields: value,
        });
    };

    const onChangeGenerateImage = (value) => {
        setAiSettings({
            ...aiSettings,
            generateImage: value,
        });
    };

    const handlePostTypesChange = (selectedOptions) => {
        setAiSettings({
            ...aiSettings,
            postTypes: selectedOptions ? selectedOptions.map(option => option.value) : ['all'],
        });
    };

    const handleApiKeyChange = (event) => {
        // Clear any previous API key error when the user starts typing
        if (apiKeyError) {
            setApiKeyError('');
        }

        setAiSettings({
            ...aiSettings,
            apiKey: event.target.value,
        });
    };

    const handleMaxTokensChange = (event) => {
        setAiSettings({
            ...aiSettings,
            maxTokens: parseInt(event.target.value) || 1200,
        });
    };

    const handleContentModelChange = (value) => {
        setAiSettings({
            ...aiSettings,
            contentModel: value,
        });
    };

    const saveOptionsData = async () => {
        if (isSaving || !isDirty) {
            return;
        }
        setIsSaving(true);
        setSaveMessage({});
        // The server validates the key with OpenAI, which can be slow.
        setValidating(
            (aiSettings.apiKey || "") !== initialApiKey.current ||
            (aiSettings.contentModel || "") !== initialModel.current
        );

        const submitted = aiSettings;
        const res = await saveAiSettings(submitted);
        setIsSaving(false);
        setValidating(false);

        if (res.ok) {
            setCachedAiSettings(submitted);
            initialApiKey.current = submitted.apiKey || "";
            initialModel.current = submitted.contentModel || "";
            setSavedSnapshot(submitted);
            drafts.clear(DRAFT_KEY);
            setDraftRestored(false);
            show({ message: __("Settings saved successfully.", "essential-blocks") });
            return;
        }
        // Check if it's an API key validation error
        let message = __("Error saving settings.", "essential-blocks");
        if (isApiKeyError(res)) {
            const serverMessage = res.data.message || "";
            switch (res.data.error_type) {
                case "network":
                    message = sprintf(
                        /* translators: %s: error returned while contacting OpenAI */
                        __("Could not reach OpenAI to verify the API key (%s). Please try again.", "essential-blocks"),
                        serverMessage
                    );
                    break;
                case "model_unavailable":
                    message = sprintf(
                        /* translators: 1: model name, 2: error returned by OpenAI */
                        __("This API key cannot use the %1$s model. %2$s", "essential-blocks"),
                        res.data.model || submitted.contentModel,
                        serverMessage
                    );
                    break;
                case "api_error":
                    message = serverMessage || __("OpenAI returned an error while verifying the API key.", "essential-blocks");
                    break;
                default:
                    message = __("Incorrect API key provided. Please check and try again.", "essential-blocks");
            }
            if (res.data.error_type === "invalid_key" || !res.data.error_type) {
                setApiKeyError(message);
            }
        }
        setSaveMessage({ type: "error", message });
        show({ type: "error", message });
    };

    // Figma "Write with AI" rows, in design order.
    const featureToggles = [
        {
            key: "writePageContent",
            label: __("Post content", "essential-blocks"),
            description: __("Generate full page content from the post editor.", "essential-blocks"),
            onChange: onChangewritePageContent,
        },
        {
            key: "writeInputFields",
            label: __("Input fields", "essential-blocks"),
            description: __("Fill titles, labels and other block inputs with AI.", "essential-blocks"),
            onChange: onChangewriteInputFields,
        },
        {
            key: "writeRichtext",
            label: __("Text fields", "essential-blocks"),
            description: __("Write and rewrite block text right where you type.", "essential-blocks"),
            onChange: onChangewriteRichtext,
        },
    ];

    const descriptions = MODEL_DESCRIPTIONS();
    const recommendedSuffix = __("(Recommended)", "essential-blocks");
    const modelOptions = CONTENT_MODEL_OPTIONS.map((option) => ({
        value: option.value,
        label: String(option.label).replace(` ${recommendedSuffix}`, "").replace(" (Recommended)", ""),
        badge: option.value === DEFAULT_CONTENT_MODEL ? __("Recommended", "essential-blocks") : undefined,
        description: descriptions[option.value],
    }));
    const currentModel = CONTENT_MODEL_OPTIONS.find((option) => option.value === aiSettings.contentModel);

    const connected = !!savedSnapshot?.apiKey;

    // One switch row: icon tile, title + description, switch.
    const featureRow = ({ key, label, description, onChange }) => (
        <div className="eb-ai-feature" key={key}>
            <span className="eb-ai-feature__icon">{FEATURE_ICONS[key]}</span>
            <div className="eb-ai-feature__text">
                <h4 className="eb-ai-feature__title" id={`eb-ai-${key}`}>{label}</h4>
                <p className="eb-ai-feature__description" id={`eb-ai-${key}-desc`}>{description}</p>
            </div>
            <Toggle
                checked={!!aiSettings?.[key]}
                onChange={onChange}
                labelledBy={`eb-ai-${key}`}
                describedBy={`eb-ai-${key}-desc`}
                disabled={!settingsLoaded}
            />
        </div>
    );

    return (
        <div className="eb-ai-suite">
            <PageHeader
                title={__("AI Suite", "essential-blocks")}
                description={__("Write content and generate images with AI inside the block editor.", "essential-blocks")}
            />

            {draftRestored && isDirty && (
                <Alert
                    tone="warning"
                    className="eb-ai-draft-alert"
                    actions={
                        <Button variant="secondary" size="sm" onClick={discardDraft}>
                            {__("Discard", "essential-blocks")}
                        </Button>
                    }
                >
                    {__("You have unsaved changes from earlier in this session.", "essential-blocks")}
                </Alert>
            )}

            <Section
                id="eb-ai-connection"
                title={__("Connection", "essential-blocks")}
                description={__("Connect your OpenAI account to use AI in the block editor.", "essential-blocks")}
                actions={
                    settingsLoaded && (
                        <Badge
                            tone={connected ? "active" : "pro"}
                            icon={<span className="eb-ai-status-dot" aria-hidden="true" />}
                        >
                            {connected ? __("Connected", "essential-blocks") : __("Not connected", "essential-blocks")}
                        </Badge>
                    )
                }
                className="eb-ai-section"
            >
                <div className="eb-ai-fields">
                    <div className="eb-ai-row">
                        <div className="eb-ai-row__info">
                            <span className="eb-ai-row__title" id="eb-ai-model-label">
                                {__("Content generation model", "essential-blocks")}
                            </span>
                            <p>{__("Larger models write better but cost more per request.", "essential-blocks")}</p>
                        </div>
                        <div className="eb-ai-row__control">
                            <RichSelect
                                id="eb-ai-model"
                                options={modelOptions}
                                value={aiSettings.contentModel}
                                onChange={handleContentModelChange}
                                labelledBy="eb-ai-model-label"
                                buttonLabel={currentModel?.label}
                                disabled={!settingsLoaded}
                            />
                        </div>
                    </div>

                    <div className="eb-ai-row">
                        <div className="eb-ai-row__info">
                            <label className="eb-ai-row__title" htmlFor="eb-ai-api-key">
                                {__("OpenAI API key", "essential-blocks")}
                            </label>
                            <p>{__("Paste your OpenAI key. Stored on your site, never shared.", "essential-blocks")}</p>
                            <a className="eb-ai-row__link" href={EB_LINKS.docs.writeWithAi} target="_blank" rel="noopener noreferrer">
                                {__("How to get an API key", "essential-blocks")}
                                <ArrowIcon />
                                <span className="eb-visually-hidden">{__("(opens in a new tab)", "essential-blocks")}</span>
                            </a>
                        </div>
                        <div className="eb-ai-row__control">
                            <div className="eb-ai-secret">
                                <input
                                    id="eb-ai-api-key"
                                    type={showApiKey ? "text" : "password"}
                                    autoComplete="off"
                                    spellCheck={false}
                                    value={aiSettings.apiKey}
                                    onChange={handleApiKeyChange}
                                    placeholder={__("sk-…", "essential-blocks")}
                                    className={`eb-ai-input ${apiKeyError ? "eb-input-error" : ""}`}
                                    aria-invalid={!!apiKeyError}
                                    aria-describedby={apiKeyError ? "eb-ai-api-key-error" : undefined}
                                />
                                <button
                                    type="button"
                                    className="eb-ai-secret__toggle"
                                    onClick={() => setShowApiKey(!showApiKey)}
                                    aria-label={showApiKey ? __("Hide API key", "essential-blocks") : __("Show API key", "essential-blocks")}
                                    aria-pressed={showApiKey}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                                        {showApiKey ? (
                                            <>
                                                <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49M14.084 14.158a3 3 0 0 1-4.242-4.242" />
                                                <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" />
                                            </>
                                        ) : (
                                            <>
                                                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                                                <circle cx="12" cy="12" r="3" />
                                            </>
                                        )}
                                    </svg>
                                </button>
                            </div>
                            {isSaving && validating && (
                                <span className="eb-ai-row__status" role="status">
                                    <span className="eb-btn__spinner" aria-hidden="true" />
                                    {__("Checking key…", "essential-blocks")}
                                </span>
                            )}
                            {apiKeyError && (
                                <div className="eb-api-key-error" id="eb-ai-api-key-error">
                                    {apiKeyError}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="eb-ai-row">
                        <div className="eb-ai-row__info">
                            <label className="eb-ai-row__title" htmlFor="eb-ai-max-tokens">
                                {__("Max tokens per request", "essential-blocks")}
                            </label>
                            <p>{__("Sets response length. 1,500 tokens ≈ 1,100 words.", "essential-blocks")}</p>
                            <a className="eb-ai-row__link" href="https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them" target="_blank" rel="noopener noreferrer">
                                {__("Learn about tokens", "essential-blocks")}
                                <ArrowIcon />
                                <span className="eb-visually-hidden">{__("(opens in a new tab)", "essential-blocks")}</span>
                            </a>
                        </div>
                        <div className="eb-ai-row__control">
                            <div className="eb-ai-unit">
                                <input
                                    id="eb-ai-max-tokens"
                                    type="number"
                                    className="eb-ai-input"
                                    value={aiSettings.maxTokens}
                                    onChange={handleMaxTokensChange}
                                    min="1"
                                    max="4000"
                                    aria-describedby="eb-ai-max-tokens-unit"
                                />
                                <span className="eb-ai-unit__suffix" id="eb-ai-max-tokens-unit">
                                    {__("tokens", "essential-blocks")}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </Section>

            <Section
                id="eb-ai-features"
                title={__("Features", "essential-blocks")}
                description={__("Choose which AI tools appear in the block editor.", "essential-blocks")}
                className="eb-ai-section"
            >
                <div className="eb-ai-group">
                    <div className="eb-ai-group__header">
                        <div className="eb-ai-group__text">
                            <h3 className="eb-ai-group__title" id="eb-ai-write">{__("Write with AI", "essential-blocks")}</h3>
                            <p className="eb-ai-group__description">
                                {__("Generate and rewrite content with AI inside the block editor.", "essential-blocks")}
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onChangeAllContentSwitch(!allContentEnabled)}
                            disabled={!settingsLoaded}
                            aria-describedby="eb-ai-write"
                        >
                            {allContentEnabled ? __("Turn All Off", "essential-blocks") : __("Enable All", "essential-blocks")}
                        </Button>
                    </div>
                    <div className="eb-ai-group__rows">{featureToggles.map(featureRow)}</div>
                </div>

                <div className="eb-ai-group">
                    {featureRow({
                        key: "generateImage",
                        label: __("Generate AI images", "essential-blocks"),
                        description: __("Create images with AI from any Image control in the editor.", "essential-blocks"),
                        onChange: onChangeGenerateImage,
                    })}
                </div>
            </Section>

            <Section
                id="eb-ai-where"
                title={__("Where", "essential-blocks")}
                description={__("Limit AI writing to the content types you use it for.", "essential-blocks")}
                className="eb-ai-section"
            >
                <div className="eb-ai-fields">
                    <div className="eb-ai-row">
                        <div className="eb-ai-row__info">
                            <span className="eb-ai-row__title" id="eb-ai-post-types">{__("Post types", "essential-blocks")}</span>
                            <p>{__("Use AI writing in posts, pages, and custom post types.", "essential-blocks")}</p>
                        </div>
                        <div className="eb-ai-row__control">
                            <AsyncSelect
                                isMulti
                                cacheOptions
                                aria-labelledby="eb-ai-post-types"
                                defaultOptions={postTypeOptions}
                                loadOptions={loadPostTypes}
                                value={settingsLoaded && postTypeOptions.filter(option =>
                                    aiSettings.postTypes && aiSettings.postTypes.includes(option.value)
                                )}
                                onChange={handlePostTypesChange}
                                placeholder={__("Select post types", "essential-blocks")}
                                className="eb-post-types-select"
                                classNamePrefix="eb-select"
                                isLoading={!settingsLoaded || !filterablePostTypes || filterablePostTypes.length === 0}
                            />
                        </div>
                    </div>
                </div>
            </Section>

            <div className={`eb-ai-actions eb-ai-actions--form${isDirty ? " is-sticky" : ""}`}>
                <span className="eb-ai-actions__dirty" role="status">
                    {isDirty ? __("Unsaved changes", "essential-blocks") : ""}
                </span>
                {saveMessage?.type === "error" && (
                    <span className="eb-save-message error">{saveMessage.message}</span>
                )}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                        discardDraft();
                        setSaveMessage({});
                    }}
                    disabled={!isDirty || isSaving}
                >
                    {__("Reset", "essential-blocks")}
                </Button>
                <Button size="sm" onClick={saveOptionsData} loading={isSaving} disabled={!isDirty || isSaving}>
                    {isSaving && validating && __("Validating key…", "essential-blocks")}
                    {isSaving && !validating && __("Saving…", "essential-blocks")}
                    {!isSaving && __("Save changes", "essential-blocks")}
                </Button>
            </div>
        </div>
    );
}
