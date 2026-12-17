/**
 * WordPress dependencies
 */
import { useEffect, useRef, useState } from "@wordpress/element";

/**
 * Internal dependencies
 */
import Badge from "./Badge";

const ChevronIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="m6 9 6 6 6-6" />
    </svg>
);

const CheckIcon = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M20 6 9 17l-5-5" />
    </svg>
);

/**
 * Dropdown (button + listbox) whose options carry a name, an optional
 * badge and a one-line description, which a native select can't show.
 * Used by Settings › Breakpoint preset and AI Suite › Content model.
 *
 * @param {Object}   props
 * @param {string}   props.id          Base id for the button and list.
 * @param {Array}    props.options     { value, label, description?, badge? }.
 * @param {string}   props.value       Selected value.
 * @param {Function} props.onChange    ( value ) => void.
 * @param {string}   props.labelledBy  Id of the visible label.
 * @param {boolean=} props.disabled
 * @param {string=}  props.buttonLabel Text on the closed button (default: option label).
 * @return {JSX.Element} Dropdown.
 */
export default function RichSelect({ id, options, value, onChange, labelledBy, disabled, buttonLabel }) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const root = useRef(null);
    const button = useRef(null);
    const list = useRef(null);
    const listId = `${id}-list`;
    const valueId = `${id}-value`;
    const current = options.find((option) => option.value === value) || options[0];

    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const onDown = (event) => {
            if (!root.current?.contains(event.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", onDown);
        list.current?.focus();
        return () => document.removeEventListener("mousedown", onDown);
    }, [open]);

    const openList = () => {
        setActive(Math.max(options.findIndex((option) => option.value === value), 0));
        setOpen(true);
    };

    const choose = (index) => {
        onChange(options[index].value);
        setOpen(false);
        button.current?.focus();
    };

    const onButtonKeyDown = (event) => {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            openList();
        }
    };

    const onListKeyDown = (event) => {
        const last = options.length - 1;
        if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((index) => Math.min(index + 1, last));
        } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((index) => Math.max(index - 1, 0));
        } else if (event.key === "Home") {
            event.preventDefault();
            setActive(0);
        } else if (event.key === "End") {
            event.preventDefault();
            setActive(last);
        } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            choose(active);
        } else if (event.key === "Escape" || event.key === "Tab") {
            if (event.key === "Escape") {
                event.preventDefault();
                button.current?.focus();
            }
            setOpen(false);
        }
    };

    return (
        <div className="eb-rich-select" ref={root}>
            <button
                ref={button}
                type="button"
                className="eb-rich-select__button"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-labelledby={`${labelledBy} ${valueId}`}
                disabled={disabled}
                onClick={() => (open ? setOpen(false) : openList())}
                onKeyDown={onButtonKeyDown}
            >
                <span id={valueId}>{buttonLabel || current?.label}</span>
                <ChevronIcon />
            </button>
            {open && (
                <ul
                    ref={list}
                    id={listId}
                    className="eb-rich-select__list"
                    role="listbox"
                    tabIndex={-1}
                    aria-labelledby={labelledBy}
                    aria-activedescendant={`${id}-${options[active]?.value}`}
                    onKeyDown={onListKeyDown}
                >
                    {options.map((option, index) => {
                        const selected = option.value === value;
                        return (
                            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                            <li
                                key={option.value}
                                id={`${id}-${option.value}`}
                                role="option"
                                aria-selected={selected}
                                className={`eb-rich-select__option${index === active ? " is-active" : ""}`}
                                onMouseEnter={() => setActive(index)}
                                onClick={() => choose(index)}
                            >
                                <span className="eb-rich-select__text">
                                    <span className="eb-rich-select__name">
                                        {option.label}
                                        {option.badge && <Badge tone="popular">{option.badge}</Badge>}
                                    </span>
                                    {option.description && (
                                        <span className="eb-rich-select__desc">{option.description}</span>
                                    )}
                                </span>
                                {selected && <CheckIcon />}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

