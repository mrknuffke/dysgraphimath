export const referenceData = {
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

    // Fuzzy match logic could go here
    if (topic.includes("Quadratic")) return referenceData["Quadratic Equations"];
    if (topic.includes("Geometry")) return referenceData["Geometry"];

    return referenceData["General"];
};
