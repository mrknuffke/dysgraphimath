import curriculumData from '../data/curriculumStructure.json';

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
        type: "equation",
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
        type: "equation",
        difficulty: "practice",
        problemText: "Find the missing value x:",
        initialEquation: `${a}/${b} = ${c}/x`,
        solution: ans
    };
};

const generateFractionDivision = () => {
    // Dividing Fractions: (a/b) ÷ (c/d)
    const a = randomInt(1, 9);
    const b = randomInt(2, 9);
    const c = randomInt(1, 5);
    const d = randomInt(2, 9);
    // (a/b) ÷ (c/d) = (a*d)/(b*c)
    const numAns = a * d;
    const denAns = b * c;

    return {
        id: `g6-frac-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Fraction Division",
        type: "equation",
        difficulty: "practice",
        problemText: `Divide: (${a}/${b}) ÷ (${c}/${d}). Express as a fraction or decimal.`,
        initialEquation: `(${a}/${b}) ÷ (${c}/${d}) = x`,
        solution: numAns / denAns
    };
};

const generateUnitRate = () => {
    // Unit rate: If a items cost b dollars, what is cost per item?
    const items = randomInt(2, 12);
    const costPerItem = randomInt(2, 15);
    const total = items * costPerItem;

    return {
        id: `g6-rate-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Unit Rates",
        type: "equation",
        difficulty: "practice",
        problemText: `If ${items} items cost $${total}, how much per item?`,
        initialEquation: `${total} / ${items} = x`,
        solution: costPerItem
    };
};

const generateAreaOfPolygon = () => {
    // Area of triangle: A = (1/2) * b * h
    const base = randomInt(3, 20);
    const height = randomInt(3, 20);
    const area = (base * height) / 2;

    return {
        id: `g6-area-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Area of Polygons",
        type: "equation", // Could be visual later
        difficulty: "practice",
        problemText: `Find the area of a triangle with base ${base} and height ${height}:`,
        initialEquation: `(${base} × ${height}) / 2 = x`,
        solution: area
    };
};

const generateWriteExpression = () => {
    // Writing expressions: evaluate 3a + 2b for given values
    const a = randomInt(1, 9);
    const b = randomInt(1, 9);
    const coefA = randomInt(2, 5);
    const coefB = randomInt(1, 4);
    const ans = coefA * a + coefB * b;

    return {
        id: `g6-expr-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Writing Expressions",
        type: "equation",
        difficulty: "practice",
        problemText: `Evaluate: ${coefA}a + ${coefB}b when a = ${a} and b = ${b}`,
        initialEquation: `${coefA}(${a}) + ${coefB}(${b}) = x`,
        solution: ans
    };
};

const generateRationalNumbers = () => {
    // Absolute value / plotting integers on number line
    const n = randomInt(-20, 20);
    const abs = Math.abs(n);

    return {
        id: `g6-rat-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Absolute Value",
        type: "number-line", // Conceptual tag
        difficulty: "intro",
        problemText: `Find |${n}|:`,
        initialEquation: `|${n}| = x`,
        solution: abs
    };
};

const generateMeanMedian = () => {
    // Mean of a data set
    const count = randomInt(4, 6);
    const values = [];
    for (let i = 0; i < count; i++) values.push(randomInt(1, 20));
    const sum = values.reduce((acc, v) => acc + v, 0);
    const mean = sum / count;

    return {
        id: `g6-data-${Date.now()}`,
        topic: "Grade 6",
        subtopic: "Mean & Median",
        type: "statistics",
        difficulty: "practice",
        problemText: `Find the mean of: ${values.join(', ')}`,
        initialEquation: `(${values.join(' + ')}) / ${count} = x`,
        solution: mean
    };
};

// ==========================================
// COURSE: GRADE 7
// ==========================================

const generateIntegersTwoOp = () => {
    // 7.NS.A: Ops with rational numbers
    const a = randomInt(-10, 10);
    const b = randomInt(-10, 10);
    const c = randomInt(-10, 10);
    const eq = `${a} + (${b}) - (${c})`;
    const ans = a + b - c;

    return {
        id: `g7-int-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Integer Operations",
        type: "equation",
        difficulty: "practice",
        problemText: "Evaluate:",
        initialEquation: `${eq} = x`,
        solution: ans
    };
};

const generateProportion = () => {
    const k = randomInt(2, 9);
    const a = randomInt(2, 10);
    const x = a * k;

    return {
        id: `g7-prop-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Solving Proportions",
        type: "equation",
        difficulty: "practice",
        problemText: "Solve for x:",
        initialEquation: `x / ${a} = ${k}`,
        solution: x
    };
};

const generatePercentage = () => {
    // Percent increase/decrease
    const original = randomInt(20, 200);
    const percent = randomChoice([10, 15, 20, 25, 30, 40, 50]);
    const increase = Math.random() > 0.5;
    const change = (original * percent) / 100;
    const ans = increase ? original + change : original - change;

    return {
        id: `g7-pct-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Percent Increase/Decrease",
        type: "equation",
        difficulty: "practice",
        problemText: `Find ${percent}% ${increase ? 'more' : 'less'} than ${original}:`,
        initialEquation: `${original} ${increase ? '+' : '-'} (${original} × ${percent}/100) = x`,
        solution: ans
    };
};

const generateScaleFactor = () => {
    const actualLength = randomInt(10, 100);
    const scale = randomChoice([2, 4, 5, 10, 20]);
    const drawingLength = actualLength / scale;

    return {
        id: `g7-scale-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Scale Factors",
        type: "equation",
        difficulty: "practice",
        problemText: `A drawing uses a scale of 1:${scale}. If the actual length is ${actualLength} cm, what is the drawing length?`,
        initialEquation: `${actualLength} / ${scale} = x`,
        solution: drawingLength
    };
};

const generateCircleCircumference = () => {
    const r = randomInt(2, 15);
    const ans = Math.round(2 * Math.PI * r * 100) / 100;

    return {
        id: `g7-circ-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Circumference",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the circumference of a circle with radius ${r} (round to 2 decimal places):`,
        initialEquation: `2π(${r}) = x`,
        solution: ans
    };
};

const generateCircleArea = () => {
    const r = randomInt(2, 10);
    const ans = Math.round(Math.PI * r * r * 100) / 100;

    return {
        id: `g7-circA-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Area of Circles",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the area of a circle with radius ${r} (round to 2 decimal places):`,
        initialEquation: `π(${r})² = x`,
        solution: ans
    };
};

const generateAnglePairs = () => {
    // Supplementary angles
    const a = randomInt(20, 160);
    const b = 180 - a;

    return {
        id: `g7-angle-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Supplementary Angles",
        type: "equation",
        difficulty: "practice",
        problemText: `Two angles are supplementary. One is ${a}°. Find the other:`,
        initialEquation: `${a} + x = 180`,
        solution: b
    };
};

const generateSimpleProbability = () => {
    const favorable = randomInt(1, 10);
    const total = favorable + randomInt(1, 20);

    return {
        id: `g7-prob-${Date.now()}`,
        topic: "Grade 7",
        subtopic: "Simple Probability",
        type: "equation",
        difficulty: "intro",
        problemText: `A bag has ${total} marbles, ${favorable} are red. What is P(red) as a fraction?`,
        initialEquation: `${favorable}/${total} = x`,
        solution: favorable / total
    };
};

// ==========================================
// COURSE: GRADE 8
// ==========================================

// ==========================================
// GRADE 8, UNIT 7: EXPONENTS & SCIENTIFIC NOTATION
// 8.EE.A.1, 8.EE.A.3, 8.EE.A.4
// ==========================================

// Lesson 2 & 6 – Product Rule: a^m * a^n = a^(m+n)
const generateExponentProductRule = () => {
    const base = randomInt(2, 9);
    const exp1 = randomInt(2, 6);
    const exp2 = randomInt(2, 6);
    return {
        id: `g8-exp-prod-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Product Rule of Exponents",
        type: "equation",
        difficulty: "practice",
        problemText: "Simplify using the Product Rule (keep as a power):",
        initialEquation: `${base}^${exp1} * ${base}^${exp2} = x`,
        solution: `${base}^${exp1 + exp2}`
    };
};

// Lesson 4 & 6 – Quotient Rule: a^m / a^n = a^(m-n)
const generateExponentQuotientRule = () => {
    const base = randomInt(2, 9);
    const exp1 = randomInt(4, 8);
    const exp2 = randomInt(1, exp1 - 1);
    const resultExp = exp1 - exp2;
    return {
        id: `g8-exp-quot-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Quotient Rule of Exponents",
        type: "equation",
        difficulty: "practice",
        problemText: "Simplify using the Quotient Rule (keep as a power):",
        initialEquation: `${base}^${exp1} / ${base}^${exp2} = x`,
        solution: `${base}^${resultExp}`
    };
};

// Lesson 3 & 6 – Power of a Power: (a^m)^n = a^(m*n)
const generateExponentPowerRule = () => {
    const base = randomInt(2, 7);
    const exp1 = randomInt(2, 4);
    const exp2 = randomInt(2, 4);
    return {
        id: `g8-exp-pow-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Power of a Power Rule",
        type: "equation",
        difficulty: "practice",
        problemText: "Simplify using the Power-of-a-Power Rule:",
        initialEquation: `(${base}^${exp1})^${exp2} = x`,
        solution: `${base}^${exp1 * exp2}`
    };
};

// Lessons 5 & 6 – Zero exponent and negative exponents
const generateZeroNegativeExponents = () => {
    const variant = randomChoice(['zero', 'negative_numeric', 'negative_expression']);
    if (variant === 'zero') {
        const base = randomInt(2, 12);
        return {
            id: `g8-exp-zero-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Zero and Negative Exponents",
            type: "equation",
            difficulty: "intro",
            problemText: "Evaluate (any number to the zero power):",
            initialEquation: `${base}^0 = x`,
            solution: 1
        };
    } else if (variant === 'negative_numeric') {
        // Evaluate: base^-n = 1 / base^n (use small bases for whole-number fractions)
        const base = randomChoice([2, 5, 10]);
        const exp = randomInt(1, 3);
        const denom = Math.pow(base, exp);
        return {
            id: `g8-exp-neg-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Zero and Negative Exponents",
            type: "equation",
            difficulty: "practice",
            problemText: `Evaluate (write as a fraction): ${base}^-${exp} = x`,
            initialEquation: `${base}^-${exp} = x`,
            solution: `1/${denom}`
        };
    } else {
        // Rewrite with positive exponent: x^-4 → 1/x^4
        const exp = randomInt(2, 5);
        return {
            id: `g8-exp-neg2-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Zero and Negative Exponents",
            type: "equation",
            difficulty: "practice",
            problemText: `Rewrite with a positive exponent: x^-${exp} = ?`,
            initialEquation: `x^-${exp} = ?`,
            solution: `1/x^${exp}`
        };
    }
};

// Lesson 7 – Rational (fraction/decimal) bases with exponents
const generateRationalBaseExponent = () => {
    const variant = randomChoice(['fraction', 'decimal']);
    if (variant === 'fraction') {
        // (1/b)^n = 1/b^n
        const b = randomChoice([2, 3, 4, 5]);
        const exp = randomInt(2, 4);
        const ans = Math.round((1 / Math.pow(b, exp)) * 10000) / 10000;
        return {
            id: `g8-ratbase-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Rational Bases",
            type: "equation",
            difficulty: "practice",
            problemText: `Evaluate (fraction base):`,
            initialEquation: `(1/${b})^${exp} = x`,
            solution: ans
        };
    } else {
        // (0.1)^n or (0.5)^n
        const base = randomChoice([0.1, 0.5, 0.2]);
        const exp = randomInt(2, 3);
        const ans = Math.round(Math.pow(base, exp) * 10000) / 10000;
        return {
            id: `g8-ratbase-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Rational Bases",
            type: "equation",
            difficulty: "practice",
            problemText: `Evaluate (decimal base):`,
            initialEquation: `(${base})^${exp} = x`,
            solution: ans
        };
    }
};

// Lesson 8 – Combining Bases: (a*b)^n = a^n * b^n
const generateCombiningBases = () => {
    const a = randomChoice([2, 3, 5]);
    const b = randomChoice([2, 3, 5]);
    const n = randomInt(2, 4);
    const ans = Math.pow(a * b, n);
    return {
        id: `g8-comb-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Combining Bases (Power of a Product)",
        type: "equation",
        difficulty: "practice",
        problemText: "Expand using the Power of a Product Rule, then evaluate:",
        initialEquation: `(${a} * ${b})^${n} = x`,
        solution: ans
    };
};

// Lessons 9 & 13 – Scientific Notation conversion (standard ↔ scientific)
const generateSciNotationConvert = () => {
    const direction = randomChoice(['to_sci', 'to_standard']);
    if (direction === 'to_sci') {
        // Large number → scientific notation
        const isLarge = randomChoice([true, false]);
        if (isLarge) {
            const coeff = randomInt(1, 9) + randomInt(0, 9) / 10; // e.g. 3.7
            const exp = randomInt(3, 9);
            const standard = coeff * Math.pow(10, exp);
            return {
                id: `g8-sci-conv-${Date.now()}`,
                topic: "Grade 8",
                subtopic: "Scientific Notation Conversion",
                type: "equation",
                difficulty: "practice",
                problemText: "Write in scientific notation (a × 10^n form):",
                initialEquation: `${standard} = x × 10^n`,
                solution: `${coeff} × 10^${exp}`
            };
        } else {
            // Small number → scientific notation
            const coeff = randomInt(1, 9) + randomInt(0, 9) / 10;
            const exp = randomInt(2, 6);
            const standard = coeff * Math.pow(10, -exp);
            return {
                id: `g8-sci-conv-sm-${Date.now()}`,
                topic: "Grade 8",
                subtopic: "Scientific Notation Conversion",
                type: "equation",
                difficulty: "practice",
                problemText: "Write in scientific notation (a × 10^n form):",
                initialEquation: `${standard} = x × 10^n`,
                solution: `${coeff} × 10^-${exp}`
            };
        }
    } else {
        // Scientific → standard form
        const coeff = randomInt(1, 9) + randomInt(0, 9) / 10;
        const exp = randomInt(3, 7);
        const ans = coeff * Math.pow(10, exp);
        return {
            id: `g8-sci-std-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Scientific Notation Conversion",
            type: "equation",
            difficulty: "practice",
            problemText: "Convert to standard (decimal) form:",
            initialEquation: `${coeff} × 10^${exp} = x`,
            solution: ans
        };
    }
};

// Lesson 14 – Multiply and Divide in Scientific Notation
const generateSciNotationMultDiv = () => {
    const isMultiply = randomChoice([true, false]);
    const c1 = randomInt(1, 9);
    const e1 = randomInt(2, 6);
    const c2 = randomInt(1, 9);
    const e2 = randomInt(2, 6);

    if (isMultiply) {
        const rawCoeff = c1 * c2;
        const rawExp = e1 + e2;
        // Normalize to scientific notation
        const finalExp = rawCoeff >= 10 ? rawExp + 1 : rawExp;
        const finalCoeff = rawCoeff >= 10 ? rawCoeff / 10 : rawCoeff;
        return {
            id: `g8-sci-mult-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Multiply & Divide in Scientific Notation",
            type: "equation",
            difficulty: "practice",
            problemText: "Multiply. Express answer in scientific notation:",
            initialEquation: `(${c1} × 10^${e1}) × (${c2} × 10^${e2}) = x`,
            solution: `${finalCoeff} × 10^${finalExp}`
        };
    } else {
        // Guarantee integer coefficient after division
        const divisorCoeff = randomChoice([1, 2, 4]);
        const dividendCoeff = divisorCoeff * randomInt(2, 5);
        const rawCoeff = dividendCoeff / divisorCoeff;
        const rawExp = e1 - e2;
        const finalExp = rawExp >= 0 ? rawExp : rawExp; // keep as-is; Gemini handles sign
        return {
            id: `g8-sci-div-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Multiply & Divide in Scientific Notation",
            type: "equation",
            difficulty: "practice",
            problemText: "Divide. Express answer in scientific notation:",
            initialEquation: `(${dividendCoeff} × 10^${e1}) / (${divisorCoeff} × 10^${e2}) = x`,
            solution: `${rawCoeff} × 10^${finalExp}`
        };
    }
};

// Lesson 15 – Add and Subtract in Scientific Notation
const generateSciNotationAddSub = () => {
    const isAdd = randomChoice([true, false]);
    const sharedExp = randomInt(3, 7);
    const c1 = randomInt(1, 8);
    const c2 = randomInt(1, 8);
    let resultCoeff = isAdd ? c1 + c2 : Math.abs(c1 - c2);
    // Normalize result
    let resultExp = sharedExp;
    if (resultCoeff >= 10) { resultCoeff = resultCoeff / 10; resultExp += 1; }
    if (resultCoeff === 0) { resultCoeff = 1; resultExp = 0; } // edge case
    const op = isAdd ? '+' : '-';
    const bigC = Math.max(c1, c2);
    const smallC = Math.min(c1, c2);
    return {
        id: `g8-sci-addsub-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Add & Subtract in Scientific Notation",
        type: "equation",
        difficulty: "challenge",
        problemText: `${isAdd ? 'Add' : 'Subtract'}. Express answer in scientific notation:`,
        initialEquation: `(${bigC} × 10^${sharedExp}) ${op} (${smallC} × 10^${sharedExp}) = x`,
        solution: `${resultCoeff} × 10^${resultExp}`
    };
};

const generateSystemSubstitution = () => {
    const x = randomInt(-5, 5);
    const y = randomInt(-5, 5);
    const a = randomInt(-3, 3) || 1;
    const b = y - (a * x);
    const c = a + (randomInt(1, 3) * (Math.random() > 0.5 ? 1 : -1));
    const d = y - (c * x);

    return {
        id: `g8-sys-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Systems (Substitution)",
        type: "equation",
        difficulty: "challenge",
        problemText: "Solve this system for x (and y):",
        initialEquation: `${a}x + ${b} = ${c}x + ${d}`,
        solution: x
    };
};

const generatePythagorean = () => {
    // Pythagorean triples
    const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [7, 24, 25], [8, 15, 17], [9, 12, 15]];
    const [a, b, c] = randomChoice(triples);
    const k = randomInt(1, 3);
    const findHypotenuse = Math.random() > 0.4;

    if (findHypotenuse) {
        return {
            id: `g8-pyth-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Pythagorean Theorem",
            type: "equation",
            difficulty: "practice",
            problemText: `Find the hypotenuse: a = ${a * k}, b = ${b * k}`,
            initialEquation: `(${a * k})² + (${b * k})² = c²`,
            solution: c * k
        };
    } else {
        return {
            id: `g8-pyth-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Pythagorean Theorem",
            type: "equation",
            difficulty: "practice",
            problemText: `Find the missing leg: c = ${c * k}, a = ${a * k}`,
            initialEquation: `(${a * k})² + b² = (${c * k})²`,
            solution: b * k
        };
    }
};

const generateScientificNotation = () => {
    const coeff = randomInt(1, 9);
    const exp = randomInt(3, 8);
    const ans = coeff * Math.pow(10, exp);

    return {
        id: `g8-sci-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Scientific Notation",
        type: "equation",
        difficulty: "practice",
        problemText: `Convert to standard form: ${coeff} × 10^${exp}`,
        initialEquation: `${coeff} × 10^${exp} = x`,
        solution: ans
    };
};

// ==========================================
// GRADE 8, UNITS 3-6: NEW CURRICULUM CONTENT
// ==========================================

// Unit 3 – Slope-intercept form: y = mx + b
const generateSlopeIntercept = () => {
    const m = randomChoice([-3, -2, -1, 1, 2, 3, 4]);
    const b = randomInt(-8, 8);
    const x = randomInt(-4, 6);
    const y = m * x + b;
    const bSign = b >= 0 ? '+' : '-';
    return {
        id: `g8-sli-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Slope-Intercept Form",
        type: "equation",
        difficulty: "practice",
        problemText: `Find y when x = ${x} for the line y = ${m}x ${bSign} ${Math.abs(b)}:`,
        initialEquation: `y = ${m}(${x}) ${bSign} ${Math.abs(b)}`,
        solution: y
    };
};

// Unit 3 – Equation from two points: find slope then y-intercept
const generateEquationFromPoints = () => {
    const m = randomChoice([-2, -1, 1, 2, 3]);
    const b = randomInt(-6, 6);
    const x1 = randomChoice([-2, 0, 1, 2, 3]);
    const x2 = x1 + randomChoice([1, 2, 3]);
    const y1 = m * x1 + b;
    const y2 = m * x2 + b;
    return {
        id: `g8-eqpts-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Equation from Two Points",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}):`,
        initialEquation: `(${y2} - ${y1}) / (${x2} - ${x1}) = m`,
        solution: m
    };
};

// Unit 3 – Horizontal and vertical lines
const generateHorizVertLine = () => {
    const isHoriz = Math.random() > 0.5;
    const val = randomInt(-8, 8);
    if (isHoriz) {
        return {
            id: `g8-hvline-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Horizontal & Vertical Lines",
            type: "equation",
            difficulty: "intro",
            problemText: `What is the slope of the line y = ${val}?`,
            initialEquation: `y = ${val}`,
            solution: 0
        };
    } else {
        return {
            id: `g8-hvline2-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "Horizontal & Vertical Lines",
            type: "equation",
            difficulty: "intro",
            problemText: `A vertical line passes through (${val}, 0). Write its equation:`,
            initialEquation: `x = ${val}`,
            solution: `x = ${val}`
        };
    }
};

// Unit 4 – Solving multi-step linear equations (variables on both sides)
const generateLinearEquationSolve = () => {
    const x = randomInt(-8, 8);
    const a = randomInt(2, 5);
    const b = randomInt(-10, 10) || 3;
    const c = randomInt(1, 4);
    // ax + b = cx + (ax + b - cx)
    const d = (a - c) * x + b;
    const bSign = b > 0 ? '+' : '-';
    return {
        id: `g8-lineq-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Solving Linear Equations",
        type: "equation",
        difficulty: "practice",
        problemText: "Solve for x:",
        initialEquation: `${a}x ${bSign} ${Math.abs(b)} = ${c}x + ${d}`,
        solution: x
    };
};

// Unit 4 – Number of solutions (one, none, infinite)
const generateEquationSolutionCount = () => {
    const variant = randomChoice(['one', 'none', 'infinite']);
    if (variant === 'one') {
        const x = randomInt(-5, 5);
        const a = randomInt(2, 4);
        const b = randomInt(1, 8);
        const rhs = a * x + b;
        return {
            id: `g8-solcount-one-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "One/None/Infinite Solutions",
            type: "equation",
            difficulty: "practice",
            problemText: "How many solutions does this equation have? Solve it:",
            initialEquation: `${a}x + ${b} = ${rhs}`,
            solution: x
        };
    } else if (variant === 'none') {
        // ax + b = ax + c where b ≠ c → no solution
        const a = randomInt(2, 5);
        const b = randomInt(1, 10);
        const c = b + randomInt(1, 5);
        return {
            id: `g8-solcount-none-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "One/None/Infinite Solutions",
            type: "equation",
            difficulty: "challenge",
            problemText: "How many solutions does this equation have? (Solve to find out)",
            initialEquation: `${a}x + ${b} = ${a}x + ${c}`,
            solution: "No solution"
        };
    } else {
        // ax + b = ax + b → infinite solutions
        const a = randomInt(2, 5);
        const b = randomInt(1, 10);
        return {
            id: `g8-solcount-inf-${Date.now()}`,
            topic: "Grade 8",
            subtopic: "One/None/Infinite Solutions",
            type: "equation",
            difficulty: "challenge",
            problemText: "How many solutions does this equation have? (Solve to find out)",
            initialEquation: `${a}x + ${b} = ${a}x + ${b}`,
            solution: "Infinitely many solutions"
        };
    }
};

// Unit 5 – Is it a function? (definition-based conceptual problem)
const generateFunctionDefinition = () => {
    const scenarios = [
        { text: "A rule that assigns each student's ID number to their grade level", answer: "Yes, it is a function — each input (ID) has exactly one output (grade).", isFunc: true },
        { text: "A rule that assigns each phone number to the people who use it (shared family plan)", answer: "No — one input (phone number) maps to multiple outputs (people).", isFunc: false },
        { text: "A vending machine that gives exactly one item for each button pressed", answer: "Yes, it is a function — each input (button) has exactly one output (item).", isFunc: true },
        { text: "A rule where the input is a person's age and the output is every matching birth year", answer: "Yes — each age maps to exactly one birth year (for a given reference year).", isFunc: true },
    ];
    const s = randomChoice(scenarios);
    return {
        id: `g8-funcdef-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Is It a Function?",
        type: "word",
        operationType: "determine",
        difficulty: "intro",
        problemText: `Is the following a function? Explain: "${s.text}"`,
        initialEquation: "?",
        solution: s.answer
    };
};

// Unit 5 – Volume of a cone: V = (1/3)πr²h
const generateConeVolume = () => {
    const r = randomInt(2, 8);
    const h = randomInt(3, 12);
    const vol = Math.round((1 / 3) * Math.PI * r * r * h * 100) / 100;
    return {
        id: `g8-cone-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Volume of Cones",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the volume of a cone with radius ${r} and height ${h} (round to 2 decimal places):`,
        initialEquation: `(1/3) × π × ${r}² × ${h} = x`,
        solution: vol
    };
};

// Unit 6 – Scatter plot interpretation: describe association direction/strength
const generateScatterPlotInterpret = () => {
    const scenarios = [
        {
            xLabel: "Hours Studied",
            yLabel: "Test Score",
            association: "strong positive",
            description: "As hours studied increase, test scores tend to increase.",
            points: [[1, 58], [2, 65], [3, 70], [4, 78], [5, 82], [6, 88], [7, 95]],
        },
        {
            xLabel: "Temperature (°F)",
            yLabel: "Hot Chocolate Sales",
            association: "strong negative",
            description: "As temperature increases, hot chocolate sales tend to decrease.",
            points: [[20, 95], [30, 85], [40, 70], [50, 55], [60, 35], [70, 20], [80, 10]],
        },
        {
            xLabel: "Shoe Size",
            yLabel: "GPA",
            association: "no association",
            description: "There is no clear pattern between shoe size and GPA.",
            points: [[7, 3.1], [8, 2.4], [9, 3.8], [10, 2.9], [11, 3.5], [12, 2.1], [13, 3.7]],
        },
        {
            xLabel: "Days Watered",
            yLabel: "Plant Height (cm)",
            association: "moderate positive",
            description: "As watering days increase, plant height tends to increase.",
            points: [[2, 4], [4, 7], [5, 9], [7, 12], [9, 14], [10, 18], [12, 20]],
        },
        {
            xLabel: "Hours of TV",
            yLabel: "Hours of Sleep",
            association: "weak negative",
            description: "As TV hours increase, sleep hours tend to decrease slightly.",
            points: [[1, 9], [2, 8], [3, 8], [4, 7], [5, 7], [6, 6], [7, 6]],
        },
    ];
    const s = randomChoice(scenarios);
    return {
        id: `g8-scatter-int-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Scatter Plot Interpretation",
        type: "word",
        operationType: "determine",
        difficulty: "practice",
        problemText: `The table below shows data for ${s.xLabel.toLowerCase()} and ${s.yLabel.toLowerCase()}. Describe the association between the two variables (positive/negative/none, and strength):`,
        initialEquation: "?",
        solution: `${s.association}: ${s.description}`,
        visualContent: [
            {
                type: "scatterplot",
                data: s.points.map(([x, y]) => ({ x, y })), // Recharts format
                xLabel: s.xLabel,
                yLabel: s.yLabel,
                caption: `Scatter Plot: ${s.xLabel} vs. ${s.yLabel}`
            },
            {
                type: "table",
                headers: [s.xLabel, s.yLabel],
                rows: s.points.map(([x, y]) => [String(x), String(y)]),
                caption: `Data Table: ${s.xLabel} vs. ${s.yLabel}`
            }
        ]
    };
};


// Unit 6 – Two-way table reading: find totals and relative frequencies
const generateTwoWayTable = () => {
    const sport = randomChoice(['soccer', 'basketball', 'tennis']);
    const preferSport = randomInt(15, 35);
    const preferOther = randomInt(10, 25);
    const totalStudents = preferSport + preferOther + randomInt(5, 15);
    const total6th = Math.round(totalStudents * 0.45);
    const total7th = totalStudents - total6th;
    return {
        id: `g8-twoway-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Two-Way Tables",
        type: "word",
        operationType: "evaluate",
        difficulty: "practice",
        problemText: `A two-way table shows that ${preferSport} of ${totalStudents} students prefer ${sport}. What percentage prefer ${sport}? (Round to the nearest whole percent)`,
        initialEquation: `${preferSport} / ${totalStudents} × 100 = x`,
        solution: Math.round((preferSport / totalStudents) * 100)
    };
};

const generateSlopeFromPoints = () => {

    const x1 = randomInt(-5, 5);
    const y1 = randomInt(-5, 5);
    const dx = randomInt(1, 5) * (Math.random() > 0.5 ? 1 : -1);
    const dy = randomInt(-5, 5);
    const x2 = x1 + dx;
    const y2 = y1 + dy;

    return {
        id: `g8-slope-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Slope",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the slope between (${x1}, ${y1}) and (${x2}, ${y2}):`,
        initialEquation: `(${y2} - ${y1}) / (${x2} - ${x1}) = x`,
        solution: dy / dx
    };
};

const generateFunctionIO = () => {
    const a = randomInt(2, 6);
    const b = randomInt(-10, 10);
    const input = randomInt(-5, 8);
    const ans = a * input + b;
    const bSign = b >= 0 ? '+' : '-';

    return {
        id: `g8-func-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Function Evaluation",
        type: "equation",
        difficulty: "practice",
        problemText: `If f(x) = ${a}x ${bSign} ${Math.abs(b)}, find f(${input}):`,
        initialEquation: `${a}(${input}) ${bSign} ${Math.abs(b)} = x`,
        solution: ans
    };
};

const generateScatterPlotTrend = () => {
    // Simple data interpretation - find value from linear pattern
    const slope = randomInt(2, 5);
    const intercept = randomInt(0, 10);
    const xVal = randomInt(5, 15);
    const ans = slope * xVal + intercept;

    return {
        id: `g8-scatter-${Date.now()}`,
        topic: "Grade 8",
        subtopic: "Line of Best Fit",
        type: "graphing",
        difficulty: "practice",
        problemText: `A trend line is y = ${slope}x + ${intercept}. Predict y when x = ${xVal}:`,
        initialEquation: `${slope}(${xVal}) + ${intercept} = x`,
        solution: ans
    };
};

// ==========================================
// COURSE: ALGEBRA 1
// ==========================================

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
    return { id: `alg1-l6-${Date.now()}`, topic: "Algebra 1", subtopic: "One-Step Equations", type: "equation", difficulty: "intro", problemText: "Solve for x:", initialEquation: eq, solution: x };
};

const generateTwoStep = () => {
    const x = randomInt(-10, 10);
    const a = generateCoefficient();
    const b = randomInt(-15, 15) || 5;
    const c = a * x + b;
    const sign = b > 0 ? "+" : "-";
    const eq = `${a}x ${sign} ${Math.abs(b)} = ${c}`;

    return { id: `alg1-l8-${Date.now()}`, topic: "Algebra 1", subtopic: "Two-Step Equations", type: "equation", difficulty: "practice", problemText: "Solve for x:", initialEquation: eq, solution: x };
};

const generateDistribution = () => {
    const x = randomInt(-8, 8);
    const a = randomInt(2, 5) * (Math.random() > 0.5 ? 1 : -1);
    const b = generateCoefficient(true);
    const c = randomInt(-10, 10) || 3;
    const d = a * (b * x + c);
    const cSign = c > 0 ? "+" : "-";
    const bTerm = b === 1 ? "x" : b === -1 ? "-x" : `${b}x`;

    return { id: `alg1-l10-${Date.now()}`, topic: "Algebra 1", subtopic: "Multi-Step (Distribution)", type: "equation", difficulty: "practice", problemText: "Solve for x:", initialEquation: `${a}(${bTerm} ${cSign} ${Math.abs(c)}) = ${d}`, solution: x };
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

    return { id: `alg1-l11-${Date.now()}`, topic: "Algebra 1", subtopic: "Variables on Both Sides", type: "equation", difficulty: "practice", problemText: "Solve for x:", initialEquation: `${format(a, b)} = ${format(c, d)}`, solution: x };
};

const generateInequality = () => {
    const p = generateTwoStep();
    return {
        ...p,
        problemText: "Solve for boundary value x (Treat as Equation):",
        subtopic: "Linear Inequalities"
    };
};

const generateAbsoluteValue = () => {
    // |ax + b| = c
    const x1 = randomInt(-8, 8);
    const a = randomInt(1, 5);
    const b = randomInt(-10, 10);
    const c = Math.abs(a * x1 + b);

    return {
        id: `alg1-abs-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Absolute Value Equations",
        type: "equation",
        difficulty: "challenge",
        problemText: "Solve (find one solution for x):",
        initialEquation: `|${a}x + ${b}| = ${c}`,
        solution: x1
    };
};

const generateSystemElimination = () => {
    const x = randomInt(-5, 5);
    const y = randomInt(-5, 5);
    const a1 = randomInt(1, 4);
    const b1 = randomInt(1, 4);
    const c1 = a1 * x + b1 * y;
    const a2 = randomInt(1, 4);
    const b2 = randomInt(1, 4);
    const c2 = a2 * x + b2 * y;

    return {
        id: `alg1-syse-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Systems by Elimination",
        type: "equation",
        difficulty: "challenge",
        problemText: `Solve for x: ${a1}x + ${b1}y = ${c1} and ${a2}x + ${b2}y = ${c2}`,
        initialEquation: `${a1}x + ${b1}y = ${c1}`,
        solution: x
    };
};

const generateExponentialIntro = () => {
    const base = randomChoice([2, 3, 5]);
    const initial = randomInt(1, 10);
    const years = randomInt(2, 5);
    const ans = initial * Math.pow(base, years);

    return {
        id: `alg1-expg-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Exponential Growth",
        type: "equation",
        difficulty: "practice",
        problemText: `If a population starts at ${initial} and multiplies by ${base} each year, what is it after ${years} years?`,
        initialEquation: `${initial} × ${base}^${years} = x`,
        solution: ans
    };
};

const generateQuadraticIntro = () => {
    // Find vertex or zeros of simple quadratic
    const r1 = randomInt(-5, 5);
    const r2 = randomInt(-5, 5);
    // (x - r1)(x - r2) = x^2 - (r1+r2)x + r1*r2
    const b = -(r1 + r2);
    const c = r1 * r2;
    const bSign = b >= 0 ? '+' : '-';
    const cSign = c >= 0 ? '+' : '-';

    return {
        id: `alg1-quad-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Solving Quadratics (Factoring)",
        type: "equation",
        difficulty: "challenge",
        problemText: "Find one root of:",
        initialEquation: `x² ${bSign} ${Math.abs(b)}x ${cSign} ${Math.abs(c)} = 0`,
        solution: r1
    };
};

const generateMeanMedianMode = () => {
    const count = 5;
    const values = [];
    for (let i = 0; i < count; i++) values.push(randomInt(1, 30));
    const sum = values.reduce((acc, v) => acc + v, 0);
    const mean = sum / count;

    return {
        id: `alg1-stat-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Mean, Median, Mode",
        type: "statistics",
        difficulty: "intro",
        problemText: `Find the mean of: ${values.join(', ')}`,
        initialEquation: `(${values.join(' + ')}) / ${count} = x`,
        solution: mean
    };
};

// ==========================================
// COURSE: GEOMETRY
// ==========================================

const generateDistance = () => {
    const x1 = randomInt(-5, 5);
    const y1 = randomInt(-5, 5);
    const x2 = x1 + randomChoice([3, 4, 6]);
    const y2 = y1 + randomChoice([4, 3, 8]);
    const distSq = (x2 - x1) ** 2 + (y2 - y1) ** 2;

    return {
        id: `geo-dist-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Distance Formula",
        type: "equation",
        difficulty: "practice",
        problemText: "Find d given d² = (x₂-x₁)² + (y₂-y₁)²",
        initialEquation: `d^2 = ${distSq}`,
        solution: Math.sqrt(distSq)
    };
};

const generateTriangleCongruence = () => {
    // Missing angle in a triangle
    const a = randomInt(30, 80);
    const b = randomInt(30, 80);
    const c = 180 - a - b;

    return {
        id: `geo-tri-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Triangle Angles",
        type: "visual", // Visual logic
        difficulty: "intro",
        problemText: `A triangle has angles ${a}° and ${b}°. Find the third angle:`,
        initialEquation: `${a} + ${b} + x = 180`,
        solution: c
    };
};

const generateMidpoint = () => {
    const x1 = randomInt(-10, 10);
    const y1 = randomInt(-10, 10);
    const x2 = randomInt(-10, 10);
    const y2 = randomInt(-10, 10);
    const mx = (x1 + x2) / 2;

    return {
        id: `geo-mid-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Midpoint Formula",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the x-coordinate of the midpoint of (${x1}, ${y1}) and (${x2}, ${y2}):`,
        initialEquation: `(${x1} + ${x2}) / 2 = x`,
        solution: mx
    };
};

const generateTrigBasic = () => {
    // SOH-CAH-TOA with common angles
    const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
    const [opp, adj, hyp] = randomChoice(triples);
    const ratio = randomChoice(['sin', 'cos', 'tan']);
    let ans, eq;

    switch (ratio) {
        case 'sin':
            ans = Math.round((opp / hyp) * 1000) / 1000;
            eq = `${opp} / ${hyp}`;
            break;
        case 'cos':
            ans = Math.round((adj / hyp) * 1000) / 1000;
            eq = `${adj} / ${hyp}`;
            break;
        case 'tan':
            ans = Math.round((opp / adj) * 1000) / 1000;
            eq = `${opp} / ${adj}`;
            break;
    }

    return {
        id: `geo-trig-${Date.now()}`,
        topic: "Geometry",
        subtopic: "SOH-CAH-TOA",
        type: "equation",
        difficulty: "practice",
        problemText: `In a right triangle with opp=${opp}, adj=${adj}, hyp=${hyp}: Find ${ratio}(θ)`,
        initialEquation: `${ratio}(θ) = ${eq} = x`,
        solution: ans
    };
};

const generateSurfaceArea = () => {
    // Surface area of rectangular prism: 2(lw + lh + wh)
    const l = randomInt(2, 10);
    const w = randomInt(2, 10);
    const h = randomInt(2, 10);
    const sa = 2 * (l * w + l * h + w * h);

    return {
        id: `geo-sa-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Surface Area",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the surface area of a box: l=${l}, w=${w}, h=${h}`,
        initialEquation: `2(${l}×${w} + ${l}×${h} + ${w}×${h}) = x`,
        solution: sa
    };
};

const generateVolume = () => {
    // Volume of cylinder: V = πr²h
    const r = randomInt(2, 8);
    const h = randomInt(3, 12);
    const vol = Math.round(Math.PI * r * r * h * 100) / 100;

    return {
        id: `geo-vol-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Volume of Cylinders",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the volume of a cylinder: r=${r}, h=${h} (round to 2 decimals):`,
        initialEquation: `π(${r})²(${h}) = x`,
        solution: vol
    };
};

const generateCircleProperties = () => {
    // Arc length: (θ/360) × 2πr
    const r = randomInt(3, 12);
    const theta = randomChoice([30, 45, 60, 90, 120, 180]);
    const arcLength = Math.round((theta / 360) * 2 * Math.PI * r * 100) / 100;

    return {
        id: `geo-arc-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Arc Length",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the arc length: radius=${r}, central angle=${theta}°:`,
        initialEquation: `(${theta}/360) × 2π(${r}) = x`,
        solution: arcLength
    };
};

const generateSimilarTriangles = () => {
    // If triangles are similar with scale factor k
    const side1 = randomInt(3, 10);
    const k = randomInt(2, 5);
    const side2 = side1 * k;
    const unknownSide = randomInt(4, 12);
    const ans = unknownSide * k;

    return {
        id: `geo-sim-${Date.now()}`,
        topic: "Geometry",
        subtopic: "Similar Triangles",
        type: "visual",
        difficulty: "practice",
        problemText: `Two similar triangles have sides ${side1} and ${side2}. If another side of the smaller is ${unknownSide}, find the corresponding side:`,
        initialEquation: `${side1}/${side2} = ${unknownSide}/x`,
        solution: ans
    };
};

// ==========================================
// COURSE: ALGEBRA 2
// ==========================================

const generateQuadraticFactor = () => {
    const a = randomInt(-9, 9);
    const b = randomInt(-9, 9);
    const mid = a + b;
    const end = a * b;

    const midTerm = mid === 0 ? "" : (mid === 1 ? "+ x" : (mid === -1 ? "- x" : `${mid > 0 ? "+" : "-"} ${Math.abs(mid)}x`));
    const endTerm = end === 0 ? "" : `${end > 0 ? "+" : "-"} ${Math.abs(end)}`;

    return {
        id: `alg2-quad-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Factoring Quadratics",
        type: "equation",
        difficulty: "challenge",
        problemText: "Factor the quadratic (enter factored form):",
        initialEquation: `x^2 ${midTerm} ${endTerm} = 0`,
        solution: null
    };
};

const generateExponentialGrowthDecay = () => {
    const initial = randomChoice([100, 200, 500, 1000]);
    const rate = randomChoice([0.05, 0.1, 0.15, 0.2]);
    const t = randomInt(2, 5);
    const growth = Math.random() > 0.5;
    const multiplier = growth ? (1 + rate) : (1 - rate);
    const ans = Math.round(initial * Math.pow(multiplier, t) * 100) / 100;

    return {
        id: `alg2-expgd-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Exponential Growth/Decay",
        type: "equation",
        difficulty: "practice",
        problemText: `${initial} ${growth ? 'grows' : 'decays'} at ${rate * 100}% per year. Find value after ${t} years:`,
        initialEquation: `${initial}(${multiplier})^${t} = x`,
        solution: ans
    };
};

const generateArithmeticSequence = () => {
    const a1 = randomInt(-5, 10);
    const d = randomInt(-5, 5) || 2;
    const n = randomInt(5, 15);
    const an = a1 + (n - 1) * d;

    return {
        id: `alg2-arseq-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Arithmetic Sequences",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the ${n}th term: first term = ${a1}, common difference = ${d}:`,
        initialEquation: `${a1} + (${n} - 1)(${d}) = x`,
        solution: an
    };
};

const generateGeometricSequence = () => {
    const a1 = randomChoice([2, 3, 4, 5]);
    const r = randomChoice([2, 3, -2]);
    const n = randomInt(4, 7);
    const an = a1 * Math.pow(r, n - 1);

    return {
        id: `alg2-geoseq-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Geometric Sequences",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the ${n}th term: first term = ${a1}, common ratio = ${r}:`,
        initialEquation: `${a1} × ${r}^${n - 1} = x`,
        solution: an
    };
};

const generateComplexArithmetic = () => {
    const a = randomInt(-5, 5);
    const b = randomInt(-5, 5);
    const c = randomInt(-5, 5);
    const d = randomInt(-5, 5);
    // (a + bi)(c + di) = (ac - bd) + (ad + bc)i
    const realPart = a * c - b * d;

    return {
        id: `alg2-complex-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Complex Arithmetic",
        type: "equation",
        difficulty: "challenge",
        problemText: `Find the real part of (${a} + ${b}i)(${c} + ${d}i):`,
        initialEquation: `(${a})(${c}) - (${b})(${d}) = x`,
        solution: realPart
    };
};

const generateRationalFunction = () => {
    // Simplify: (x^2 - a^2) / (x - a) = x + a
    const a = randomInt(1, 9);
    return {
        id: `alg2-rat-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Simplifying Rational Expressions",
        type: "equation",
        difficulty: "practice",
        problemText: `Simplify: (x² - ${a * a}) / (x - ${a})`,
        initialEquation: `(x² - ${a * a}) / (x - ${a}) = x + ?`,
        solution: a
    };
};

const generateLogBasic = () => {
    const base = randomChoice([2, 3, 5, 10]);
    const exp = randomInt(2, 5);
    const result = Math.pow(base, exp);

    return {
        id: `alg2-log-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Logarithms Intro",
        type: "equation",
        difficulty: "practice",
        problemText: `Evaluate: log base ${base} of ${result}`,
        initialEquation: `log_${base}(${result}) = x`,
        solution: exp
    };
};

const generateTrigFunction = () => {
    // Evaluate sin/cos at standard angles
    const angles = [
        { deg: 0, sin: 0, cos: 1 },
        { deg: 30, sin: 0.5, cos: Math.round(Math.sqrt(3) / 2 * 1000) / 1000 },
        { deg: 45, sin: Math.round(Math.sqrt(2) / 2 * 1000) / 1000, cos: Math.round(Math.sqrt(2) / 2 * 1000) / 1000 },
        { deg: 60, sin: Math.round(Math.sqrt(3) / 2 * 1000) / 1000, cos: 0.5 },
        { deg: 90, sin: 1, cos: 0 }
    ];
    const angle = randomChoice(angles);
    const func = randomChoice(['sin', 'cos']);

    return {
        id: `alg2-trig-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Unit Circle Values",
        type: "equation",
        difficulty: "practice",
        problemText: `Evaluate ${func}(${angle.deg}°):`,
        initialEquation: `${func}(${angle.deg}°) = x`,
        solution: func === 'sin' ? angle.sin : angle.cos
    };
};

// New generators for previously unmapped units

const generateTransformationDescription = () => {
    const transforms = [
        { desc: "f(x) + 3", answer: "Up 3", type: "vertical shift" },
        { desc: "f(x) - 5", answer: "Down 5", type: "vertical shift" },
        { desc: "f(x - 2)", answer: "Right 2", type: "horizontal shift" },
        { desc: "f(x + 4)", answer: "Left 4", type: "horizontal shift" },
        { desc: "-f(x)", answer: "Reflect over x-axis", type: "reflection" },
        { desc: "f(-x)", answer: "Reflect over y-axis", type: "reflection" },
        { desc: "2f(x)", answer: "Vertical stretch by 2", type: "stretch" },
        { desc: "f(x/3)", answer: "Horizontal stretch by 3", type: "stretch" },
    ];
    const t = randomChoice(transforms);

    return {
        id: `alg2-trans-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Function Transformations",
        type: "descriptive",
        difficulty: "practice",
        problemText: `Describe how ${t.desc} transforms the graph of f(x):`,
        initialEquation: t.answer,
        solution: null
    };
};

const generateConditionalProbability = () => {
    const pA = randomChoice([0.3, 0.4, 0.5, 0.6]);
    const pB = randomChoice([0.2, 0.3, 0.4, 0.5]);
    const independent = Math.random() > 0.5;
    const pAandB = independent
        ? Math.round(pA * pB * 1000) / 1000
        : Math.round(pA * randomChoice([0.3, 0.5, 0.7]) * 1000) / 1000;

    if (independent) {
        return {
            id: `geo-condprob-${Date.now()}`,
            topic: "Geometry",
            subtopic: "Independent Events",
            type: "statistics",
            difficulty: "practice",
            problemText: `P(A) = ${pA}, P(B) = ${pB}. If independent, find P(A and B):`,
            initialEquation: `${pA} × ${pB} = x`,
            solution: Math.round(pA * pB * 1000) / 1000
        };
    } else {
        const pBgivenA = Math.round(pAandB / pA * 1000) / 1000;
        return {
            id: `geo-condprob-${Date.now()}`,
            topic: "Geometry",
            subtopic: "Conditional Probability",
            type: "statistics",
            difficulty: "challenge",
            problemText: `P(A) = ${pA}, P(A and B) = ${pAandB}. Find P(B|A):`,
            initialEquation: `${pAandB} / ${pA} = x`,
            solution: pBgivenA
        };
    }
};

const generateCorrelation = () => {
    const descriptions = [
        { r: "0.95", type: "Strong positive" },
        { r: "-0.88", type: "Strong negative" },
        { r: "0.42", type: "Weak positive" },
        { r: "-0.31", type: "Weak negative" },
        { r: "0.02", type: "No correlation" },
    ];
    const d = randomChoice(descriptions);

    return {
        id: `alg1-corr-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Correlation",
        type: "statistics",
        difficulty: "intro",
        problemText: `Describe the correlation for r = ${d.r}:`,
        initialEquation: d.type,
        solution: null
    };
};

const generateDomainRange = () => {
    const a = randomInt(2, 6);
    const b = randomInt(-10, 10);
    const input = randomInt(-5, 8);
    const ans = a * input + b;
    const bSign = b >= 0 ? '+' : '-';

    return {
        id: `alg1-domran-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Function Evaluation",
        type: "equation",
        difficulty: "practice",
        problemText: `If f(x) = ${a}x ${bSign} ${Math.abs(b)}, find f(${input}):`,
        initialEquation: `${a}(${input}) ${bSign} ${Math.abs(b)} = x`,
        solution: ans
    };
};

const generateQuadraticVertex = () => {
    const h = randomInt(-5, 5);
    const k = randomInt(-8, 8);
    const a = randomChoice([1, -1, 2, -2]);
    const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;

    return {
        id: `alg1-vertex-${Date.now()}`,
        topic: "Algebra 1",
        subtopic: "Vertex Form",
        type: "graphing",
        difficulty: "practice",
        problemText: `Identify the vertex of y = ${aStr}(x ${h >= 0 ? `-${h}` : `+${Math.abs(h)}`})² ${k >= 0 ? `+${k}` : `${k}`}:`,
        initialEquation: `(${h}, ${k})`,
        solution: null
    };
};

const generateNormalDistribution = () => {
    const rules = [
        { pct: 68, dev: 1 },
        { pct: 95, dev: 2 },
        { pct: 99.7, dev: 3 },
    ];
    const rule = randomChoice(rules);

    return {
        id: `alg2-normal-${Date.now()}`,
        topic: "Algebra 2",
        subtopic: "Normal Distribution",
        type: "statistics",
        difficulty: "practice",
        problemText: `In a normal distribution, what percent of data falls within ${rule.dev} standard deviation(s) of the mean?`,
        initialEquation: `${rule.pct}%`,
        solution: rule.pct
    };
};

// ==========================================
// COURSE: INTEGRATED MATH II
// ==========================================

const generateTriangleInequality = () => {
    // Triangle Inequality: sum of any two sides > third side
    const a = randomInt(3, 15);
    const b = randomInt(3, 15);
    const minC = Math.abs(a - b) + 1;
    const maxC = a + b - 1;

    return {
        id: `im2-tri-ineq-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Triangle Inequality",
        type: "equation",
        difficulty: "practice",
        problemText: `Two sides of a triangle have lengths ${a} and ${b}. Find the range of possible values for the third side x.`,
        initialEquation: `${minC} < x < ${maxC}`,
        solution: `${minC} < x < ${maxC}`
    };
};

const generateSpecialRightTriangle = () => {
    // 45-45-90 or 30-60-90 triangles
    const type = randomChoice(['45-45-90', '30-60-90']);

    if (type === '45-45-90') {
        const leg = randomInt(2, 10);
        const hyp = `${leg}√2`;

        return {
            id: `im2-special-45-${Date.now()}`,
            topic: "Integrated Math II",
            subtopic: "Special Right Triangles",
            type: "equation",
            difficulty: "practice",
            problemText: `In a 45-45-90 triangle, one leg has length ${leg}. Find the hypotenuse.`,
            initialEquation: `h = ${hyp}`,
            solution: hyp
        };
    } else {
        const short = randomInt(2, 8);
        const hyp = short * 2;
        const long = `${short}√3`;

        return {
            id: `im2-special-30-${Date.now()}`,
            topic: "Integrated Math II",
            subtopic: "Special Right Triangles",
            type: "equation",
            difficulty: "practice",
            problemText: `In a 30-60-90 triangle, the shortest side has length ${short}. Find the hypotenuse and longer leg.`,
            initialEquation: `hyp = ${hyp}, long = ${long}`,
            solution: `${hyp}, ${long}`
        };
    }
};

const generateDilation = () => {
    // Scale factor problems
    const original = randomInt(3, 12);
    const k = randomChoice([2, 3, 4, 0.5, 1.5, 2.5]);
    const image = original * k;

    return {
        id: `im2-dilation-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Dilations",
        type: "equation",
        difficulty: "practice",
        problemText: `A segment has length ${original}. After a dilation with scale factor ${k}, what is the new length?`,
        initialEquation: `x = ${image}`,
        solution: image
    };
};

const generateQuadraticExpand = () => {
    // Expand factored form to standard form
    const p = randomInt(-5, 5);
    const q = randomInt(-5, 5);
    const a = randomChoice([1, -1, 2, -2]);

    // a(x - p)(x - q) = ax² - a(p+q)x + apq
    const bCoeff = -a * (p + q);
    const c = a * p * q;

    const aStr = a === 1 ? '' : a === -1 ? '-' : a.toString();
    const bStr = bCoeff === 0 ? '' : bCoeff > 0 ? ` + ${bCoeff}x` : ` - ${Math.abs(bCoeff)}x`;
    const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;

    const pStr = p < 0 ? `+ ${Math.abs(p)}` : `- ${p}`;
    const qStr = q < 0 ? `+ ${Math.abs(q)}` : `- ${q}`;

    return {
        id: `im2-quad-expand-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Quadratic Form Conversions",
        type: "equation",
        difficulty: "practice",
        problemText: `Expand to standard form: ${aStr}(x ${pStr})(x ${qStr})`,
        initialEquation: `${aStr}x²${bStr}${cStr}`,
        solution: `${aStr}x²${bStr}${cStr}`
    };
};

const generateQuadraticFactorSimple = () => {
    // Factor simple quadratics: x² + bx + c
    const p = randomInt(-8, 8);
    const q = randomInt(-8, 8);
    const b = p + q;
    const c = p * q;

    const bStr = b === 0 ? '' : b > 0 ? ` + ${b}x` : ` - ${Math.abs(b)}x`;
    const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;

    const pStr = p < 0 ? `+ ${Math.abs(p)}` : `- ${p}`;
    const qStr = q < 0 ? `+ ${Math.abs(q)}` : `- ${q}`;

    return {
        id: `im2-quad-factor-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Factoring Quadratics",
        type: "equation",
        difficulty: "practice",
        problemText: `Factor: x²${bStr}${cStr}`,
        initialEquation: `(x ${pStr})(x ${qStr})`,
        solution: `(x ${pStr})(x ${qStr})`
    };
};

const generateSolveByFactoring = () => {
    // Solve quadratic by factoring
    const p = randomInt(-6, 6);
    const q = randomInt(-6, 6);
    const b = -(p + q);
    const c = p * q;

    const bStr = b === 0 ? '' : b > 0 ? ` + ${b}x` : ` - ${Math.abs(b)}x`;
    const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;

    return {
        id: `im2-solve-factor-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Solving by Factoring",
        type: "equation",
        difficulty: "practice",
        problemText: `Solve by factoring: x²${bStr}${cStr} = 0`,
        initialEquation: `x = ${p} or x = ${q}`,
        solution: `${p}, ${q}`
    };
};

const generateRationalExponent = () => {
    // Evaluate a^(m/n)
    const bases = [4, 8, 9, 16, 25, 27, 64, 81];
    const base = randomChoice(bases);
    const validExps = [];

    // Find valid fractional exponents for this base
    if ([4, 16, 64].includes(base)) validExps.push('1/2', '3/2');
    if ([8, 27, 64].includes(base)) validExps.push('1/3', '2/3', '4/3');
    if ([9, 81].includes(base)) validExps.push('1/2', '3/2');
    if (base === 16) validExps.push('3/4');

    const exp = randomChoice(validExps);
    const [num, den] = exp.split('/').map(Number);

    // Calculate answer
    const root = Math.pow(base, 1/den);
    const ans = Math.pow(root, num);

    return {
        id: `im2-rat-exp-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Rational Exponents",
        type: "equation",
        difficulty: "practice",
        problemText: `Evaluate: ${base}^(${exp})`,
        initialEquation: `${ans}`,
        solution: ans
    };
};

const generateComplexAddSubtract = () => {
    // (a + bi) + (c + di) or similar
    const a = randomInt(-8, 8);
    const b = randomInt(-8, 8);
    const c = randomInt(-8, 8);
    const d = randomInt(-8, 8);
    const op = randomChoice(['+', '-']);

    const realPart = op === '+' ? a + c : a - c;
    const imagPart = op === '+' ? b + d : b - d;

    const bStr = b < 0 ? `- ${Math.abs(b)}i` : `+ ${b}i`;
    const dStr = d < 0 ? `- ${Math.abs(d)}i` : `+ ${d}i`;
    const imagStr = imagPart < 0 ? `- ${Math.abs(imagPart)}i` : `+ ${imagPart}i`;

    return {
        id: `im2-complex-add-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Complex Number Arithmetic",
        type: "equation",
        difficulty: "practice",
        problemText: `Simplify: (${a} ${bStr}) ${op} (${c} ${dStr})`,
        initialEquation: `${realPart} ${imagStr}`,
        solution: `${realPart} ${imagStr}`
    };
};

const generateInverseTrig = () => {
    // Find angle given trig ratio
    const angles = [
        { deg: 30, sin: 0.5, cos: Math.sqrt(3)/2, tan: 1/Math.sqrt(3) },
        { deg: 45, sin: Math.sqrt(2)/2, cos: Math.sqrt(2)/2, tan: 1 },
        { deg: 60, sin: Math.sqrt(3)/2, cos: 0.5, tan: Math.sqrt(3) }
    ];

    const angle = randomChoice(angles);
    const ratio = randomChoice(['sin', 'cos', 'tan']);
    let value;

    if (ratio === 'sin') value = angle.sin;
    else if (ratio === 'cos') value = angle.cos;
    else value = angle.tan;

    return {
        id: `im2-inv-trig-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Inverse Trigonometry",
        type: "equation",
        difficulty: "practice",
        problemText: `Find the angle θ (in degrees) if ${ratio}(θ) = ${value.toFixed(3)}`,
        initialEquation: `θ = ${angle.deg}°`,
        solution: angle.deg
    };
};

// ==========================================
// COURSE: INTEGRATED MATH I (uses existing generators from Algebra 2 / Grade 8)
// ==========================================

const generateRigidTransformation = () => {
    // Rigid transformations in coordinate plane
    const x = randomInt(-5, 5);
    const y = randomInt(-5, 5);
    const transformType = randomChoice(['translation', 'reflection', 'rotation']);

    if (transformType === 'translation') {
        const dx = randomInt(-6, 6);
        const dy = randomInt(-6, 6);
        const newX = x + dx;
        const newY = y + dy;

        return {
            id: `im1-transform-trans-${Date.now()}`,
            topic: "Integrated Math I",
            subtopic: "Translations",
            type: "equation",
            difficulty: "practice",
            problemText: `Point (${x}, ${y}) is translated by (${dx}, ${dy}). Find the new coordinates.`,
            initialEquation: `(${newX}, ${newY})`,
            solution: `(${newX}, ${newY})`
        };
    } else if (transformType === 'reflection') {
        const axis = randomChoice(['x-axis', 'y-axis']);
        const newX = axis === 'y-axis' ? -x : x;
        const newY = axis === 'x-axis' ? -y : y;

        return {
            id: `im1-transform-refl-${Date.now()}`,
            topic: "Integrated Math I",
            subtopic: "Reflections",
            type: "equation",
            difficulty: "practice",
            problemText: `Point (${x}, ${y}) is reflected over the ${axis}. Find the new coordinates.`,
            initialEquation: `(${newX}, ${newY})`,
            solution: `(${newX}, ${newY})`
        };
    } else {
        // 90° rotation around origin
        const newX = -y;
        const newY = x;

        return {
            id: `im1-transform-rot-${Date.now()}`,
            topic: "Integrated Math I",
            subtopic: "Rotations",
            type: "equation",
            difficulty: "practice",
            problemText: `Point (${x}, ${y}) is rotated 90° counterclockwise around the origin. Find the new coordinates.`,
            initialEquation: `(${newX}, ${newY})`,
            solution: `(${newX}, ${newY})`
        };
    }
};

// ==========================================
// ADDITIONAL IM-2 GENERATORS
// ==========================================

const generateTriangleAngles = () => {
    // Find missing angle in triangle (angle sum = 180°)
    const angle1 = randomInt(30, 80);
    const angle2 = randomInt(30, 100);
    const angle3 = 180 - angle1 - angle2;

    // Ensure valid triangle
    if (angle3 <= 0 || angle3 >= 180) {
        return generateTriangleAngles(); // Retry
    }

    return {
        id: `im2-tri-angles-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Triangle Angles",
        type: "equation",
        difficulty: "practice",
        problemText: `A triangle has angles measuring ${angle1}° and ${angle2}°. Find the measure of the third angle x.`,
        initialEquation: `x = ${angle3}°`,
        solution: angle3
    };
};

const generateAngleRelationships = () => {
    // Supplementary, complementary, or vertical angles
    const type = randomChoice(['complementary', 'supplementary', 'vertical']);

    if (type === 'complementary') {
        const angle1 = randomInt(20, 70);
        const angle2 = 90 - angle1;

        return {
            id: `im2-angle-comp-${Date.now()}`,
            topic: "Integrated Math II",
            subtopic: "Angle Relationships",
            type: "equation",
            difficulty: "practice",
            problemText: `Two angles are complementary. If one angle measures ${angle1}°, find the measure of the other angle x.`,
            initialEquation: `x = ${angle2}°`,
            solution: angle2
        };
    } else if (type === 'supplementary') {
        const angle1 = randomInt(60, 140);
        const angle2 = 180 - angle1;

        return {
            id: `im2-angle-supp-${Date.now()}`,
            topic: "Integrated Math II",
            subtopic: "Angle Relationships",
            type: "equation",
            difficulty: "practice",
            problemText: `Two angles are supplementary. If one angle measures ${angle1}°, find the measure of the other angle x.`,
            initialEquation: `x = ${angle2}°`,
            solution: angle2
        };
    } else {
        // Vertical angles are equal
        const angle = randomInt(40, 140);

        return {
            id: `im2-angle-vert-${Date.now()}`,
            topic: "Integrated Math II",
            subtopic: "Angle Relationships",
            type: "equation",
            difficulty: "practice",
            problemText: `Two angles are vertical angles. If one angle measures ${angle}°, find the measure of the vertical angle x.`,
            initialEquation: `x = ${angle}°`,
            solution: angle
        };
    }
};

const generateProportionalReasoning = () => {
    // Proportional relationships and cross-multiplication
    const a = randomInt(2, 12);
    const b = randomInt(2, 15);
    const k = randomInt(2, 6);
    const c = a * k;
    const x = b * k;

    return {
        id: `im2-proportion-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Proportional Reasoning",
        type: "equation",
        difficulty: "practice",
        problemText: `If ${a}/${b} = ${c}/x, find x.`,
        initialEquation: `x = ${x}`,
        solution: x
    };
};

const generateQuadraticStandardToVertex = () => {
    // Convert ax² + bx + c to a(x - h)² + k
    // Using h = -b/(2a), k = c - b²/(4a)
    const a = randomChoice([1, -1, 2, -2]);
    const h = randomInt(-4, 4);
    const k = randomInt(-6, 6);

    // Start from vertex form: a(x - h)² + k
    // Expand to: ax² - 2ahx + ah² + k
    const b = -2 * a * h;
    const c = a * h * h + k;

    const aStr = a === 1 ? '' : a === -1 ? '-' : a.toString();
    const bStr = b === 0 ? '' : b > 0 ? ` + ${b}x` : ` - ${Math.abs(b)}x`;
    const cStr = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;

    const hSign = h < 0 ? '+' : '-';
    const hAbs = Math.abs(h);
    const kSign = k < 0 ? '-' : '+';
    const kAbs = Math.abs(k);

    return {
        id: `im2-std-to-vtx-${Date.now()}`,
        topic: "Integrated Math II",
        subtopic: "Form Conversions",
        type: "equation",
        difficulty: "challenge",
        problemText: `Convert to vertex form: ${aStr}x²${bStr}${cStr}`,
        initialEquation: `${aStr}(x ${hSign} ${hAbs})² ${kSign} ${kAbs}`,
        solution: `${aStr}(x ${hSign} ${hAbs})² ${kSign} ${kAbs}`
    };
};

// ==========================================
// MAIN GENERATOR
// ==========================================

export const generateProblem = (course, unit, subtopic) => {
    // Default fallback if parameters are missing
    if (!course) return generateTwoStep();

    // GRADE 6
    if (course === "Grade 6") {
        if (subtopic?.includes("Area")) return generateAreaOfPolygon();
        if (subtopic?.includes("Ratios") || subtopic?.includes("Equivalent")) return generateRatios();
        if (subtopic?.includes("Unit Rate")) return generateUnitRate();
        if (subtopic?.includes("Fraction")) return generateFractionDivision();
        if (subtopic?.includes("Arithmetic")) return generateArithmetic();
        if (subtopic?.includes("Expression")) return generateWriteExpression();
        if (subtopic?.includes("Absolute") || subtopic?.includes("Rational")) return generateRationalNumbers();
        if (subtopic?.includes("Mean") || subtopic?.includes("Data")) return generateMeanMedian();
        return generateArithmetic(); // Fallback
    }

    // GRADE 7
    if (course === "Grade 7") {
        if (subtopic?.includes("Scale")) return generateScaleFactor();
        if (subtopic?.includes("Proportion")) return generateProportion();
        if (subtopic?.includes("Circumference")) return generateCircleCircumference();
        if (subtopic?.includes("Area")) return generateCircleArea();
        if (subtopic?.includes("Percent")) return generatePercentage();
        if (subtopic?.includes("Integer")) return generateIntegersTwoOp();
        if (subtopic?.includes("Equation")) return generateTwoStep();
        if (subtopic?.includes("Angle") || subtopic?.includes("Supplement")) return generateAnglePairs();
        if (subtopic?.includes("Probability")) return generateSimpleProbability();
        return generateIntegersTwoOp(); // Fallback
    }

    // GRADE 8
    if (course === "Grade 8") {
        // Unit 3: Linear Relationships — lesson-matched subtopics
        if (subtopic?.includes("Slope-Intercept")) return generateSlopeIntercept();
        if (subtopic?.includes("Equation from Two Points")) return generateEquationFromPoints();
        if (subtopic?.includes("Horizontal & Vertical")) return generateHorizVertLine();
        if (subtopic?.includes("Slope")) return generateSlopeFromPoints(); // broad fallback
        // Unit 4: Linear Equations & Systems — lesson-matched subtopics
        if (subtopic?.includes("Solving Linear Equations")) return generateLinearEquationSolve();
        if (subtopic?.includes("One/None/Infinite")) return generateEquationSolutionCount();
        if (subtopic?.includes("Variables on Both Sides")) return generateVariablesBothSides();
        if (subtopic?.includes("Systems of Equations (Graphing)") || subtopic?.includes("Systems by Graphing")) return generateSystemSubstitution();
        if (subtopic?.includes("System")) return generateSystemSubstitution();
        if (subtopic?.includes("Equation") || subtopic?.includes("Linear")) return generateLinearEquationSolve();
        // Unit 5: Functions & Volume — lesson-matched subtopics
        if (subtopic?.includes("Is It a Function")) return generateFunctionDefinition();
        if (subtopic?.includes("Volume of Cone") || subtopic?.includes("Cone")) return generateConeVolume();
        if (subtopic?.includes("Volume of Cylinder") || subtopic?.includes("Cylinder")) return generateVolume();
        if (subtopic?.includes("Volume")) return generateVolume();
        if (subtopic?.includes("Function")) return generateFunctionIO();
        if (subtopic?.includes("Linear vs. Non-Linear")) return generateFunctionIO();
        // Unit 6: Associations in Data — lesson-matched subtopics
        if (subtopic?.includes("Scatter Plot Interpretation")) return generateScatterPlotInterpret();
        if (subtopic?.includes("Two-Way")) return generateTwoWayTable();
        if (subtopic?.includes("Slope of Fitted")) return generateScatterPlotTrend();
        if (subtopic?.includes("Bivariate") || subtopic?.includes("Scatter") || subtopic?.includes("Best Fit")) return generateScatterPlotTrend();
        // Unit 7: Exponents & Scientific Notation — lesson-matched subtopics
        if (subtopic?.includes("Product Rule")) return generateExponentProductRule();
        if (subtopic?.includes("Quotient Rule")) return generateExponentQuotientRule();
        if (subtopic?.includes("Power of a Power")) return generateExponentPowerRule();
        if (subtopic?.includes("Zero and Negative")) return generateZeroNegativeExponents();
        if (subtopic?.includes("Rational Bases")) return generateRationalBaseExponent();
        if (subtopic?.includes("Combining Bases")) return generateCombiningBases();
        if (subtopic?.includes("Conversion")) return generateSciNotationConvert();
        if (subtopic?.includes("Multiply & Divide")) return generateSciNotationMultDiv();
        if (subtopic?.includes("Add & Subtract")) return generateSciNotationAddSub();
        // Broad fallbacks for generic keyword matches
        if (subtopic?.includes("Exponent") || subtopic?.includes("Properties")) return generateExponentProductRule();
        if (subtopic?.includes("Scientific")) return generateSciNotationConvert();
        if (subtopic?.includes("Pythagorean")) return generatePythagorean();
        if (subtopic?.includes("Transform")) return generateTriangleCongruence();
        return generateTwoStep(); // Fallback
    }

    // ALGEBRA 1
    if (course === "Algebra 1") {
        if (subtopic?.includes("One-Step")) return generateOneStep();
        if (subtopic?.includes("Two-Step")) return generateTwoStep();
        if (subtopic?.includes("Variables")) return generateVariablesBothSides();
        if (subtopic?.includes("Distribution")) return generateDistribution();
        if (subtopic?.includes("Inequalities")) return generateInequality();
        if (subtopic?.includes("Absolute")) return generateAbsoluteValue();
        if (subtopic?.includes("Elimination")) return generateSystemElimination();
        if (subtopic?.includes("Substitution") || subtopic?.includes("System")) return generateSystemSubstitution();
        if (subtopic?.includes("Exponential")) return generateExponentialIntro();
        if (subtopic?.includes("Quadratic") || subtopic?.includes("Factor")) return generateQuadraticIntro();
        if (subtopic?.includes("Mean") || subtopic?.includes("Statistic")) return generateMeanMedianMode();
        if (subtopic?.includes("Correlation") || subtopic?.includes("Scatter")) return generateCorrelation();
        if (subtopic?.includes("Domain") || subtopic?.includes("Function")) return generateDomainRange();
        if (subtopic?.includes("Vertex")) return generateQuadraticVertex();
        return generateTwoStep(); // Fallback
    }

    // GEOMETRY
    if (course === "Geometry") {
        if (subtopic?.includes("Distance")) return generateDistance();
        if (subtopic?.includes("Midpoint")) return generateMidpoint();
        if (subtopic?.includes("Triangle")) return generateTriangleCongruence();
        if (subtopic?.includes("Similar")) return generateSimilarTriangles();
        if (subtopic?.includes("SOH") || subtopic?.includes("Trig")) return generateTrigBasic();
        if (subtopic?.includes("Surface")) return generateSurfaceArea();
        if (subtopic?.includes("Volume")) return generateVolume();
        if (subtopic?.includes("Arc") || subtopic?.includes("Circle")) return generateCircleProperties();
        if (subtopic?.includes("Conditional") || subtopic?.includes("Independent") || subtopic?.includes("Probability")) return generateConditionalProbability();
        return generateDistance();
    }

    // ALGEBRA 2
    if (course === "Algebra 2") {
        if (subtopic?.includes("Arithmetic Seq")) return generateArithmeticSequence();
        if (subtopic?.includes("Geometric Seq")) return generateGeometricSequence();
        if (subtopic?.includes("Factor")) return generateQuadraticFactor();
        if (subtopic?.includes("Rational")) return generateRationalFunction();
        if (subtopic?.includes("Complex")) return generateComplexArithmetic();
        if (subtopic?.includes("Exponential") || subtopic?.includes("Growth") || subtopic?.includes("Decay")) return generateExponentialGrowthDecay();
        if (subtopic?.includes("Log")) return generateLogBasic();
        if (subtopic?.includes("Unit Circle") || subtopic?.includes("Trig")) return generateTrigFunction();
        if (subtopic?.includes("Transform") || subtopic?.includes("Shift")) return generateTransformationDescription();
        if (subtopic?.includes("Normal") || subtopic?.includes("Inference")) return generateNormalDistribution();
        return generateQuadraticFactor();
    }

    // INTEGRATED MATH I
    if (course === "Integrated Math I") {
        // Unit 1: Sequences and Patterns
        if (subtopic?.includes("Arithmetic Sequence")) return generateArithmeticSequence();
        if (subtopic?.includes("Geometric Sequence")) return generateGeometricSequence();
        if (subtopic?.includes("Sequence")) return generateArithmeticSequence(); // Default to arithmetic

        // Unit 2: Rigid Transformations and Congruence
        if (subtopic?.includes("Rotation")) return generateRigidTransformation();
        if (subtopic?.includes("Reflection")) return generateRigidTransformation();
        if (subtopic?.includes("Translation")) return generateRigidTransformation();
        if (subtopic?.includes("Transform")) return generateRigidTransformation();
        if (subtopic?.includes("Congruence")) return generateTriangleCongruence();

        // Unit 3: Linear Functions
        if (subtopic?.includes("Slope-Intercept")) return generateSlopeIntercept();
        if (subtopic?.includes("Two Points") || subtopic?.includes("Equation from")) return generateEquationFromPoints();
        if (subtopic?.includes("Horizontal") || subtopic?.includes("Vertical")) return generateHorizVertLine();
        if (subtopic?.includes("Slope")) return generateSlope();
        if (subtopic?.includes("Linear")) return generateSlopeIntercept();

        // Unit 4: Linear Equations and Systems
        if (subtopic?.includes("Multi-Step")) return generateLinearEquationSolve();
        if (subtopic?.includes("Variables on Both")) return generateVariablesBothSides();
        if (subtopic?.includes("Substitution")) return generateSystemSubstitution();
        if (subtopic?.includes("Elimination")) return generateSystemElimination();
        if (subtopic?.includes("Graphing") && subtopic?.includes("System")) return generateSystemGraphing();
        if (subtopic?.includes("System")) return generateSystemSubstitution();
        if (subtopic?.includes("Equation")) return generateLinearEquationSolve();

        // Unit 5: Coordinate Geometry
        if (subtopic?.includes("Distance")) return generateDistance();
        if (subtopic?.includes("Midpoint")) return generateMidpoint();
        if (subtopic?.includes("Transform")) return generateRigidTransformation();
        if (subtopic?.includes("Proof")) return generateDistance(); // Placeholder for coordinate proofs

        // Unit 6: Two-Variable Statistics
        if (subtopic?.includes("Scatter")) return generateScatterPlotInterpret();
        if (subtopic?.includes("Line of Best Fit")) return generateScatterPlotInterpret();
        if (subtopic?.includes("Correlation")) return generateCorrelation();
        if (subtopic?.includes("Two-Way")) return generateTwoWayTable();
        if (subtopic?.includes("Bivariate")) return generateCorrelation();

        // Unit 7: Quadratic Functions
        if (subtopic?.includes("Graphing")) return generateQuadraticIntro();
        if (subtopic?.includes("Vertex")) return generateQuadraticVertex();
        if (subtopic?.includes("Solving by Factoring")) return generateSolveByFactoring();
        if (subtopic?.includes("Factor")) return generateQuadraticFactorSimple();
        if (subtopic?.includes("Quadratic Formula")) return generateQuadraticFactor();
        if (subtopic?.includes("Quadratic")) return generateQuadraticIntro();

        return generateSlopeIntercept(); // Default fallback
    }

    // INTEGRATED MATH II
    if (course === "Integrated Math II") {
        // Unit 1: Convincing Arguments
        if (subtopic?.includes("Triangle Inequality")) return generateTriangleInequality();
        if (subtopic?.includes("Triangle Angles")) return generateTriangleAngles();
        if (subtopic?.includes("Angle Relationships")) return generateAngleRelationships();
        if (subtopic?.includes("Triangle") || subtopic?.includes("Congruence") || subtopic?.includes("Proof")) return generateTriangleCongruence();

        // Unit 2: Similarity
        if (subtopic?.includes("Proportional Reasoning")) return generateProportionalReasoning();
        if (subtopic?.includes("Dilation") || subtopic?.includes("Scale")) return generateDilation();
        if (subtopic?.includes("Similar")) return generateSimilarTriangles();

        // Unit 3: Right Triangle Trigonometry
        if (subtopic?.includes("Special Right")) return generateSpecialRightTriangle();
        if (subtopic?.includes("Inverse Trig") || subtopic?.includes("Finding Angles")) return generateInverseTrig();
        if (subtopic?.includes("SOH") || subtopic?.includes("Trig") || subtopic?.includes("sin") || subtopic?.includes("cos") || subtopic?.includes("tan")) return generateTrigBasic();

        // Unit 4: Introduction to Quadratic Functions
        if (subtopic?.includes("Form Conversion") && subtopic?.includes("Vertex")) return generateQuadraticStandardToVertex();
        if (subtopic?.includes("Expand") || subtopic?.includes("Form Conversion")) return generateQuadraticExpand();
        if (subtopic?.includes("Vertex Form")) return generateQuadraticVertex();
        if (subtopic?.includes("Graphing")) return generateQuadraticIntro();

        // Unit 5: Quadratic Equations
        if (subtopic?.includes("Solving by Factoring") || subtopic?.includes("Solve") && subtopic?.includes("Factor")) return generateSolveByFactoring();
        if (subtopic?.includes("Factor")) return generateQuadraticFactorSimple();
        if (subtopic?.includes("Quadratic Formula")) return generateQuadraticFactor();

        // Unit 6: Complex Numbers and Rational Exponents
        if (subtopic?.includes("Rational Exponent")) return generateRationalExponent();
        if (subtopic?.includes("Complex") && (subtopic?.includes("Add") || subtopic?.includes("Subtract"))) return generateComplexAddSubtract();
        if (subtopic?.includes("Complex")) return generateComplexArithmetic();

        return generateQuadraticFactorSimple(); // Fallback
    }

    return generateTwoStep();
};

// Map specific units to their subtopics
const manualUnitMappings = {
    "Grade 6": {
        "Unit 1: Area and Surface Area": ["Area of Polygons", "Surface Area of Prisms"],
        "Unit 2: Introducing Ratios": ["Equivalent Ratios", "Ratio Tables"],
        "Unit 3: Unit Rates and Percentages": ["Unit Rates", "Percentage of a Number"],
        "Unit 4: Dividing Fractions": ["Fraction Division", "Mixed Number Division"],
        "Unit 5: Arithmetic in Base Ten": ["Arithmetic Operations", "Decimal Operations"],
        "Unit 6: Expressions and Equations": ["Writing Expressions", "One-Step Equations"],
        "Unit 7: Rational Numbers": ["Absolute Value", "Rational Number Ordering"],
        "Unit 8: Data Sets and Distributions": ["Mean & Median", "Box Plots"],
        "Unit 9: Putting it All Together": ["Arithmetic Operations", "Equivalent Ratios", "Writing Expressions"]
    },
    "Grade 7": {
        "Unit 1: Scale Drawings": ["Scale Factors", "Scale Drawings"],
        "Unit 2: Introducing Proportional Relationships": ["Solving Proportions"],
        "Unit 3: Measuring Circles": ["Circumference", "Area of Circles"],
        "Unit 4: Proportional Relationships and Percentages": ["Percent Increase/Decrease"],
        "Unit 5: Rational Number Arithmetic": ["Integer Operations"],
        "Unit 6: Expressions, Equations, and Inequalities": ["Two-Step Equations", "Inequalities"],
        "Unit 7: Angles, Triangles, and Prisms": ["Supplementary Angles", "Triangle Angles", "Surface Area"],
        "Unit 8: Probability and Sampling": ["Simple Probability"],
        "Unit 9: Putting it All Together": ["Solving Proportions", "Percent Increase/Decrease", "Integer Operations"]
    },
    "Grade 8": {
        "Unit 1: Rigid Transformations and Congruence": ["Transformations", "Similar Triangles"],
        "Unit 2: Dilations, Similarity, and Introducing Slope": ["Slope", "Similar Triangles"],
        "Unit 3: Linear Relationships": [
            "Slope",
            "Slope-Intercept Form",
            "Equation from Two Points",
            "Horizontal & Vertical Lines"
        ],
        "Unit 4: Linear Equations and Linear Systems": [
            "Solving Linear Equations",
            "Variables on Both Sides",
            "One/None/Infinite Solutions",
            "Systems of Equations (Graphing)",
            "Systems (Substitution)",
            "Systems (Elimination)"
        ],
        "Unit 5: Functions and Volume": [
            "Is It a Function?",
            "Function Evaluation",
            "Linear vs. Non-Linear Functions",
            "Volume of Cylinders",
            "Volume of Cones"
        ],
        "Unit 6: Associations in Data": [
            "Scatter Plot Interpretation",
            "Line of Best Fit",
            "Slope of Fitted Line",
            "Two-Way Tables",
            "Bivariate Data Analysis"
        ],
        "Unit 7: Exponents and Scientific Notation": [
            "Product Rule of Exponents",
            "Quotient Rule of Exponents",
            "Power of a Power Rule",
            "Zero and Negative Exponents",
            "Rational Bases",
            "Combining Bases (Power of a Product)",
            "Scientific Notation Conversion",
            "Multiply & Divide in Scientific Notation",
            "Add & Subtract in Scientific Notation"
        ],
        "Unit 8: Pythagorean Theorem and Irrational Numbers": ["Pythagorean Theorem"],
        "Unit 9: Putting it All Together": ["Slope", "Systems (Substitution)", "Properties of Exponents"]
    },
    "Algebra 1": {
        "Unit 1: One-Variable Statistics": ["Mean, Median, Mode"],
        "Unit 2: Linear Equations, Inequalities, and Systems": ["One-Step Equations", "Two-Step Equations", "Variables on Both Sides", "Systems by Elimination", "Linear Inequalities"],
        "Unit 3: Two-Variable Statistics": ["Correlation", "Scatter Plot Trends"],
        "Unit 4: Functions": ["Function Evaluation", "Domain and Range"],
        "Unit 5: Introduction to Exponential Functions": ["Exponential Growth"],
        "Unit 6: Introduction to Quadratic Functions": ["Vertex Form", "Graphing Quadratics"],
        "Unit 7: Quadratic Equations": ["Solving Quadratics (Factoring)", "Quadratic Formula"],
        "Unit 8: Putting it All Together": ["Two-Step Equations", "Systems by Elimination", "Exponential Growth"]
    },
    "Geometry": {
        "Unit 1: Constructions and Rigid Transformations": ["Triangle Congruence"],
        "Unit 2: Congruence": ["Triangle Congruence"],
        "Unit 3: Similarity": ["Similar Triangles"],
        "Unit 4: Right Triangle Trigonometry": ["SOH-CAH-TOA"],
        "Unit 5: Solid Geometry": ["Surface Area", "Volume"],
        "Unit 6: Coordinate Geometry": ["Distance Formula", "Midpoint Formula"],
        "Unit 7: Circles": ["Arc Length"],
        "Unit 8: Conditional Probability": ["Independent Events", "Conditional Probability"],
        "Unit 9: Putting it All Together": ["Distance Formula", "SOH-CAH-TOA", "Volume"]
    },
    "Algebra 2": {
        "Unit 1: Sequences and Functions": ["Arithmetic Sequences", "Geometric Sequences"],
        "Unit 2: Polynomials and Rational Functions": ["Factoring Quadratics", "Simplifying Rational Expressions"],
        "Unit 3: Complex Numbers and Rational Exponents": ["Complex Arithmetic"],
        "Unit 4: Exponential Equations and Logarithms": ["Exponential Growth/Decay", "Logarithms Intro"],
        "Unit 5: Transformations of Functions": ["Function Transformations", "Shifts and Reflections"],
        "Unit 6: Trigonometric Functions": ["Unit Circle Values"],
        "Unit 7: Statistical Inferences": ["Normal Distribution", "Empirical Rule"],
        "Unit 8: Putting it All Together": ["Factoring Quadratics", "Logarithms Intro", "Unit Circle Values"]
    },
    "Integrated Math I": {
        "Unit 1: Sequences and Patterns": [
            "Arithmetic Sequences",
            "Geometric Sequences",
            "Linear Patterns",
            "Sequence Notation"
        ],
        "Unit 2: Rigid Transformations and Congruence": [
            "Transformations",
            "Rotations",
            "Reflections",
            "Translations",
            "Triangle Congruence"
        ],
        "Unit 3: Linear Functions": [
            "Slope",
            "Slope-Intercept Form",
            "Equation from Two Points",
            "Horizontal & Vertical Lines",
            "Comparing Linear Functions"
        ],
        "Unit 4: Linear Equations and Systems": [
            "Multi-Step Equations",
            "Variables on Both Sides",
            "System by Substitution",
            "System by Elimination",
            "System by Graphing"
        ],
        "Unit 5: Coordinate Geometry": [
            "Distance Formula",
            "Midpoint Formula",
            "Transformations on the Plane",
            "Coordinate Proofs"
        ],
        "Unit 6: Two-Variable Statistics": [
            "Scatter Plots",
            "Line of Best Fit",
            "Correlation",
            "Bivariate Data",
            "Two-Way Tables"
        ],
        "Unit 7: Quadratic Functions": [
            "Graphing Quadratics",
            "Vertex Form",
            "Factoring Quadratics",
            "Solving by Factoring",
            "Quadratic Formula"
        ]
    },
    "Integrated Math II": {
        "Unit 1: Convincing Arguments": [
            "Triangle Inequality",
            "Triangle Angles",
            "Triangle Congruence",
            "Angle Relationships",
            "Geometric Proofs"
        ],
        "Unit 2: Similarity": [
            "Dilations",
            "Scale Factors",
            "Similar Triangles",
            "Proportional Reasoning"
        ],
        "Unit 3: Right Triangle Trigonometry": [
            "Special Right Triangles",
            "SOH-CAH-TOA",
            "Inverse Trigonometry",
            "Pythagorean Theorem"
        ],
        "Unit 4: Introduction to Quadratic Functions": [
            "Form Conversions",
            "Expanding Factored Form",
            "Vertex Form",
            "Graphing Quadratics"
        ],
        "Unit 5: Quadratic Equations": [
            "Factoring Quadratics",
            "Solving by Factoring",
            "Quadratic Formula",
            "Zero Product Property"
        ],
        "Unit 6: Complex Numbers and Rational Exponents": [
            "Rational Exponents",
            "Complex Number Arithmetic",
            "Complex Addition and Subtraction",
            "Imaginary Unit"
        ]
    }
};

// Build the full curriculum object
export const imCurriculum = {};

// 1. Initialize with all courses/units from JSON
Object.keys(curriculumData).forEach(course => {
    imCurriculum[course] = {};
    const courseMappings = manualUnitMappings[course] || {};

    if (Array.isArray(curriculumData[course])) {
        curriculumData[course].forEach(unit => {
            // Use manual mapping (from nested object) if exists, otherwise default
            imCurriculum[course][unit] = courseMappings[unit] || ["General Practice"];
        });
    }
});
