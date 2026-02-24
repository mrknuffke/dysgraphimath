export const referenceData = {
    "Exponents & Scientific Notation": {
        title: "Exponents & Scientific Notation",
        content: [
            { label: "Product Rule", value: "aᵐ × aⁿ = aᵐ⁺ⁿ  (same base → add exponents)" },
            { label: "Quotient Rule", value: "aᵐ ÷ aⁿ = aᵐ⁻ⁿ  (same base → subtract exponents)" },
            { label: "Power of a Power", value: "(aᵐ)ⁿ = aᵐˣⁿ  (multiply the exponents)" },
            { label: "Power of a Product", value: "(ab)ⁿ = aⁿ × bⁿ  (distribute the exponent)" },
            { label: "Zero Exponent", value: "a⁰ = 1  (any non-zero base to the 0 power equals 1)" },
            { label: "Negative Exponent", value: "a⁻ⁿ = 1 / aⁿ  (flip to make exponent positive)" },
            { label: "Scientific Notation Form", value: "a × 10ⁿ  where 1 ≤ a < 10 and n is an integer" },
            { label: "Multiply in Sci. Notation", value: "(a × 10ᵐ)(b × 10ⁿ) = (a × b) × 10ᵐ⁺ⁿ  — normalize if needed" },
            { label: "Divide in Sci. Notation", value: "(a × 10ᵐ) ÷ (b × 10ⁿ) = (a ÷ b) × 10ᵐ⁻ⁿ  — normalize if needed" },
            { label: "Add/Subtract in Sci. Notation", value: "Make exponents equal first, then add/subtract coefficients" }
        ]
    },
    "General": {
        title: "General Math Support",
        content: [
            { label: "Order of Operations", value: "PEMDAS: Parentheses, Exponents, Multiply/Divide, Add/Subtract" },
            { label: "Integer Rules", value: "Same signs add/keep. Different signs subtract. Multiply same = positive." }
        ]
    },
    "Linear Equations": {
        title: "Linear Equations",
        content: [
            { label: "Slope-Intercept Form", value: "y = mx + b" },
            { label: "Slope Formula", value: "m = (y2 - y1) / (x2 - x1)" },
            { label: "Point-Slope Form", value: "y - y1 = m(x - x1)" },
            { label: "Standard Form", value: "Ax + By = C" }
        ]
    },
    "Geometry": {
        title: "Geometry Formulas",
        content: [
            { label: "Area of Rectangle", value: "A = l × w" },
            { label: "Area of Triangle", value: "A = ½ × b × h" },
            { label: "Area of Circle", value: "A = πr²" },
            { label: "Circumference", value: "C = 2πr or C = πd" },
            { label: "Pythagorean Theorem", value: "a² + b² = c²" }
        ]
    },
    "Quadratic Equations": {
        title: "Quadratics",
        content: [
            { label: "Quadratic Formula", value: "x = (-b ± √(b² - 4ac)) / 2a" },
            { label: "Vertex Form", value: "y = a(x - h)² + k" },
            { label: "Standard Form", value: "y = ax² + bx + c" }
        ]
    }
};

export const getReferencesForProblem = (problem) => {
    if (!problem) return referenceData["General"];

    // Check for exact match or generic fallback
    const topic = problem.topic || "";
    const subtopic = problem.subtopic || "";

    if (referenceData[topic]) return referenceData[topic];
    if (referenceData[subtopic]) return referenceData[subtopic];

    // Fuzzy match logic
    if (topic.includes("Quadratic")) return referenceData["Quadratic Equations"];
    if (topic.includes("Geometry")) return referenceData["Geometry"];
    if (
        subtopic.includes("Exponent") ||
        subtopic.includes("Scientific") ||
        subtopic.includes("Product Rule") ||
        subtopic.includes("Quotient Rule") ||
        subtopic.includes("Power of a Power") ||
        subtopic.includes("Rational Bases") ||
        subtopic.includes("Combining Bases") ||
        subtopic.includes("Negative Exponent") ||
        subtopic.includes("Zero and Negative")
    ) return referenceData["Exponents & Scientific Notation"];

    return referenceData["General"];
};
