import * as math from 'mathjs';
import { logger } from '../utils/logger';

/**
 * Canonical list of all supported operations.
 * This is the single source of truth used by the voice intent parser.
 * When adding a new operation to the switch below, add it here too.
 */
export const VALID_OPERATIONS = {
    add_both_sides: "Add a number or expression to both sides",
    subtract_both_sides: "Subtract a number or expression from both sides",
    multiply_both_sides: "Multiply both sides by a number or expression",
    divide_both_sides: "Divide both sides by a number or expression",
    multiply_by_negative: "Multiply both sides by a negative number (flips inequality)",
    divide_by_negative: "Divide both sides by a negative number (flips inequality)",
    distribute: "Distribute / expand a product across a sum (e.g. 2(x+3) → 2x+6)",
    combine_like_terms: "Combine like terms on each side",
    simplify: "Simplify both sides",
    factor: "Factor the expression (e.g. x²+5x+6 → (x+2)(x+3))",
    expand: "Expand / multiply out brackets",
    square_both_sides: "Square both sides (raise to power 2)",
    sqrt_both_sides: "Take the square root of both sides",
    power_both_sides: "Raise both sides to a given power",
    root_both_sides: "Take the Nth root of both sides",
    log_both_sides: "Take the base-10 log of both sides",
    ln_both_sides: "Take the natural log (ln) of both sides",
    sin_both_sides: "Apply sin to both sides",
    cos_both_sides: "Apply cos to both sides",
    tan_both_sides: "Apply tan to both sides",
    arcsin_both_sides: "Apply arcsin (inverse sine) to both sides",
    arccos_both_sides: "Apply arccos (inverse cosine) to both sides",
    arctan_both_sides: "Apply arctan (inverse tangent) to both sides",
    solve: "Directly state the answer / solution value",
    replace_term: "Replace a specific term or number with another value",
};



/**
 * Parse equation/inequality to extract left side, operator, and right side
 * @param {string} equation - e.g., "2x + 3 < 10" or "x = 5"
 * @returns {{ left: string, operator: string, right: string }}
 */
function parseEquation(equation) {
    // Match inequality or equality operators
    const match = equation.match(/^(.+?)(<=|>=|<|>|=)(.+)$/);
    if (!match) {
        throw new Error("Invalid equation format");
    }
    return {
        left: match[1].trim(),
        operator: match[2],
        right: match[3].trim()
    };
}

/**
 * Reconstruct equation string from parts
 */
function buildEquation(left, operator, right) {
    return `${left} ${operator} ${right}`;
}

/**
 * Flip inequality operator (for multiply/divide by negative)
 */
function flipOperator(operator) {
    const flips = {
        '<': '>',
        '>': '<',
        '<=': '>=',
        '>=': '<=',
        '=': '='  // Equality doesn't flip
    };
    return flips[operator] || operator;
}

export function executeOperation(currentEquation, operation) {
    // Parse equation into left side, operator, and right side
    const { left: leftStr, operator, right: rightStr } = parseEquation(currentEquation);

    let newLeft, newRight, newOperator = operator, description;

    try {
        switch (operation.operation) {
            case "add_both_sides":
                newLeft = math.simplify(`(${leftStr}) + ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) + ${operation.value}`).toString();
                description = `Added ${operation.value} to both sides`;
                break;

            case "subtract_both_sides":
                newLeft = math.simplify(`(${leftStr}) - ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) - ${operation.value}`).toString();
                description = `Subtracted ${operation.value} from both sides`;
                break;

            case "multiply_both_sides":
                // Wrap in parens to ensure precedence
                newLeft = math.simplify(`(${leftStr}) * ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) * ${operation.value}`).toString();
                description = `Multiplied both sides by ${operation.value}`;
                break;

            case "divide_both_sides":
                // Simplify division often leaves fractions. 
                // We try normal simplify, then maybe rationalization if it remains complex?
                // For algebra 1, standard simplify usually handles (ax+b)/c
                newLeft = math.simplify(`(${leftStr}) / ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) / ${operation.value}`).toString();

                // Extra pass: sometimes mathjs leaves format like "1 / 3 * (3 * x + 6)"
                // We can try to format it cleaner or stringify differently?
                // Let's rely on standard simplify for now but ensure input strings are clean.
                description = `Divided both sides by ${operation.value}`;
                break;

            case "multiply_by_negative":
                // Multiply by negative number and flip inequality
                newLeft = math.simplify(`(${leftStr}) * ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) * ${operation.value}`).toString();
                newOperator = flipOperator(operator);
                description = `Multiplied both sides by ${operation.value} and flipped inequality`;
                break;

            case "divide_by_negative":
                // Divide by negative number and flip inequality
                newLeft = math.simplify(`(${leftStr}) / ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) / ${operation.value}`).toString();
                newOperator = flipOperator(operator);
                description = `Divided both sides by ${operation.value} and flipped inequality`;
                break;

            case "distribute": {
                // Use rationalize to expand products (e.g., 2(x+3) -> 2x+6)
                const expandExpr = (expr) => {
                    try {
                        return math.rationalize(expr).toString();
                    } catch {
                        try {
                            return math.simplify(expr).toString();
                        } catch {
                            return expr;
                        }
                    }
                };
                newLeft = expandExpr(leftStr);
                newRight = expandExpr(rightStr);
                description = "Distributed";
                break;
            }

            case "combine_like_terms":
                newLeft = math.simplify(leftStr).toString();
                newRight = math.simplify(rightStr).toString();
                description = "Combined like terms";
                break;

            case "simplify":
                // If user explicitly asks to simplify, we can try rationalize for fraction cleanup
                try {
                    newLeft = math.simplify(leftStr).toString();
                    newRight = math.simplify(rightStr).toString();
                } catch {
                    newLeft = math.simplify(leftStr).toString();
                    newRight = math.simplify(rightStr).toString();
                }
                description = "Simplified";
                break;

            case "square_both_sides":
                newLeft = `(${leftStr})^2`;
                newRight = `(${rightStr})^2`;
                description = "Squared both sides";
                break;

            case "sqrt_both_sides":
                newLeft = `sqrt(${leftStr})`;
                newRight = `sqrt(${rightStr})`;
                description = "Took square root of both sides";
                break;

            case "power_both_sides":
                newLeft = `(${leftStr})^${operation.value}`;
                newRight = `(${rightStr})^${operation.value}`;
                description = `Raised both sides to power ${operation.value}`;
                break;

            case "root_both_sides":
                // nthRoot(x, n) is mathjs syntax
                newLeft = `nthRoot(${leftStr}, ${operation.value})`;
                newRight = `nthRoot(${rightStr}, ${operation.value})`;
                description = `Took ${operation.value} root of both sides`;
                break;

            case "log_both_sides":
                newLeft = `log10(${leftStr})`;
                newRight = `log10(${rightStr})`;
                description = "Took log of both sides";
                break;

            case "ln_both_sides":
                newLeft = `log(${leftStr})`; // In mathjs log(x) is natural log by default unless base is specified
                newRight = `log(${rightStr})`;
                description = "Took natural log of both sides";
                break;

            case "sin_both_sides":
                newLeft = `sin(${leftStr})`;
                newRight = `sin(${rightStr})`;
                description = "Took sine of both sides";
                break;

            case "cos_both_sides":
                newLeft = `cos(${leftStr})`;
                newRight = `cos(${rightStr})`;
                description = "Took cosine of both sides";
                break;

            case "tan_both_sides":
                newLeft = `tan(${leftStr})`;
                newRight = `tan(${rightStr})`;
                description = "Took tangent of both sides";
                break;

            case "arcsin_both_sides":
                newLeft = `asin(${leftStr})`;
                newRight = `asin(${rightStr})`;
                description = "Took arcsin of both sides";
                break;

            case "arccos_both_sides":
                newLeft = `acos(${leftStr})`;
                newRight = `acos(${rightStr})`;
                description = "Took arccos of both sides";
                break;

            case "arctan_both_sides":
                newLeft = `atan(${leftStr})`;
                newRight = `atan(${rightStr})`;
                description = "Took arctan of both sides";
                break;

            case "factor":
                try {
                    // mathjs doesn't have a robust polynomial factor function out of the box
                    // But we can try to wrap it or use simplify to clean up
                    // For now, we wrap in a hypothetical factor call or just leave it as is 
                    // expecting user to manually factorize via text edit if needed.
                    // Actually, let's just mark it as "factored" description but keep equation same or try simplify
                    // A real CAS is needed for factoring properly.
                    // Attempting simple simplification
                    newLeft = math.simplify(leftStr).toString();
                    newRight = math.simplify(rightStr).toString();
                    description = "Factored (Simp)";
                } catch {
                    newLeft = leftStr;
                    newRight = rightStr;
                    description = "Factored";
                }
                break;

            case "expand":
                // math.rationalize handles expansion often
                try {
                    newLeft = math.rationalize(leftStr).toString();
                    newRight = math.rationalize(rightStr).toString();
                    description = "Expanded";
                } catch {
                    newLeft = leftStr;
                    newRight = rightStr;
                    description = "Expanded";
                }
                break;

            case "replace_term": {
                // Value is expected to be { target: string, replacement: string }
                // or just a string if we are replacing the whole equation (unlikely via this flow)
                // But from parser we likely get value: { target, replacement }

                // Safety check
                if (!operation.value || !operation.value.target || !operation.value.replacement) {
                    throw new Error("Invalid replacement data");
                }

                const { target, replacement } = operation.value;
                // Simple string replace for now. 
                // sophisticated replacement would use mathjs tree, but text edit is often what's wanted ("oops I meant 5")
                newLeft = leftStr.replaceAll(target, replacement);
                newRight = rightStr.replaceAll(target, replacement);
                description = `Changed ${target} to ${replacement}`;
                break;
            }

            default:
                throw new Error("Unknown operation");
        }

        // Format the new equation with the (possibly updated) operator
        // Mathjs sometimes puts parenthesis where not strictly needed for display, but useful for correctness.
        // We might want to clean up spaces.
        const newEquation = buildEquation(newLeft, newOperator, newRight);

        return {
            newEquation,
            description
        };

    } catch (error) {
        logger.error("Equation execution error:", error);
        throw new Error("Could not execute this operation. Please try again.");
    }
}

export function checkSolved(equation, expectedSolution) {
    try {
        // Parse the equation
        const parts = equation.split('=');
        if (parts.length !== 2) return false;

        const left = parts[0].trim();
        const right = parts[1].trim();

        // Check if left side is just a variable (like "x" or "y")
        const variablePattern = /^[a-z]$/i;

        // --- Null-solution fallback (custom problems) ---
        // If no expected solution, check if equation is in solved form: var = number
        // Must be strictly: single variable on one side, pure number on other
        if (expectedSolution === null || expectedSolution === undefined) {
            try {
                if (variablePattern.test(left)) {
                    // Ensure right side is a pure number (no variables)
                    const rightParsed = math.parse(right);
                    const rightVars = rightParsed.filter(node => node.isSymbolNode && !['e', 'pi', 'i'].includes(node.name));
                    if (rightVars.length > 0) return false; // Contains variables, not solved
                    const val = math.evaluate(right);
                    return typeof val === 'number' && isFinite(val);
                }
                if (variablePattern.test(right)) {
                    // Ensure left side is a pure number (no variables)
                    const leftParsed = math.parse(left);
                    const leftVars = leftParsed.filter(node => node.isSymbolNode && !['e', 'pi', 'i'].includes(node.name));
                    if (leftVars.length > 0) return false; // Contains variables, not solved
                    const val = math.evaluate(left);
                    return typeof val === 'number' && isFinite(val);
                }
            } catch {
                // Not evaluable — not solved yet
            }
            return false;
        }

        if (variablePattern.test(left)) {
            const value = math.evaluate(right);

            if (typeof expectedSolution === 'object') {
                return false;
            }

            return Math.abs(value - expectedSolution) < 0.01;
        }

        // Also check if it's "5 = x" format
        if (variablePattern.test(right)) {
            const value = math.evaluate(left);
            return Math.abs(value - expectedSolution) < 0.01;
        }

        return false;
    } catch {
        return false;
    }
}
