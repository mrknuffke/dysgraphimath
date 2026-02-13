// Utilities for random number generation
const cleanRandom = () => Math.random();
const randomInt = (min, max) => Math.floor(cleanRandom() * (max - min + 1)) + min;
const randomChoice = (arr) => arr[randomInt(0, arr.length - 1)];

const generateCoefficient = (includeOne = false) => {
    let c = randomInt(-9, 9);
    while (c === 0 || (!includeOne && (c === 1 || c === -1))) {
        c = randomInt(-9, 9);
    }
    return c;
};

// ==========================================
// COURSE: GRADE 6
// ==========================================

const generateArithmetic = () => {
    // 6.NS.B: Compute fluently with multi-digit numbers
    const ops = ['+', '-', '*', '/'];
    const op = randomChoice(ops);
    let a, b, q, ans;

    switch (op) {
        case '+':
            a = randomInt(10, 999);
            b = randomInt(10, 999);
            ans = a + b;
            q = `${a} + ${b}`;
            break;
        case '-':
            a = randomInt(50, 999);
            b = randomInt(10, a);
            ans = a - b;
            q = `${a} - ${b}`;
            break;
        case '*':
            a = randomInt(2, 20);
            b = randomInt(10, 100);
            ans = a * b;
            q = `${a} × ${b}`;
            break;
        case '/':
            b = randomInt(2, 12);
            ans = randomInt(10, 50);
            a = b * ans;
            q = `${a} ÷ ${b}`;
            break;
    }

    return {
        id: `g6-arith-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Arithmetic Operations",
        difficulty: "intro",
        problemText: "Calculate:",
        initialEquation: `${q} = x`,
        solution: ans
    };
};

const generateRatios = () => {
    // Equivalent Ratios: 2:3 = 4:x
    const a = randomInt(2, 9);
    const b = randomInt(2, 12);
    const k = randomInt(2, 5); // scale factor
    const c = a * k;
    const ans = b * k;

    return {
        id: `g6-ratio-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Equivalent Ratios",
        difficulty: "practice",
        problemText: "Find the missing value x:",
        initialEquation: `${a}/${b} = ${c}/x`,
        solution: ans
    };
};

// ==========================================
// COURSE: GRADE 7
// ==========================================

const generateIntegersTwoOp = () => {
    // 7.NS.A: Ops with rational numbers
    // e.g., -5 + 8 - 3
    const a = randomInt(-10, 10);
    const b = randomInt(-10, 10);
    const c = randomInt(-10, 10);
    const eq = `${a} + (${b}) - (${c})`;
    const ans = a + b - c;

    return {
        id: `g7-int-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Integer Operations",
        difficulty: "practice",
        problemText: "Evaluate:",
        initialEquation: `${eq} = x`,
        solution: ans
    };
};

const generateProportion = () => {
    // Solving proportions: x/a = b/c => x = (a*b)/c (ensure integer)
    // Let x/a = k  => x = ak. 
    const k = randomInt(2, 9);
    const a = randomInt(2, 10);
    const x = a * k;
    // Presentation: x/a = b/1 (simplified) or x/a = (b*n)/(1*n)
    // Let's do simple: x / a = k

    return {
        id: `g7-prop-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Solving Proportions",
        difficulty: "practice",
        problemText: "Solve for x:",
        initialEquation: `x / ${a} = ${k}`, // Simple one-step masquerading as proportion
        solution: x
    };
};

// ==========================================
// COURSE: GRADE 8
// ==========================================

const generateExponents = () => {
    const base = randomInt(2, 9);
    const exp1 = randomInt(2, 5);
    const exp2 = randomInt(2, 5);

    return {
        id: `g8-exp-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Properties of Exponents",
        difficulty: "practice",
        problemText: "Simplify (e.g., 2^5):",
        initialEquation: `${base}^${exp1} * ${base}^${exp2} = x`,
        solution: `${base}^${exp1 + exp2}`
    };
};

const generateSystemSubstitution = () => {
    // y = ax + b
    // y = cx + d
    // Find intersection. Ensure integer solution.
    const x = randomInt(-5, 5);
    const y = randomInt(-5, 5);

    const a = randomInt(-3, 3) || 1;
    const b = y - (a * x); // y = ax + b

    const c = a + (randomInt(1, 3) * (Math.random() > 0.5 ? 1 : -1)); // ensure different slope
    const d = y - (c * x); // y = cx + d

    return {
        id: `g8-sys-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Systems (Substitution)",
        difficulty: "challenge",
        problemText: "Solve this system for x (and y):",
        initialEquation: `${a}x + ${b} = ${c}x + ${d}`, // Set ys equal
        solution: x
    };
};

// ==========================================
// COURSE: ALGEBRA 1
// ==========================================

// Standard Linear Equations (Reusing definitions)
const generateOneStep = () => {
    const ops = ['add', 'sub', 'mul', 'div'];
    const op = randomChoice(ops);
    const x = randomInt(-15, 15);
    let a, b, eq;

    switch (op) {
        case 'add':
            a = randomInt(1, 15);
            b = x + a;
            eq = `x + ${a} = ${b}`;
            break;
        case 'sub':
            a = randomInt(1, 15);
            b = x - a;
            eq = `x - ${a} = ${b}`;
            break;
        case 'mul':
            a = generateCoefficient();
            b = a * x;
            eq = `${a}x = ${b}`;
            break;
        case 'div':
            a = randomInt(2, 9);
            b = x;
            eq = `x / ${a} = ${b}`;
            break;
    }
    return { id: `alg1-l6-${Date.now()}`, topic: "Algebra 1", subtopic: "One-Step Equations", difficulty: "intro", problemText: "Solve for x:", initialEquation: eq, solution: x };
};

const generateTwoStep = () => {
    const x = randomInt(-10, 10);
    const a = generateCoefficient();
    const b = randomInt(-15, 15) || 5;
    const c = a * x + b;
    const sign = b > 0 ? "+" : "-";
    const eq = `${a}x ${sign} ${Math.abs(b)} = ${c}`;

    return { id: `alg1-l8-${Date.now()}`, topic: "Algebra 1", subtopic: "Two-Step Equations", difficulty: "practice", problemText: "Solve for x:", initialEquation: eq, solution: x };
};

const generateDistribution = () => {
    const x = randomInt(-8, 8);
    const a = randomInt(2, 5) * (Math.random() > 0.5 ? 1 : -1);
    const b = generateCoefficient(true);
    const c = randomInt(-10, 10) || 3;
    const d = a * (b * x + c);
    const cSign = c > 0 ? "+" : "-";
    const bTerm = b === 1 ? "x" : b === -1 ? "-x" : `${b}x`;

    return { id: `alg1-l10-${Date.now()}`, topic: "Algebra 1", subtopic: "Multi-Step (Distribution)", difficulty: "practice", problemText: "Solve for x:", initialEquation: `${a}(${bTerm} ${cSign} ${Math.abs(c)}) = ${d}`, solution: x };
};

const generateVariablesBothSides = () => {
    const x = randomInt(-10, 10);
    const a = randomInt(-9, 9) || 2;
    const b = randomInt(-15, 15) || 4;
    let c = randomInt(-9, 9) || 3;
    while (a === c) c += 1;
    const d = (a * x) + b - (c * x);

    const format = (coeff, cons) => {
        const t1 = coeff === 1 ? "x" : coeff === -1 ? "-x" : `${coeff}x`;
        if (cons === 0) return t1;
        return `${t1} ${cons > 0 ? "+" : "-"} ${Math.abs(cons)}`;
    };

    return { id: `alg1-l11-${Date.now()}`, topic: "Algebra 1", subtopic: "Variables on Both Sides", difficulty: "practice", problemText: "Solve for x:", initialEquation: `${format(a, b)} = ${format(c, d)}`, solution: x };
};

const generateInequality = () => {
    // Simple Inequality (using = for now in Solver, but labelling it)
    // Future: Update EquationSolver to handle <, >, <=, >= checks
    // For now, we present it, but Solver creates "=" logic usually. 
    // We will simulate it by just asking to solve the boundary Equation.
    const p = generateTwoStep();
    return {
        ...p,
        problemText: "Solve for boundary value x (Treat as Equation):",
        subtopic: "Linear Inequalities"
    };
};

// ==========================================
// COURSE: GEOMETRY
// ==========================================

const generateDistance = () => {
    // Distance between (x1, y1) and (x2, y2)
    // Ensure perfect square distance? Let's keep it simple for Equation Solver (d^2 = ...)
    const x1 = randomInt(-5, 5);
    const y1 = randomInt(-5, 5);
    const x2 = x1 + randomChoice([3, 4, 6]);
    const y2 = y1 + randomChoice([4, 3, 8]);

    const distSq = (x2 - x1) ** 2 + (y2 - y1) ** 2;
    // Equation: d^2 = distSq

    return {
        id: `geo-dist-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Distance Formula",
        difficulty: "practice",
        problemText: "Find d given d² = (x₂-x₁)² + (y₂-y₁)²",
        initialEquation: `d^2 = ${distSq}`,
        solution: Math.sqrt(distSq) // May act weird in linear solver
    };
};

// ==========================================
// COURSE: ALGEBRA 2
// ==========================================

const generateQuadraticFactor = () => {
    // (x + a)(x + b) = 0
    const a = randomInt(-9, 9);
    const b = randomInt(-9, 9);
    // x^2 + (a+b)x + ab = 0
    const mid = a + b;
    const end = a * b;

    const midTerm = mid === 0 ? "" : (mid === 1 ? "+ x" : (mid === -1 ? "- x" : `${mid > 0 ? "+" : "-"} ${Math.abs(mid)}x`));
    const endTerm = end === 0 ? "" : `${end > 0 ? "+" : "-"} ${Math.abs(end)}`;

    return {
        id: `alg2-quad-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Factoring Quadratics",
        difficulty: "challenge",
        problemText: "Factor the quadratic (enter factored form):",
        initialEquation: `x^2 ${midTerm} ${endTerm} = 0`,
        solution: null // Hard to validate in current linear solver
    };
};

// ==========================================
// MAIN GENERATOR
// ==========================================

// ... (keeping existing generators)

export const generateProblem = (course, unit, subtopic) => {
    // Default fallback if parameters are missing
    if (!course) return generateTwoStep();

    // ALGEBRA 1
    if (course === "Algebra 1") {
        if (subtopic?.includes("One-Step")) return generateOneStep();
        if (subtopic?.includes("Two-Step")) return generateTwoStep();
        if (subtopic?.includes("Variables")) return generateVariablesBothSides();
        if (subtopic?.includes("Distribution")) return generateDistribution();
        if (subtopic?.includes("Inequalities")) return generateInequality();
        return generateTwoStep(); // Fallback
    }

    // GRADE 6
    if (course === "Grade 6") {
        if (subtopic?.includes("Ratios")) return generateRatios();
        if (subtopic?.includes("Arithmetic")) return generateArithmetic();
        return generateArithmetic(); // Fallback
    }

    // GRADE 7
    if (course === "Grade 7") {
        if (subtopic?.includes("Proportions")) return generateProportion();
        if (subtopic?.includes("Integer")) return generateIntegersTwoOp();
        return generateIntegersTwoOp(); // Fallback
    }

    // GRADE 8
    if (course === "Grade 8") {
        if (subtopic?.includes("Exponents")) return generateExponents();
        if (subtopic?.includes("Systems")) return generateSystemSubstitution();
        return generateTwoStep(); // Fallback
    }

    // GEOMETRY
    if (course === "Geometry") {
        return generateDistance();
    }

    // ALG 2
    if (course === "Algebra 2") {
        return generateQuadraticFactor();
    }

    return generateTwoStep();
};

export const imCurriculum = {
    "Grade 6": {
        "Unit 1: Area and Surface Area": ["Area of Polygons"],
        "Unit 2: Introducing Ratios": ["Equivalent Ratios"],
        "Unit 3: Unit Rates and Percentages": ["Unit Rates"],
        "Unit 4: Dividing Fractions": ["Fraction Division"],
        "Unit 5: Arithmetic in Base Ten": ["Arithmetic Operations"],
        "Unit 6: Expressions and Equations": ["Writing Expressions"]
    },
    "Grade 7": {
        "Unit 1: Scale Drawings": ["Scale Factors"],
        "Unit 2: Proportions": ["Solving Proportions"],
        "Unit 3: Circles": ["Area and Circumference"],
        "Unit 4: Percentages": ["Percent Increase/Decrease"],
        "Unit 5: Rational Number Arithmetic": ["Integer Operations"],
        "Unit 6: Expressions, Equations, and Inequalities": ["Linear Equations"]
    },
    "Grade 8": {
        "Unit 1: Rigid Transformations": ["Translations"],
        "Unit 2: Dilations and Similarity": ["Dilations"],
        "Unit 3: Linear Relationships": ["Intro to Equations"],
        "Unit 4: Linear Equations & Systems": ["Systems (Substitution)"],
        "Unit 5: Functions": ["Inputs and Outputs"],
        "Unit 6: Associations in Data": ["Scatter Plots"],
        "Unit 7: Exponents": ["Properties of Exponents"]
    },
    "Algebra 1": {
        "Unit 1: One-Variable Statistics": ["Mean, Median, Mode"],
        "Unit 2: Linear Equations": [
            "One-Step Equations",
            "Two-Step Equations",
            "Multi-Step (Distribution)",
            "Variables on Both Sides"
        ],
        "Unit 3: Two-Variable Statistics": ["Best Fit Lines"],
        "Unit 4: Equations & Inequalities": ["Linear Inequalities"],
        "Unit 5: Systems of Equations": ["Systems by Substitution", "Systems by Elimination"],
        "Unit 6: Quadratics": ["Intro to Quadratics"]
    },
    "Geometry": {
        "Unit 1: Constructions": ["Distance Formula"],
        "Unit 2: Rigid Transformations": ["Rotations"],
        "Unit 3: Congruence": ["Triangle Congruence"]
    },
    "Algebra 2": {
        "Unit 1: Sequences and Functions": ["Arithmetic Sequences"],
        "Unit 2: Polynomials": ["Factoring Quadratics"],
        "Unit 3: Complex Numbers": ["Complex Arithmetic"]
    }
};
