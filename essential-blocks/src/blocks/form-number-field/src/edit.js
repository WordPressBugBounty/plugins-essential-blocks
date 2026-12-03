/**
 * WordPress dependencies
 */
import isEqual from "lodash/isEqual";
import { __ } from "@wordpress/i18n";
import { useEffect, memo } from "@wordpress/element";
import { select } from "@wordpress/data";
/**
 * Internal dependencies
 */
import {
    EBDisplayIconEdit,
    DynamicInputValueHandler,
    BlockProps,
    withBlockContext,
    filterBlocksByName,
    getBlockParentClientId,
} from "@essential-blocks/controls";
import Inspector from "./inspector";
import Style from "./style";
import defaultAttributes from "./attributes";

const Edit = (props) => {
    const { attributes, setAttributes, isSelected, clientId, name } = props;
    const {
        blockId,
        classHook,
        showLabel,
        labelText,
        fieldName,
        defaultValue,
        placeholderText,
        isRequired,
        validationMessage,
        validationRules,
        numberValidationMessage,
        isIcon,
        icon,
        formStyle,
        minNumber,
        maxNumber,
        minNumberValidationMessage,
        maxNumberValidationMessage,
        numberLengthValidationMessage,
        numberValidationType,
        numberLength,
    } = attributes;

    // you must declare this variable
    const enhancedProps = {
        ...props,
        blockPrefix: "eb-number-field",
        rootClass: "eb-guten-block-main-parent-wrapper eb-form-field",
        style: <Style {...props} />,
    };

    useEffect(() => {
        const parentClientId = getBlockParentClientId(
            clientId,
            "essential-blocks/form",
        );

        const getParentBlock =
            select("core/block-editor").getBlock(parentClientId);
        const getParentBlockId = getParentBlock?.attributes?.blockId;
        const parentIconColor = getParentBlock?.attributes?.inputIconColor;
        const parentBlockIconSize =
            getParentBlock?.attributes?.inputIconSizeRange;
        const parentBlockPaddingLeft =
            getParentBlock?.attributes?.fieldsPaddingLeft;
        const parentBlockPaddingUnit =
            getParentBlock?.attributes?.fieldsPaddingUnit;
        if (getParentBlockId)
            setAttributes({
                parentBlockId: getParentBlockId,
                parentBlockPaddingLeft,
                parentBlockPaddingUnit,
                parentBlockIconSize,
                parentIconColor,
            });

        const getFormStyle = getParentBlock?.attributes?.formStyle;
        if (getFormStyle) setAttributes({ formStyle: getFormStyle });

        //Handle as per parent settings
        const isBlockJustInserted =
            select("core/block-editor").wasBlockJustInserted(clientId);
        // A pasted or duplicated field is "just inserted" too, but it already
        // carries its saved settings and a blockId; only a brand-new field
        // (no blockId yet) takes the form's defaults (#685).
        const isNewField = isBlockJustInserted && !blockId;
        const getFormLabel = getParentBlock?.attributes?.showLabel;
        const getFormIcon = getParentBlock?.attributes?.showInputIcon;
        if (
            isNewField &&
            typeof getFormLabel !== "undefined" &&
            typeof getFormIcon !== "undefined"
        ) {
            setAttributes({
                showLabel: getFormLabel,
                isIcon: getFormIcon,
            });
        }

        //Hanlde Field Name
        if (isNewField) {
            if (parentClientId) {
                const parentAllChildBlocks =
                    select("core/block-editor").getBlocksByClientId(
                        parentClientId,
                    );
                const filteredBlocks = filterBlocksByName(
                    parentAllChildBlocks,
                    name,
                );
                const currentBlockIndex = filteredBlocks.indexOf(clientId);
                if (currentBlockIndex !== -1) {
                    if (filteredBlocks.length === 1) {
                        setAttributes({ fieldName: `number-field` });
                    } else {
                        setAttributes({
                            fieldName: `number-field-${currentBlockIndex + 1}`,
                        });
                    }
                }
            }
        }
        else if (isBlockJustInserted && blockId) {
            // Pasted / duplicated: keep options, labels and defaults; only make
            // the field name unique when a sibling field already uses it.
            const parentId = getBlockParentClientId(clientId, "essential-blocks/form");
            if (parentId && fieldName) {
                const editor = select("core/block-editor");
                const siblings = filterBlocksByName(editor.getBlocksByClientId(parentId), name)
                    .filter((id) => id !== clientId)
                    .map((id) => editor.getBlockAttributes(id)?.fieldName);
                if (siblings.includes(fieldName)) {
                    let n = 2;
                    while (siblings.includes(`${fieldName}-${n}`)) n++;
                    setAttributes({ fieldName: `${fieldName}-${n}` });
                }
            }
        }
    }, []);

    //UseEffect for set Validation rules
    useEffect(() => {
        const rules = {
            [fieldName]: {
                isRequired: {
                    status: isRequired,
                    message: validationMessage,
                },
                isNumber: {
                    message: numberValidationMessage,
                },
                ...(numberValidationType === "minmax" && {
                    isMinNumber: {
                        value: minNumber,
                        message: minNumberValidationMessage,
                    },
                }),
                ...(numberValidationType === "minmax" && {
                    isMaxNumber: {
                        value: maxNumber,
                        message: maxNumberValidationMessage,
                    },
                }),
                ...(numberValidationType === "length" && numberLength && {
                    isNumberLength: {
                        value: numberLength,
                        message: numberLengthValidationMessage,
                    },
                }),
            },
        };
        // A fresh object is a new value: only set it when the rules changed,
        // so opening a saved post doesn't mark it as changed.
        if (!isEqual(attributes.validationRules, rules)) {
            setAttributes({ validationRules: rules });
        }
    }, [
        isRequired,
        fieldName,
        validationMessage,
        numberValidationType,
        minNumberValidationMessage,
        maxNumberValidationMessage,
        numberLengthValidationMessage,
        numberLength,
    ]);

    return (
        <>
            {isSelected && (
                <Inspector
                    clientId={clientId}
                    attributes={attributes}
                    setAttributes={setAttributes}
                />
            )}
            <BlockProps.Edit {...enhancedProps}>
                <div
                    className={`eb-parent-wrapper eb-parent-${blockId} ${classHook}`}
                >
                    <div
                        className={`${blockId} eb-number-field-wrapper eb-field-wrapper`}
                    >
                        {showLabel && formStyle != "form-style-modern" && (
                            <>
                                <label htmlFor={fieldName}>
                                    <DynamicInputValueHandler
                                        value={labelText}
                                        onChange={(labelText) =>
                                            setAttributes({ labelText })
                                        }
                                        readOnly={true}
                                    />{" "}
                                    {isRequired && (
                                        <span className="eb-required">*</span>
                                    )}
                                </label>
                            </>
                        )}

                        <div className="eb-field-input-wrap">
                            {isIcon && icon && (
                                <EBDisplayIconEdit
                                    icon={icon}
                                    className={"eb-input-icon"}
                                />
                            )}
                            <input
                                type="number"
                                id={fieldName}
                                name={fieldName}
                                className={"eb-field-input"}
                                value={defaultValue}
                                placeholder={placeholderText}
                                required={isRequired}
                                {...(typeof minNumber !== "undefined"
                                    ? { min: minNumber }
                                    : {})}
                                {...(typeof maxNumber !== "undefined"
                                    ? { max: maxNumber }
                                    : {})}
                            />
                            {formStyle == "form-style-modern" && (
                                <>
                                    <label htmlFor={fieldName}>
                                        {labelText}{" "}
                                        {isRequired && (
                                            <span className="eb-required">
                                                *
                                            </span>
                                        )}
                                    </label>
                                </>
                            )}
                        </div>

                        {isRequired && (
                            <>
                                <div
                                    className={`eb-form-validation eb-validate-${fieldName}`}
                                >
                                    {validationMessage}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </BlockProps.Edit>
        </>
    );
};

export default memo(withBlockContext(defaultAttributes)(Edit));
