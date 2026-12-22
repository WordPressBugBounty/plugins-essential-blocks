import { useEffect, useState } from "@wordpress/element";
import { useInstanceId } from "@wordpress/compose";

/**
 * Two-option radio switch.
 *
 * Pass `value` to control it from saved data, or `defaultSelected` (an
 * option object) to let it keep its own selection. `onChange` fires only
 * when the user picks an option, never on mount.
 */
const ToggleButton = ({ options, onChange, defaultSelected, value }) => {
	const isControlled = value !== undefined;
	const [ownValue, setOwnValue] = useState(
		(defaultSelected || options[0])?.value
	);
	const defaultValue = defaultSelected?.value;

	useEffect(() => {
		if (defaultSelected) {
			setOwnValue(defaultValue);
		}
	}, [defaultValue]);

	const name = useInstanceId(ToggleButton, "eb-toggle-button");
	const current = isControlled ? value : ownValue;

	const select = (option) => {
		setOwnValue(option.value);
		if (option.value !== current) {
			onChange(option.value);
		}
	};

	return (
		<div className="eb-switch-control">
			{options.map((option, index) => (
				<label
					key={index}
				>
					<input
						type="radio"
						name={name}
						value={String(option.value)}
						checked={current === option.value}
						onChange={() => select(option)}
					/>
					<span
						style={{
							color:
								current === option.value
									? "white"
									: "black",
						}}>
						{option.label}
					</span>
				</label>
			))}
			<span
				className="slideBg"
				style={{
					backgroundColor: "#551ef7",
					transform:
						current === options[0]?.value
							? "translateX(0)"
							: "translateX(100%)",
				}}
			/>
		</div>
	);
};

export default ToggleButton;
