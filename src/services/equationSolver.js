import * as math from 'mathjs';

export function executeOperation(currentEquation, operation) {
    // Parse equation into left and right sides
    const [leftStr, rightStr] = currentEquation.split('=').map(s => s.trim());

    let newLeft, newRight, description;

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

            case "distribute":
                // Force specialized simplification rules for expansion?
                // math.simplify(expr, [rules]) can be used.
                // Standard simplify should combine constant factors.
                newLeft = math.simplify(leftStr).toString();
                // ... same right side logic ...
                try {
                    const rightSimplified = math.simplify(rightStr).toString();
                    if (rightSimplified !== rightStr) {
                        newRight = rightSimplified;
                    } else {
                        newRight = rightStr;
                    }
                } catch {
                    newRight = rightStr;
                }
                description = "Distributed";
                break;

            case "combine_like_terms":
                newLeft = math.simplify(leftStr).toString();
                newRight = math.simplify(rightStr).toString();
                description = "Combined like terms";
                break;

            case "simplify":
                // If user explicitly asks to simplify, we can try rationalize for fraction cleanup
                try {
                    // Try to resolve fractions like (3x+6)/3
                    // rationalize might help?
                    // actually simplify() handles (3x+6)/3 -> x+2 if configured right.
                    // Let's standard simplify first.
                    newLeft = math.simplify(leftStr).toString();
                    newRight = math.simplify(rightStr).toString();
                } catch (e) {
                    newLeft = math.simplify(leftStr).toString();
                    newRight = math.simplify(rightStr).toString();
                }
                description = "Simplified";
                break;

            case "replace_term":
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

            default:
                throw new Error("Unknown operation");
        }

        // Format the new equation
        // Mathjs sometimes puts parenthesis where not strictly needed for display, but useful for correctness.
        // We might want to clean up spaces.
        const newEquation = `${newLeft} = ${newRight}`;

        return {
            newEquation,
            description
        };

    } catch (error) {
        console.error("Equation execution error:", error);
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
        // This regex matches a single letter, optionally followed by nothing else.
        const variablePattern = /^[a-z]$/i;

        if (variablePattern.test(left)) {
            // Evaluate right side to handle cases like "x = 10/2" or "x = 5"
            // We need to be careful about comparing floating point numbers
            const value = math.evaluate(right);

            // Handle object solutions (systems of equations) - though current logic is for single variable
            if (typeof expectedSolution === 'object') {
                // Complex handling for systems would go here, for now assumes scalar
                return false;
            }

            return Math.abs(value - expectedSolution) < 0.01;
        }

        // Also check if it's "Solution = x" format or "5 = x"
        if (variablePattern.test(right)) {
            const value = math.evaluate(left);
            return Math.abs(value - expectedSolution) < 0.01;
        }

        return false;
    } catch {
        return false;
    }
}
