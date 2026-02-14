#!/usr/bin/env node
/**
 * Expands problemBank.json with concept-based problems at 3 difficulty tiers.
 * Run: node scripts/expandProblemBank.mjs
 */
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const bankPath = join(__dirname, '..', 'src', 'data', 'problemBank.json');

// Read existing bank to preserve any visualData entries
const existing = JSON.parse(readFileSync(bankPath, 'utf8'));

// Helper to get existing problems for a unit (preserve visualData etc)
const getExisting = (course, unit) => existing?.[course]?.[unit] || [];

// The expanded bank — concept-based, 3 difficulty tiers per concept
const bank = {
    "Grade 6": {
        "Unit 1: Area and Surface Area": [
            // Keep existing parallelogram with visualData
            ...getExisting("Grade 6", "Unit 1: Area and Surface Area"),
            { id: "g6-u1-area-e", topic: "Grade 6", subtopic: "Area of Polygons", type: "equation", difficulty: "intro", problemText: "Find the area of a rectangle with length 5 and width 3.", initialEquation: "5 × 3 = x", solution: 15 },
            { id: "g6-u1-area-m", topic: "Grade 6", subtopic: "Area of Polygons", type: "equation", difficulty: "practice", problemText: "Find the area of a triangle with base 10 and height 6.", initialEquation: "(10 × 6) / 2 = x", solution: 30 },
            { id: "g6-u1-area-h", topic: "Grade 6", subtopic: "Area of Polygons", type: "equation", difficulty: "challenge", problemText: "Find the area of a trapezoid with bases 8 and 12 and height 5.", initialEquation: "((8 + 12) × 5) / 2 = x", solution: 50 },
            { id: "g6-u1-sa-e", topic: "Grade 6", subtopic: "Surface Area of Prisms", type: "equation", difficulty: "intro", problemText: "Find the surface area of a cube with side length 3.", initialEquation: "6 × 3² = x", solution: 54 },
            { id: "g6-u1-sa-m", topic: "Grade 6", subtopic: "Surface Area of Prisms", type: "equation", difficulty: "practice", problemText: "Find the surface area of a box: l=4, w=3, h=2.", initialEquation: "2(4×3 + 4×2 + 3×2) = x", solution: 52 },
        ],
        "Unit 2: Introducing Ratios": [
            ...getExisting("Grade 6", "Unit 2: Introducing Ratios"),
            { id: "g6-u2-ratio-m", topic: "Grade 6", subtopic: "Equivalent Ratios", type: "equation", difficulty: "practice", problemText: "Find x: 3/5 = 9/x", initialEquation: "3/5 = 9/x", solution: 15 },
            { id: "g6-u2-ratio-h", topic: "Grade 6", subtopic: "Equivalent Ratios", type: "equation", difficulty: "challenge", problemText: "A recipe uses 4 cups flour for every 6 cups sugar. How much flour for 15 cups sugar?", initialEquation: "4/6 = x/15", solution: 10 },
        ],
        "Unit 3: Unit Rates and Percentages": [
            ...getExisting("Grade 6", "Unit 3: Unit Rates and Percentages"),
            { id: "g6-u3-rate-m", topic: "Grade 6", subtopic: "Unit Rates", type: "equation", difficulty: "practice", problemText: "A car travels 240 miles in 4 hours. What is the speed in mph?", initialEquation: "240 / 4 = x", solution: 60 },
            { id: "g6-u3-pct-h", topic: "Grade 6", subtopic: "Percentage of a Number", type: "equation", difficulty: "challenge", problemText: "What is 35% of 80?", initialEquation: "0.35 × 80 = x", solution: 28 },
        ],
        "Unit 4: Dividing Fractions": [
            ...getExisting("Grade 6", "Unit 4: Dividing Fractions"),
            { id: "g6-u4-frac-m", topic: "Grade 6", subtopic: "Fraction Division", type: "equation", difficulty: "practice", problemText: "Divide: (3/4) ÷ (1/2)", initialEquation: "(3/4) × (2/1) = x", solution: 1.5 },
            { id: "g6-u4-frac-h", topic: "Grade 6", subtopic: "Mixed Number Division", type: "equation", difficulty: "challenge", problemText: "Divide: 2½ ÷ ¾. Express as a decimal.", initialEquation: "(5/2) ÷ (3/4) = x", solution: 3.333 },
        ],
        "Unit 5: Arithmetic in Base Ten": [
            ...getExisting("Grade 6", "Unit 5: Arithmetic in Base Ten"),
            { id: "g6-u5-arith-m", topic: "Grade 6", subtopic: "Arithmetic Operations", type: "equation", difficulty: "practice", problemText: "Calculate: 347 + 568", initialEquation: "347 + 568 = x", solution: 915 },
            { id: "g6-u5-dec-h", topic: "Grade 6", subtopic: "Decimal Operations", type: "equation", difficulty: "challenge", problemText: "Calculate: 3.75 × 2.4", initialEquation: "3.75 × 2.4 = x", solution: 9 },
        ],
        "Unit 6: Expressions and Equations": [
            ...getExisting("Grade 6", "Unit 6: Expressions and Equations"),
            { id: "g6-u6-expr-m", topic: "Grade 6", subtopic: "Writing Expressions", type: "equation", difficulty: "practice", problemText: "Evaluate 3a + 2 when a = 4.", initialEquation: "3(4) + 2 = x", solution: 14 },
            { id: "g6-u6-eq-h", topic: "Grade 6", subtopic: "One-Step Equations", type: "equation", difficulty: "challenge", problemText: "Solve: x + 7 = 15", initialEquation: "x + 7 = 15", solution: 8 },
        ],
        "Unit 7: Rational Numbers": [
            { id: "g6-u7-abs-e", topic: "Grade 6", subtopic: "Absolute Value", type: "number-line", difficulty: "intro", problemText: "Find |−3|.", initialEquation: "|−3| = x", solution: 3 },
            { id: "g6-u7-abs-m", topic: "Grade 6", subtopic: "Absolute Value", type: "number-line", difficulty: "practice", problemText: "Find |−12|.", initialEquation: "|−12| = x", solution: 12 },
            { id: "g6-u7-ord-h", topic: "Grade 6", subtopic: "Rational Number Ordering", type: "number-line", difficulty: "challenge", problemText: "Order from least to greatest: −3, 1, −7, 4, 0. What is the smallest?", initialEquation: "min(−3, 1, −7, 4, 0) = x", solution: -7 },
        ],
        "Unit 8: Data Sets and Distributions": [
            ...getExisting("Grade 6", "Unit 8: Data Sets and Distributions"),
            { id: "g6-u8-mean-m", topic: "Grade 6", subtopic: "Mean & Median", type: "statistics", difficulty: "practice", problemText: "Find the mean of: 4, 8, 6, 10, 12", initialEquation: "(4 + 8 + 6 + 10 + 12) / 5 = x", solution: 8 },
            { id: "g6-u8-med-h", topic: "Grade 6", subtopic: "Mean & Median", type: "statistics", difficulty: "challenge", problemText: "Find the median of: 3, 7, 1, 9, 5, 11, 2", initialEquation: "sorted: 1,2,3,5,7,9,11 → median = x", solution: 5 },
        ],
        "Unit 9: Putting it All Together": [
            { id: "g6-u9-rev-e", topic: "Grade 6", subtopic: "Arithmetic Operations", type: "equation", difficulty: "intro", problemText: "Calculate: 15 × 8", initialEquation: "15 × 8 = x", solution: 120 },
            { id: "g6-u9-rev-m", topic: "Grade 6", subtopic: "Equivalent Ratios", type: "equation", difficulty: "practice", problemText: "Find x: 5/8 = 20/x", initialEquation: "5/8 = 20/x", solution: 32 },
            { id: "g6-u9-rev-h", topic: "Grade 6", subtopic: "Writing Expressions", type: "equation", difficulty: "challenge", problemText: "Evaluate 2(a + b) − c when a=3, b=5, c=4.", initialEquation: "2(3 + 5) − 4 = x", solution: 12 },
        ],
    },
    "Grade 7": {
        "Unit 1: Scale Drawings": [
            ...getExisting("Grade 7", "Unit 1: Scale Drawings"),
            { id: "g7-u1-scale-m", topic: "Grade 7", subtopic: "Scale Factors", type: "equation", difficulty: "practice", problemText: "Scale is 1:50. Actual length is 200 cm. Drawing length?", initialEquation: "200 / 50 = x", solution: 4 },
            { id: "g7-u1-scale-h", topic: "Grade 7", subtopic: "Scale Factors", type: "equation", difficulty: "challenge", problemText: "A map scale is 1 cm = 25 km. Two cities are 6.5 cm apart on the map. Actual distance?", initialEquation: "6.5 × 25 = x", solution: 162.5 },
        ],
        "Unit 2: Introducing Proportional Relationships": [
            ...getExisting("Grade 7", "Unit 2: Introducing Proportional Relationships"),
            { id: "g7-u2-prop-m", topic: "Grade 7", subtopic: "Solving Proportions", type: "equation", difficulty: "practice", problemText: "Solve: x/7 = 4", initialEquation: "x / 7 = 4", solution: 28 },
            { id: "g7-u2-prop-h", topic: "Grade 7", subtopic: "Solving Proportions", type: "equation", difficulty: "challenge", problemText: "Solve: 3/x = 12/20", initialEquation: "3/x = 12/20", solution: 5 },
        ],
        "Unit 3: Measuring Circles": [
            ...getExisting("Grade 7", "Unit 3: Measuring Circles"),
            { id: "g7-u3-circ-m", topic: "Grade 7", subtopic: "Circumference", type: "equation", difficulty: "practice", problemText: "Find circumference of a circle with diameter 10. Round to 2 decimals.", initialEquation: "π × 10 = x", solution: 31.42 },
            { id: "g7-u3-area-h", topic: "Grade 7", subtopic: "Area of Circles", type: "equation", difficulty: "challenge", problemText: "Find the area of a circle with radius 7. Round to 2 decimals.", initialEquation: "π × 7² = x", solution: 153.94 },
        ],
        "Unit 4: Proportional Relationships and Percentages": [
            ...getExisting("Grade 7", "Unit 4: Proportional Relationships and Percentages"),
            { id: "g7-u4-pct-m", topic: "Grade 7", subtopic: "Percent Increase/Decrease", type: "equation", difficulty: "practice", problemText: "A shirt was $40. It's now 25% off. What's the sale price?", initialEquation: "40 − (40 × 0.25) = x", solution: 30 },
            { id: "g7-u4-pct-h", topic: "Grade 7", subtopic: "Percent Increase/Decrease", type: "equation", difficulty: "challenge", problemText: "A population grew from 500 to 650. What is the percent increase?", initialEquation: "(650 − 500) / 500 × 100 = x", solution: 30 },
        ],
        "Unit 5: Rational Number Arithmetic": [
            ...getExisting("Grade 7", "Unit 5: Rational Number Arithmetic"),
            { id: "g7-u5-int-m", topic: "Grade 7", subtopic: "Integer Operations", type: "equation", difficulty: "practice", problemText: "Evaluate: −8 + 5 − (−3)", initialEquation: "−8 + 5 − (−3) = x", solution: 0 },
            { id: "g7-u5-int-h", topic: "Grade 7", subtopic: "Integer Operations", type: "equation", difficulty: "challenge", problemText: "Evaluate: (−4)(−6) + (−2)(5)", initialEquation: "(−4)(−6) + (−2)(5) = x", solution: 14 },
        ],
        "Unit 6: Expressions, Equations, and Inequalities": [
            ...getExisting("Grade 7", "Unit 6: Expressions, Equations, and Inequalities"),
            { id: "g7-u6-eq-m", topic: "Grade 7", subtopic: "Two-Step Equations", type: "equation", difficulty: "practice", problemText: "Solve: 3x + 5 = 20", initialEquation: "3x + 5 = 20", solution: 5 },
            { id: "g7-u6-ineq-h", topic: "Grade 7", subtopic: "Inequalities", type: "equation", difficulty: "challenge", problemText: "Solve for boundary: 2x − 4 > 10 (treat as equation)", initialEquation: "2x − 4 = 10", solution: 7 },
        ],
        "Unit 7: Angles, Triangles, and Prisms": [
            ...getExisting("Grade 7", "Unit 7: Angles, Triangles, and Prisms"),
            { id: "g7-u7-angle-m", topic: "Grade 7", subtopic: "Supplementary Angles", type: "equation", difficulty: "practice", problemText: "Two supplementary angles. One is 65°. Find the other.", initialEquation: "65 + x = 180", solution: 115 },
            { id: "g7-u7-tri-h", topic: "Grade 7", subtopic: "Triangle Angles", type: "equation", difficulty: "challenge", problemText: "Triangle angles are x, 2x, and 3x. Find x.", initialEquation: "x + 2x + 3x = 180", solution: 30 },
        ],
        "Unit 8: Probability and Sampling": [
            ...getExisting("Grade 7", "Unit 8: Probability and Sampling"),
            { id: "g7-u8-prob-m", topic: "Grade 7", subtopic: "Simple Probability", type: "statistics", difficulty: "practice", problemText: "A die is rolled. P(even)?", initialEquation: "3/6 = x", solution: 0.5 },
            { id: "g7-u8-prob-h", topic: "Grade 7", subtopic: "Simple Probability", type: "statistics", difficulty: "challenge", problemText: "A bag has 4 red, 3 blue, 5 green. P(not blue)?", initialEquation: "9/12 = x", solution: 0.75 },
        ],
        "Unit 9: Putting it All Together": [
            { id: "g7-u9-rev-e", topic: "Grade 7", subtopic: "Solving Proportions", type: "equation", difficulty: "intro", problemText: "Solve: x/3 = 5", initialEquation: "x / 3 = 5", solution: 15 },
            { id: "g7-u9-rev-m", topic: "Grade 7", subtopic: "Percent Increase/Decrease", type: "equation", difficulty: "practice", problemText: "Find 20% more than 80.", initialEquation: "80 + (80 × 0.20) = x", solution: 96 },
            { id: "g7-u9-rev-h", topic: "Grade 7", subtopic: "Integer Operations", type: "equation", difficulty: "challenge", problemText: "Evaluate: −3(4) + 2(−5) − (−8)", initialEquation: "−12 + (−10) − (−8) = x", solution: -14 },
        ],
    },
    "Grade 8": {
        "Unit 1: Rigid Transformations and Congruence": [
            ...getExisting("Grade 8", "Unit 1: Rigid Transformations and Congruence"),
            { id: "g8-u1-trans-m", topic: "Grade 8", subtopic: "Transformations", type: "visual", difficulty: "practice", problemText: "Reflect point (3, −2) across the y-axis.", initialEquation: "(−3, −2)", solution: null },
            { id: "g8-u1-tri-h", topic: "Grade 8", subtopic: "Similar Triangles", type: "equation", difficulty: "challenge", problemText: "Two similar triangles. Sides 3,4,5 and 6,8,x. Find x.", initialEquation: "5/3 = x/6", solution: 10 },
        ],
        "Unit 2: Dilations, Similarity, and Introducing Slope": [
            ...getExisting("Grade 8", "Unit 2: Dilations, Similarity, and Introducing Slope"),
            { id: "g8-u2-slope-m", topic: "Grade 8", subtopic: "Slope", type: "equation", difficulty: "practice", problemText: "Find slope between (1, 2) and (4, 8).", initialEquation: "(8 − 2) / (4 − 1) = x", solution: 2 },
            { id: "g8-u2-slope-h", topic: "Grade 8", subtopic: "Slope", type: "equation", difficulty: "challenge", problemText: "Find slope between (−3, 5) and (2, −5).", initialEquation: "(−5 − 5) / (2 − (−3)) = x", solution: -2 },
        ],
        "Unit 3: Linear Relationships": [
            ...getExisting("Grade 8", "Unit 3: Linear Relationships"),
            { id: "g8-u3-line-m", topic: "Grade 8", subtopic: "Slope-Intercept Form", type: "equation", difficulty: "practice", problemText: "Find y when x=3 for y = 2x + 1.", initialEquation: "2(3) + 1 = x", solution: 7 },
            { id: "g8-u3-line-h", topic: "Grade 8", subtopic: "Slope-Intercept Form", type: "graphing", difficulty: "challenge", problemText: "Write slope-intercept form: slope = −3, y-intercept = 5. Find y when x=2.", initialEquation: "−3(2) + 5 = x", solution: -1 },
        ],
        "Unit 4: Linear Equations and Linear Systems": [
            ...getExisting("Grade 8", "Unit 4: Linear Equations and Linear Systems"),
            { id: "g8-u4-sys-m", topic: "Grade 8", subtopic: "Systems (Substitution)", type: "equation", difficulty: "practice", problemText: "Solve: y = 2x, y = x + 3. Find x.", initialEquation: "2x = x + 3", solution: 3 },
            { id: "g8-u4-sys-h", topic: "Grade 8", subtopic: "Systems (Elimination)", type: "equation", difficulty: "challenge", problemText: "Solve: x + y = 10, x − y = 4. Find x.", initialEquation: "2x = 14", solution: 7 },
        ],
        "Unit 5: Functions and Volume": [
            ...getExisting("Grade 8", "Unit 5: Functions and Volume"),
            { id: "g8-u5-func-m", topic: "Grade 8", subtopic: "Function Evaluation", type: "equation", difficulty: "practice", problemText: "If f(x) = 3x − 2, find f(5).", initialEquation: "3(5) − 2 = x", solution: 13 },
            { id: "g8-u5-vol-h", topic: "Grade 8", subtopic: "Volume of Cylinders", type: "equation", difficulty: "challenge", problemText: "Volume of a cylinder: r=5, h=10. Round to 2 decimals.", initialEquation: "π(5)²(10) = x", solution: 785.40 },
        ],
        "Unit 6: Associations in Data": [
            ...getExisting("Grade 8", "Unit 6: Associations in Data"),
            { id: "g8-u6-lbf-m", topic: "Grade 8", subtopic: "Line of Best Fit", type: "graphing", difficulty: "practice", problemText: "Trend line: y = 3x + 2. Predict y when x = 8.", initialEquation: "3(8) + 2 = x", solution: 26 },
            { id: "g8-u6-scat-h", topic: "Grade 8", subtopic: "Scatter Plot Data", type: "graphing", difficulty: "challenge", problemText: "Trend line: y = −2x + 20. Predict y when x = 7.", initialEquation: "−2(7) + 20 = x", solution: 6 },
        ],
        "Unit 7: Exponents and Scientific Notation": [
            ...getExisting("Grade 8", "Unit 7: Exponents and Scientific Notation"),
            { id: "g8-u7-exp-m", topic: "Grade 8", subtopic: "Properties of Exponents", type: "equation", difficulty: "practice", problemText: "Simplify: 2³ × 2⁴", initialEquation: "2^(3+4) = x", solution: 128 },
            { id: "g8-u7-sci-h", topic: "Grade 8", subtopic: "Scientific Notation", type: "equation", difficulty: "challenge", problemText: "Convert to standard form: 4.5 × 10⁵", initialEquation: "4.5 × 10^5 = x", solution: 450000 },
        ],
        "Unit 8: Pythagorean Theorem and Irrational Numbers": [
            ...getExisting("Grade 8", "Unit 8: Pythagorean Theorem and Irrational Numbers"),
            { id: "g8-u8-pyth-m", topic: "Grade 8", subtopic: "Pythagorean Theorem", type: "equation", difficulty: "practice", problemText: "Find the hypotenuse: a=6, b=8.", initialEquation: "6² + 8² = c²", solution: 10 },
            { id: "g8-u8-pyth-h", topic: "Grade 8", subtopic: "Pythagorean Theorem", type: "equation", difficulty: "challenge", problemText: "Find missing leg: c=13, a=5.", initialEquation: "5² + b² = 13²", solution: 12 },
        ],
        "Unit 9: Putting it All Together": [
            { id: "g8-u9-rev-e", topic: "Grade 8", subtopic: "Slope", type: "equation", difficulty: "intro", problemText: "Find slope between (0, 0) and (3, 6).", initialEquation: "6/3 = x", solution: 2 },
            { id: "g8-u9-rev-m", topic: "Grade 8", subtopic: "Systems (Substitution)", type: "equation", difficulty: "practice", problemText: "Solve: y = x + 1, y = 3x − 5. Find x.", initialEquation: "x + 1 = 3x − 5", solution: 3 },
            { id: "g8-u9-rev-h", topic: "Grade 8", subtopic: "Properties of Exponents", type: "equation", difficulty: "challenge", problemText: "Simplify: (3²)³", initialEquation: "3^(2×3) = x", solution: 729 },
        ],
    },
    "Algebra 1": {
        "Unit 1: One-Variable Statistics": [
            ...getExisting("Algebra 1", "Unit 1: One-Variable Statistics"),
            { id: "alg1-u1-stat-m", topic: "Algebra 1", subtopic: "Mean, Median, Mode", type: "statistics", difficulty: "practice", problemText: "Find the median of: 12, 5, 8, 3, 15", initialEquation: "sorted: 3,5,8,12,15 → median = x", solution: 8 },
            { id: "alg1-u1-stat-h", topic: "Algebra 1", subtopic: "Mean, Median, Mode", type: "statistics", difficulty: "challenge", problemText: "Find mean of: 10, 15, 20, 25, 30, 35. Then find how far above the mean is 35?", initialEquation: "(10+15+20+25+30+35)/6 = 22.5; 35 − 22.5 = x", solution: 12.5 },
        ],
        "Unit 2: Linear Equations, Inequalities, and Systems": [
            ...getExisting("Algebra 1", "Unit 2: Linear Equations, Inequalities, and Systems"),
            { id: "alg1-u2-one-e", topic: "Algebra 1", subtopic: "One-Step Equations", type: "equation", difficulty: "intro", problemText: "Solve: x + 9 = 14", initialEquation: "x + 9 = 14", solution: 5 },
            { id: "alg1-u2-two-m", topic: "Algebra 1", subtopic: "Two-Step Equations", type: "equation", difficulty: "practice", problemText: "Solve: 4x − 7 = 13", initialEquation: "4x − 7 = 13", solution: 5 },
            { id: "alg1-u2-var-h", topic: "Algebra 1", subtopic: "Variables on Both Sides", type: "equation", difficulty: "challenge", problemText: "Solve: 5x + 3 = 2x + 18", initialEquation: "5x + 3 = 2x + 18", solution: 5 },
            { id: "alg1-u2-sys-h", topic: "Algebra 1", subtopic: "Systems by Elimination", type: "equation", difficulty: "challenge", problemText: "Solve for x: 2x + y = 7, x − y = 2", initialEquation: "3x = 9", solution: 3 },
        ],
        "Unit 3: Two-Variable Statistics": [
            ...getExisting("Algebra 1", "Unit 3: Two-Variable Statistics"),
            { id: "alg1-u3-corr-m", topic: "Algebra 1", subtopic: "Correlation", type: "statistics", difficulty: "practice", problemText: "Describe the correlation for r = −0.92.", initialEquation: "Strong negative", solution: null },
            { id: "alg1-u3-scat-h", topic: "Algebra 1", subtopic: "Scatter Plot Trends", type: "graphing", difficulty: "challenge", problemText: "Line of best fit: y = 1.5x + 3. Predict y when x = 10.", initialEquation: "1.5(10) + 3 = x", solution: 18 },
        ],
        "Unit 4: Functions": [
            ...getExisting("Algebra 1", "Unit 4: Functions"),
            { id: "alg1-u4-func-m", topic: "Algebra 1", subtopic: "Function Evaluation", type: "equation", difficulty: "practice", problemText: "If g(x) = x² − 3, find g(4).", initialEquation: "4² − 3 = x", solution: 13 },
            { id: "alg1-u4-dom-h", topic: "Algebra 1", subtopic: "Domain and Range", type: "graphing", difficulty: "challenge", problemText: "If f(x) = √x, what is the domain? What is f(9)?", initialEquation: "√9 = x", solution: 3 },
        ],
        "Unit 5: Introduction to Exponential Functions": [
            ...getExisting("Algebra 1", "Unit 5: Introduction to Exponential Functions"),
            { id: "alg1-u5-exp-m", topic: "Algebra 1", subtopic: "Exponential Growth", type: "equation", difficulty: "practice", problemText: "Population triples every hour. Start: 50. After 3 hours?", initialEquation: "50 × 3³ = x", solution: 1350 },
            { id: "alg1-u5-exp-h", topic: "Algebra 1", subtopic: "Exponential Growth", type: "equation", difficulty: "challenge", problemText: "Investment of $1000 grows 10% per year. Value after 2 years?", initialEquation: "1000(1.1)² = x", solution: 1210 },
        ],
        "Unit 6: Introduction to Quadratic Functions": [
            ...getExisting("Algebra 1", "Unit 6: Introduction to Quadratic Functions"),
            { id: "alg1-u6-vert-m", topic: "Algebra 1", subtopic: "Vertex Form", type: "graphing", difficulty: "practice", problemText: "Identify the vertex of y = (x − 3)² + 1.", initialEquation: "(3, 1)", solution: null },
            { id: "alg1-u6-quad-h", topic: "Algebra 1", subtopic: "Graphing Quadratics", type: "graphing", difficulty: "challenge", problemText: "For y = x² − 4x + 3, find the x-value of the vertex.", initialEquation: "x = −(−4)/(2×1) = x", solution: 2 },
        ],
        "Unit 7: Quadratic Equations": [
            ...getExisting("Algebra 1", "Unit 7: Quadratic Equations"),
            { id: "alg1-u7-fact-m", topic: "Algebra 1", subtopic: "Solving Quadratics (Factoring)", type: "equation", difficulty: "practice", problemText: "Solve: x² − 9 = 0. Find positive root.", initialEquation: "x² = 9", solution: 3 },
            { id: "alg1-u7-form-h", topic: "Algebra 1", subtopic: "Quadratic Formula", type: "equation", difficulty: "challenge", problemText: "Solve x² − 6x + 8 = 0. Find the larger root.", initialEquation: "x = (6 ± √(36−32))/2", solution: 4 },
        ],
        "Unit 8: Putting it All Together": [
            ...getExisting("Algebra 1", "Unit 8: Putting it All Together"),
            { id: "alg1-u8-rev-m", topic: "Algebra 1", subtopic: "Two-Step Equations", type: "equation", difficulty: "practice", problemText: "Solve: 5x + 10 = 35", initialEquation: "5x + 10 = 35", solution: 5 },
            { id: "alg1-u8-rev-h", topic: "Algebra 1", subtopic: "Systems by Elimination", type: "equation", difficulty: "challenge", problemText: "Solve for y: x + y = 8, 2x − y = 1", initialEquation: "3x = 9; x=3; y = x", solution: 5 },
        ],
    },
    "Geometry": {
        "Unit 1: Constructions and Rigid Transformations": [
            ...getExisting("Geometry", "Unit 1: Constructions and Rigid Transformations"),
            { id: "geo-u1-trans-m", topic: "Geometry", subtopic: "Triangle Congruence", type: "visual", difficulty: "practice", problemText: "A triangle has angles 50° and 60°. Find the third angle.", initialEquation: "50 + 60 + x = 180", solution: 70 },
        ],
        "Unit 2: Congruence": [
            ...getExisting("Geometry", "Unit 2: Congruence"),
            { id: "geo-u2-cong-m", topic: "Geometry", subtopic: "Triangle Congruence", type: "visual", difficulty: "practice", problemText: "Two congruent triangles: if one side is 7, what is the corresponding side?", initialEquation: "x = 7", solution: 7 },
        ],
        "Unit 3: Similarity": [
            ...getExisting("Geometry", "Unit 3: Similarity"),
            { id: "geo-u3-sim-m", topic: "Geometry", subtopic: "Similar Triangles", type: "equation", difficulty: "practice", problemText: "Similar triangles have sides 4 and 12. If another side of the smaller is 5, find corresponding.", initialEquation: "4/12 = 5/x", solution: 15 },
        ],
        "Unit 4: Right Triangle Trigonometry": [
            ...getExisting("Geometry", "Unit 4: Right Triangle Trigonometry"),
            { id: "geo-u4-sin-m", topic: "Geometry", subtopic: "SOH-CAH-TOA", type: "equation", difficulty: "practice", problemText: "Find sin(A) if opp=5, hyp=13.", initialEquation: "5/13 = x", solution: 0.385 },
            { id: "geo-u4-cos-h", topic: "Geometry", subtopic: "SOH-CAH-TOA", type: "equation", difficulty: "challenge", problemText: "Find cos(A) if adj=8, hyp=17.", initialEquation: "8/17 = x", solution: 0.471 },
        ],
        "Unit 5: Solid Geometry": [
            ...getExisting("Geometry", "Unit 5: Solid Geometry"),
            { id: "geo-u5-sa-m", topic: "Geometry", subtopic: "Surface Area", type: "equation", difficulty: "practice", problemText: "Surface area of a cube with side 5.", initialEquation: "6 × 5² = x", solution: 150 },
            { id: "geo-u5-vol-h", topic: "Geometry", subtopic: "Volume", type: "equation", difficulty: "challenge", problemText: "Volume of sphere with radius 3. Round to 2 decimals.", initialEquation: "(4/3)π(3)³ = x", solution: 113.10 },
        ],
        "Unit 6: Coordinate Geometry": [
            ...getExisting("Geometry", "Unit 6: Coordinate Geometry"),
            { id: "geo-u6-dist-m", topic: "Geometry", subtopic: "Distance Formula", type: "equation", difficulty: "practice", problemText: "Distance between (1,1) and (4,5).", initialEquation: "√(3² + 4²) = x", solution: 5 },
            { id: "geo-u6-mid-h", topic: "Geometry", subtopic: "Midpoint Formula", type: "equation", difficulty: "challenge", problemText: "Midpoint of (−2, 6) and (4, −2). Find x-coord.", initialEquation: "(−2 + 4)/2 = x", solution: 1 },
        ],
        "Unit 7: Circles": [
            ...getExisting("Geometry", "Unit 7: Circles"),
            { id: "geo-u7-arc-m", topic: "Geometry", subtopic: "Arc Length", type: "equation", difficulty: "practice", problemText: "Arc length: radius=6, angle=60°. Round to 2 decimals.", initialEquation: "(60/360) × 2π(6) = x", solution: 6.28 },
        ],
        "Unit 8: Conditional Probability": [
            ...getExisting("Geometry", "Unit 8: Conditional Probability"),
            { id: "geo-u8-ind-m", topic: "Geometry", subtopic: "Independent Events", type: "statistics", difficulty: "practice", problemText: "P(A)=0.4, P(B)=0.3. If independent, find P(A and B).", initialEquation: "0.4 × 0.3 = x", solution: 0.12 },
            { id: "geo-u8-cond-h", topic: "Geometry", subtopic: "Conditional Probability", type: "statistics", difficulty: "challenge", problemText: "P(A)=0.5, P(A and B)=0.2. Find P(B|A).", initialEquation: "0.2/0.5 = x", solution: 0.4 },
        ],
        "Unit 9: Putting it All Together": [
            ...getExisting("Geometry", "Unit 9: Putting it All Together"),
            { id: "geo-u9-rev-m", topic: "Geometry", subtopic: "SOH-CAH-TOA", type: "equation", difficulty: "practice", problemText: "Find tan(A) if opp=5, adj=12.", initialEquation: "5/12 = x", solution: 0.417 },
            { id: "geo-u9-rev-h", topic: "Geometry", subtopic: "Volume", type: "equation", difficulty: "challenge", problemText: "Volume of cylinder: r=4, h=10. Round to 2 decimals.", initialEquation: "π(4)²(10) = x", solution: 502.65 },
        ],
    },
    "Algebra 2": {
        "Unit 1: Sequences and Functions": [
            ...getExisting("Algebra 2", "Unit 1: Sequences and Functions"),
            { id: "alg2-u1-arith-m", topic: "Algebra 2", subtopic: "Arithmetic Sequences", type: "equation", difficulty: "practice", problemText: "Find the 10th term: first=3, d=4.", initialEquation: "3 + (10−1)(4) = x", solution: 39 },
            { id: "alg2-u1-geo-h", topic: "Algebra 2", subtopic: "Geometric Sequences", type: "equation", difficulty: "challenge", problemText: "Find 6th term: first=2, r=3.", initialEquation: "2 × 3⁵ = x", solution: 486 },
        ],
        "Unit 2: Polynomials and Rational Functions": [
            ...getExisting("Algebra 2", "Unit 2: Polynomials and Rational Functions"),
            { id: "alg2-u2-fact-m", topic: "Algebra 2", subtopic: "Factoring Quadratics", type: "equation", difficulty: "practice", problemText: "Factor: x² − 5x + 6 = 0. Find one root.", initialEquation: "(x−2)(x−3) = 0", solution: 2 },
            { id: "alg2-u2-rat-h", topic: "Algebra 2", subtopic: "Simplifying Rational Expressions", type: "equation", difficulty: "challenge", problemText: "Simplify: (x² − 16)/(x − 4).", initialEquation: "(x² − 16)/(x − 4) = x + ?", solution: 4 },
        ],
        "Unit 3: Complex Numbers and Rational Exponents": [
            ...getExisting("Algebra 2", "Unit 3: Complex Numbers and Rational Exponents"),
            { id: "alg2-u3-comp-m", topic: "Algebra 2", subtopic: "Complex Arithmetic", type: "equation", difficulty: "practice", problemText: "(3 + 2i) + (1 − 4i) = ? Find real part.", initialEquation: "3 + 1 = x", solution: 4 },
            { id: "alg2-u3-comp-h", topic: "Algebra 2", subtopic: "Complex Arithmetic", type: "equation", difficulty: "challenge", problemText: "Find the real part of (2 + 3i)(4 − i).", initialEquation: "(2)(4) − (3)(−1) = x", solution: 11 },
        ],
        "Unit 4: Exponential Equations and Logarithms": [
            ...getExisting("Algebra 2", "Unit 4: Exponential Equations and Logarithms"),
            { id: "alg2-u4-exp-m", topic: "Algebra 2", subtopic: "Exponential Growth/Decay", type: "equation", difficulty: "practice", problemText: "500 decays at 10% per year. Value after 2 years?", initialEquation: "500(0.9)² = x", solution: 405 },
            { id: "alg2-u4-log-h", topic: "Algebra 2", subtopic: "Logarithms Intro", type: "equation", difficulty: "challenge", problemText: "Evaluate: log₂(32).", initialEquation: "log₂(32) = x", solution: 5 },
        ],
        "Unit 5: Transformations of Functions": [
            ...getExisting("Algebra 2", "Unit 5: Transformations of Functions"),
            { id: "alg2-u5-shift-m", topic: "Algebra 2", subtopic: "Function Transformations", type: "descriptive", difficulty: "practice", problemText: "Describe: f(x − 3) + 2.", initialEquation: "Right 3, Up 2", solution: null },
            { id: "alg2-u5-refl-h", topic: "Algebra 2", subtopic: "Shifts and Reflections", type: "descriptive", difficulty: "challenge", problemText: "Describe: −f(x + 1) − 4.", initialEquation: "Left 1, Reflect x-axis, Down 4", solution: null },
        ],
        "Unit 6: Trigonometric Functions": [
            ...getExisting("Algebra 2", "Unit 6: Trigonometric Functions"),
            { id: "alg2-u6-trig-m", topic: "Algebra 2", subtopic: "Unit Circle Values", type: "equation", difficulty: "practice", problemText: "Evaluate cos(60°).", initialEquation: "cos(60°) = x", solution: 0.5 },
            { id: "alg2-u6-trig-h", topic: "Algebra 2", subtopic: "Unit Circle Values", type: "equation", difficulty: "challenge", problemText: "Evaluate sin(45°). Round to 3 decimals.", initialEquation: "sin(45°) = x", solution: 0.707 },
        ],
        "Unit 7: Statistical Inferences": [
            ...getExisting("Algebra 2", "Unit 7: Statistical Inferences"),
            { id: "alg2-u7-norm-m", topic: "Algebra 2", subtopic: "Normal Distribution", type: "statistics", difficulty: "practice", problemText: "What % of data falls within 1 std dev in a normal distribution?", initialEquation: "x%", solution: 68 },
            { id: "alg2-u7-emp-h", topic: "Algebra 2", subtopic: "Empirical Rule", type: "statistics", difficulty: "challenge", problemText: "Mean=100, SD=15. What range contains 95% of data?", initialEquation: "100 − 2(15) to 100 + 2(15)", solution: null },
        ],
        "Unit 8: Putting it All Together": [
            ...getExisting("Algebra 2", "Unit 8: Putting it All Together"),
            { id: "alg2-u8-rev-m", topic: "Algebra 2", subtopic: "Logarithms Intro", type: "equation", difficulty: "practice", problemText: "Evaluate: log₁₀(1000).", initialEquation: "log₁₀(1000) = x", solution: 3 },
            { id: "alg2-u8-rev-h", topic: "Algebra 2", subtopic: "Unit Circle Values", type: "equation", difficulty: "challenge", problemText: "Evaluate sin(30°) + cos(60°).", initialEquation: "0.5 + 0.5 = x", solution: 1 },
        ],
    },
};

writeFileSync(bankPath, JSON.stringify(bank, null, 4) + '\n');

// Count totals
let totalProblems = 0;
let totalUnits = 0;
for (const course of Object.keys(bank)) {
    for (const unit of Object.keys(bank[course])) {
        totalUnits++;
        totalProblems += bank[course][unit].length;
    }
}

console.log(`✅ Problem bank expanded: ${totalProblems} problems across ${totalUnits} units`);
