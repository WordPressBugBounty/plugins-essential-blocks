const DEFAULT_GRADIENT = `linear-gradient(45deg,#7967ff,#c277f2)`;

// Parses the gradient color string
export const parseGradientColor = (gradientColor = DEFAULT_GRADIENT) => {
    // Only a real `linear-gradient(` / `radial-gradient(` can be read back. A
    // bare value such as the `var(--eb-gradient-background-color)` default of
    // Number Counter and Notice starts from the default gradient instead of
    // reading "adient" out of the variable name and `undefined` as a color.
    const typeMatch =
        typeof gradientColor === "string" &&
        gradientColor.match(/\b(linear|radial)-gradient\(/i);
    if (!typeMatch) {
        return parseGradientColor(DEFAULT_GRADIENT);
    }
    const gradientType = typeMatch[1].toLowerCase();

    let angle = 45,
        colorOnePosition = 0,
        colorTwoPosition = 100,
        radialShape = "ellipse",
        radialX = 50,
        radialY = 50;
    const [colorOne, colorTwo] = gradientColor.match(
        /\#[a-f\d]{3,8}|rgba?\([\d\,\.]{3,16}\)|var\([\w\d\-]+\)/gi
    ) || ["rgba(0,0,0,1)", "rgba(0,0,0,1)"];
    if (gradientType == "linear") {
        angle = (gradientColor.match(/\d{1,3}(?=deg)/i) || [45])[0];
        [colorOnePosition, colorTwoPosition] = gradientColor.match(
            /\d{1,3}(?=\%)/gi
        ) || ["0", "100"];
    } else {
        radialShape = (gradientColor.match(/\w+(?= at)/i) || ["circle"])[0];

        const pcents = gradientColor.match(/\d{1,3}(?=\%)/gi) || [
            "50",
            "50",
            "18",
            "82",
        ];

        radialX = pcents[0];
        radialY = pcents[1];
        colorOnePosition = pcents[2];
        colorTwoPosition = pcents[3];
    }
    return {
        gradientType,
        angle: parseInt(angle),
        colorOne,
        colorTwo,
        colorOnePosition: parseInt(colorOnePosition),
        colorTwoPosition: parseInt(colorTwoPosition),
        radialShape,
        radialX: parseInt(radialX),
        radialY: parseInt(radialY),
    };
};
