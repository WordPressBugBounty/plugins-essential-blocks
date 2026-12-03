const ResetControl = ({ onReset, isDefault = false, children }) => {
	return (
		<div className="eb-range-controller-container">
			{children}
			<button
				className={`eb-range-reset-button${isDefault ? " eb-reset-is-default" : ""}`}
				onClick={onReset}
			>
				<span className="dashicon dashicons dashicons-image-rotate"></span>
			</button>
		</div>
	);
};

export default ResetControl;
