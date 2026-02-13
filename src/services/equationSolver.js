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
                newLeft = math.simplify(`(${leftStr}) * ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) * ${operation.value}`).toString();
                description = `Multiplied both sides by ${operation.value}`;
                break;

            case "divide_both_sides":
                newLeft = math.simplify(`(${leftStr}) / ${operation.value}`).toString();
                newRight = math.simplify(`(${rightStr}) / ${operation.value}`).toString();
                description = `Divided both sides by ${operation.value}`;
                break;

            case "distribute":
                newLeft = math.simplify(leftStr).toString();
                newRight = rightStr; // Usually distribute on left side only, but logic could be improved if needed
                // Check if right side needs distribution too (unlikely in basic algebra 1 problems but possible)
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
                newLeft = math.simplify(leftStr).toString();
                newRight = math.simplify(rightStr).toString();
                description = "Simplified";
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
