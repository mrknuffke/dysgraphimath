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
    },
    "Linear Relationships": {
        title: "Linear Relationships",
        content: [
            { label: "Slope Formula", value: "m = (y₂ - y₁) / (x₂ - x₁)" },
            { label: "Slope-Intercept Form", value: "y = mx + b  (m = slope, b = y-intercept)" },
            { label: "Point-Slope Form", value: "y - y₁ = m(x - x₁)" },
            { label: "Horizontal Line", value: "y = k  (slope = 0)" },
            { label: "Vertical Line", value: "x = k  (slope = undefined)" }
        ]
    },
    "Functions & Volume": {
        title: "Functions & Volume",
        content: [
            { label: "Function Definition", value: "A function has exactly one output for each input. Use the vertical line test on a graph." },
            { label: "Function Notation", value: "f(x) = expression. To evaluate: substitute the input value for x." },
            { label: "Volume of Cylinder", value: "V = πr²h" },
            { label: "Volume of Cone", value: "V = (1/3)πr²h" },
            { label: "Relationship", value: "A cone with the same base and height as a cylinder has 1/3 the volume." }
        ]
    },
    "Triangle Properties": {
        title: "Triangle Properties & Theorems",
        content: [
            { label: "Triangle Inequality", value: "The sum of any two sides must be greater than the third side" },
            { label: "Triangle Angle Sum", value: "The sum of angles in a triangle equals 180°" },
            { label: "Congruence Theorems", value: "SSS, SAS, ASA, AAS prove triangles congruent" },
            { label: "Similar Triangles", value: "AA, SAS~, SSS~ prove triangles similar" },
            { label: "Larger angle ↔ Longer side", value: "In any triangle, the longest side is opposite the largest angle" }
        ]
    },
    "Similarity & Dilations": {
        title: "Similarity & Dilations",
        content: [
            { label: "Dilation", value: "Multiply all lengths by scale factor k from center point" },
            { label: "Scale Factor", value: "k = (image length) / (original length)" },
            { label: "Similar Figures", value: "Same shape, proportional sides, equal corresponding angles" },
            { label: "AA Similarity", value: "If two angles match, triangles are similar" },
            { label: "Proportional Sides", value: "If △ABC ~ △DEF, then AB/DE = BC/EF = AC/DF" }
        ]
    },
    "Right Triangle Trigonometry": {
        title: "Right Triangle Trigonometry",
        content: [
            { label: "SOH-CAH-TOA", value: "sin = opp/hyp, cos = adj/hyp, tan = opp/adj" },
            { label: "45-45-90 Triangle", value: "Sides in ratio 1 : 1 : √2" },
            { label: "30-60-90 Triangle", value: "Sides in ratio 1 : √3 : 2" },
            { label: "Pythagorean Theorem", value: "a² + b² = c²" },
            { label: "Inverse Trig", value: "sin⁻¹(x), cos⁻¹(x), tan⁻¹(x) find angle from ratio" },
            { label: "Complementary Angles", value: "sin(θ) = cos(90° - θ)" }
        ]
    },
    "Quadratic Functions": {
        title: "Quadratic Functions",
        content: [
            { label: "Standard Form", value: "f(x) = ax² + bx + c" },
            { label: "Factored Form", value: "f(x) = a(x - p)(x - q)  where p, q are x-intercepts" },
            { label: "Vertex Form", value: "f(x) = a(x - h)² + k  where (h, k) is the vertex" },
            { label: "Axis of Symmetry", value: "x = h  (in vertex form) or  x = -b/(2a)  (in standard form)" },
            { label: "Parabola Direction", value: "If a > 0, opens up; if a < 0, opens down" },
            { label: "Zero Product Property", value: "If ab = 0, then a = 0 or b = 0" }
        ]
    },
    "Quadratic Equations & Solving": {
        title: "Solving Quadratic Equations",
        content: [
            { label: "Quadratic Formula", value: "x = (-b ± √(b² - 4ac)) / (2a)" },
            { label: "Discriminant", value: "b² - 4ac determines number of solutions" },
            { label: "Factoring", value: "Factor then use Zero Product Property" },
            { label: "Completing the Square", value: "Rewrite as (x - h)² = k, then solve for x" },
            { label: "Square Root Method", value: "If x² = k, then x = ±√k" }
        ]
    },
    "Complex Numbers": {
        title: "Complex Numbers & Rational Exponents",
        content: [
            { label: "Imaginary Unit", value: "i = √(-1), so i² = -1" },
            { label: "Complex Number Form", value: "a + bi  where a is real part, b is imaginary part" },
            { label: "Addition/Subtraction", value: "(a + bi) ± (c + di) = (a ± c) + (b ± d)i" },
            { label: "Multiplication", value: "Distribute and use i² = -1 to simplify" },
            { label: "Conjugate", value: "The conjugate of a + bi is a - bi" },
            { label: "Rational Exponents", value: "a^(m/n) = (ⁿ√a)^m = ⁿ√(a^m)" },
            { label: "Example", value: "8^(2/3) = (³√8)² = 2² = 4" }
        ]
    },
    "Sequences": {
        title: "Arithmetic & Geometric Sequences",
        content: [
            { label: "Arithmetic Sequence", value: "a, a+d, a+2d, a+3d, ...  (constant difference d)" },
            { label: "Arithmetic nth Term", value: "aₙ = a₁ + (n-1)d  where a₁ is first term, d is common difference" },
            { label: "Geometric Sequence", value: "a, ar, ar², ar³, ...  (constant ratio r)" },
            { label: "Geometric nth Term", value: "aₙ = a₁ × r^(n-1)  where a₁ is first term, r is common ratio" },
            { label: "Finding d", value: "d = a₂ - a₁  (difference between consecutive terms)" },
            { label: "Finding r", value: "r = a₂/a₁  (ratio of consecutive terms)" }
        ]
    },
    "Linear Functions & Equations": {
        title: "Linear Functions & Equations",
        content: [
            { label: "Slope-Intercept Form", value: "y = mx + b  where m is slope, b is y-intercept" },
            { label: "Slope Formula", value: "m = (y₂ - y₁)/(x₂ - x₁)  (rise over run)" },
            { label: "Point-Slope Form", value: "y - y₁ = m(x - x₁)" },
            { label: "Standard Form", value: "Ax + By = C" },
            { label: "Horizontal Line", value: "y = k  (slope = 0)" },
            { label: "Vertical Line", value: "x = h  (undefined slope)" },
            { label: "Solving Multi-Step", value: "Distribute → Combine like terms → Isolate variable" },
            { label: "Variables on Both Sides", value: "Move variables to one side, constants to the other" }
        ]
    },
    "Systems of Equations": {
        title: "Systems of Linear Equations",
        content: [
            { label: "Substitution Method", value: "Solve one equation for a variable, substitute into other equation" },
            { label: "Elimination Method", value: "Add or subtract equations to eliminate one variable" },
            { label: "Graphing Method", value: "Graph both lines, solution is intersection point" },
            { label: "One Solution", value: "Lines intersect at one point (different slopes)" },
            { label: "No Solution", value: "Lines are parallel (same slope, different y-intercepts)" },
            { label: "Infinite Solutions", value: "Lines are identical (same slope, same y-intercept)" }
        ]
    },
    "Coordinate Geometry": {
        title: "Coordinate Geometry",
        content: [
            { label: "Distance Formula", value: "d = √[(x₂-x₁)² + (y₂-y₁)²]" },
            { label: "Midpoint Formula", value: "M = ((x₁+x₂)/2, (y₁+y₂)/2)" },
            { label: "Translation", value: "(x, y) → (x+a, y+b)  shifts right a, up b" },
            { label: "Reflection over x-axis", value: "(x, y) → (x, -y)" },
            { label: "Reflection over y-axis", value: "(x, y) → (-x, y)" },
            { label: "90° Rotation (CCW)", value: "(x, y) → (-y, x)  around origin" },
            { label: "180° Rotation", value: "(x, y) → (-x, -y)  around origin" }
        ]
    },
    "Two-Variable Statistics": {
        title: "Two-Variable Statistics",
        content: [
            { label: "Scatter Plot", value: "Graph of ordered pairs (x, y) showing relationship" },
            { label: "Positive Association", value: "As x increases, y tends to increase" },
            { label: "Negative Association", value: "As x increases, y tends to decrease" },
            { label: "No Association", value: "No clear pattern between x and y" },
            { label: "Line of Best Fit", value: "Line that best approximates the linear relationship in data" },
            { label: "Correlation", value: "Strength and direction of linear relationship (-1 to 1)" },
            { label: "Strong Correlation", value: "Points cluster tightly around line (|r| close to 1)" },
            { label: "Weak Correlation", value: "Points scattered loosely (|r| close to 0)" },
            { label: "Outlier", value: "Data point that doesn't fit the general pattern" }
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

    // Fuzzy match logic (case-insensitive)
    const topicLower = topic.toLowerCase();
    const subtopicLower = subtopic.toLowerCase();

    // IM-1 specific routing
    if (topicLower.includes("integrated math i") && !topicLower.includes("integrated math ii")) {
        if (subtopicLower.includes("arithmetic sequence") || subtopicLower.includes("geometric sequence") || subtopicLower.includes("sequence")) {
            return referenceData["Sequences"];
        }
        if (subtopicLower.includes("slope") || subtopicLower.includes("intercept") || subtopicLower.includes("linear") && subtopicLower.includes("function")) {
            return referenceData["Linear Functions & Equations"];
        }
        if (subtopicLower.includes("system") || subtopicLower.includes("substitution") || subtopicLower.includes("elimination")) {
            return referenceData["Systems of Equations"];
        }
        if (subtopicLower.includes("distance") || subtopicLower.includes("midpoint") || subtopicLower.includes("transform") || subtopicLower.includes("rotation") || subtopicLower.includes("reflection") || subtopicLower.includes("translation")) {
            return referenceData["Coordinate Geometry"];
        }
        if (subtopicLower.includes("scatter") || subtopicLower.includes("correlation") || subtopicLower.includes("bivariate") || subtopicLower.includes("two-way") || subtopicLower.includes("line of best fit")) {
            return referenceData["Two-Variable Statistics"];
        }
        if (subtopicLower.includes("quadratic")) {
            if (subtopicLower.includes("solving") || subtopicLower.includes("factor") || subtopicLower.includes("formula")) {
                return referenceData["Quadratic Equations & Solving"];
            }
            return referenceData["Quadratic Functions"];
        }
        if (subtopicLower.includes("congruence") || subtopicLower.includes("triangle")) {
            return referenceData["Triangle Properties"];
        }
    }

    if (topicLower.includes("integrated math ii") || topicLower.includes("im-2") || topicLower.includes("im2") || topicLower.includes("im 2")) {
        // IM-2 specific topics
        if (subtopicLower.includes("triangle inequality") || subtopicLower.includes("triangle congruence") || subtopicLower.includes("triangle angle") || subtopicLower.includes("triangle") && subtopicLower.includes("proof")) {
            return referenceData["Triangle Properties"];
        }
        if (subtopicLower.includes("dilation") || subtopicLower.includes("similar") || subtopicLower.includes("scale")) {
            return referenceData["Similarity & Dilations"];
        }
        if (subtopicLower.includes("trig") || subtopicLower.includes("soh") || subtopicLower.includes("cah") || subtopicLower.includes("toa") || subtopicLower.includes("special right") || subtopicLower.includes("inverse trig") || subtopicLower.includes("30-60-90") || subtopicLower.includes("45-45-90")) {
            return referenceData["Right Triangle Trigonometry"];
        }
        if (subtopicLower.includes("form conversion") || subtopicLower.includes("vertex form") || subtopicLower.includes("expand") || subtopicLower.includes("graphing quadratic") || (subtopicLower.includes("quadratic") && subtopicLower.includes("function"))) {
            return referenceData["Quadratic Functions"];
        }
        if ((subtopicLower.includes("solving") && subtopicLower.includes("quadratic")) || (subtopicLower.includes("factor") && subtopicLower.includes("quadratic")) || subtopicLower.includes("quadratic formula") || subtopicLower.includes("zero product")) {
            return referenceData["Quadratic Equations & Solving"];
        }
        if (subtopicLower.includes("complex") || subtopicLower.includes("rational exponent") || subtopicLower.includes("imaginary")) {
            return referenceData["Complex Numbers"];
        }
    }

    if (topic.includes("Quadratic") || subtopic.includes("Quadratic")) {
        if (subtopic.includes("Solving") || subtopic.includes("Factor") || subtopic.includes("Formula")) {
            return referenceData["Quadratic Equations & Solving"];
        }
        return referenceData["Quadratic Functions"];
    }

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

    // Unit 3 – Linear Relationships
    if (
        subtopic.includes("Slope") ||
        subtopic.includes("Intercept") ||
        subtopic.includes("Equation from Two Points") ||
        subtopic.includes("Horizontal & Vertical") ||
        topic.includes("Linear Rel")
    ) return referenceData["Linear Relationships"];

    // Unit 5 – Functions & Volume
    if (
        subtopic.includes("Is It a Function") ||
        subtopic.includes("Function Evaluation") ||
        subtopic.includes("Linear vs. Non-Linear") ||
        subtopic.includes("Volume of Cyl") ||
        subtopic.includes("Volume of Cone") ||
        subtopic.includes("Cone") ||
        subtopic.includes("Cylinder")
    ) return referenceData["Functions & Volume"];

    return referenceData["General"];
};
