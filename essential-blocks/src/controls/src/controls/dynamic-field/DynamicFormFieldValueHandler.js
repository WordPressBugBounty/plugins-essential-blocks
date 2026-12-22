
/**
 * WordPress dependencies
 */
import { useEffect, useState } from "@wordpress/element";
import { applyFilters } from "@wordpress/hooks";
import { decodeEntities } from "@wordpress/html-entities";

export default function DynamicFormFieldValueHandler(props) {
    const {
        type,
        fieldName,
        defaultValue,
        options,
        dynamicValue,
        dynamicOptions,
        dynamicOptionType,
        dynamicValueLoader,
        setAttributes
    } = props
    const [content, setContent] = useState("")

    useEffect(() => {
        applyFilters(
            'essential_blocks_dynamic_select_value_handle',
            content,
            setContent,
            type,
            fieldName,
            defaultValue,
            options,
            dynamicValue,
            dynamicOptions,
            dynamicOptionType,
            dynamicValueLoader,
            setAttributes
        );

        const list = Array.isArray(options) ? options : [];
        // Option names were rendered as HTML before; decode entities so text
        // such as "&amp;" still reads as "&".
        const label = (option) => decodeEntities(String(option?.name ?? ''));
        let output = null;
        if (type === 'select') {
            output = (
                <select
                    key={defaultValue}
                    id={fieldName}
                    name={fieldName}
                    className="eb-field-input"
                    defaultValue={defaultValue}
                >
                    {list.map((option, index) => (
                        <option key={index} value={option.value}>
                            {label(option)}
                        </option>
                    ))}
                </select>
            );
        } else if (type === 'radio' || type === 'checkbox') {
            output = list.map((option, index) => (
                <div key={index} className={`eb-${type}-inputarea`}>
                    <label htmlFor={option.value}>
                        <input
                            id={option.value}
                            name={fieldName}
                            value={option.value}
                            type={type}
                        />
                        {label(option)}
                    </label>
                </div>
            ));
        }

        setContent(<div>{output}</div>)
    }, [dynamicOptionType, dynamicValue, options])
    return content;
}
