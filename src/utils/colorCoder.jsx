import React from 'react';

/**
 * Parses an equation string and returns React elements with color-coded tokens.
 * Variables (x, y, z, a, b, c, n, etc.) → blue
 * Numbers/constants → default
 * Operators → gray
 * Special math tokens (π, √, log, sin, cos, tan) → purple
 */

const VARIABLE_PATTERN = /\b([a-z])\b(?!\()/gi;
const MATH_FUNC_PATTERN = /\b(sin|cos|tan|log|sqrt|abs|min|max|π)\b/gi;
const NUMBER_PATTERN = /(\d+\.?\d*)/g;
const OPERATOR_PATTERN = /([+\-×÷*/=<>≤≥²³^])/g;

/**
 * Returns a React fragment with color-coded spans for math expressions.
 * @param {string} equation - The equation string to colorize
 * @returns {React.ReactNode}
 */
export const colorizeEquation = (equation) => {
    if (!equation || typeof equation !== 'string') return equation;

    // Known single-letter variables (avoid coloring unit abbreviations)
    const knownVars = new Set(['x', 'y', 'z', 'a', 'b', 'c', 'd', 'n', 'r', 't', 'f', 'θ']);
    // Known math functions
    const mathFuncs = new Set(['sin', 'cos', 'tan', 'log', 'sqrt', 'abs', 'min', 'max']);

    // Tokenize the equation preserving all characters
    const tokens = [];
    let remaining = equation;
    let key = 0;

    while (remaining.length > 0) {
        // Try math function first (longest match)
        const funcMatch = remaining.match(/^(sin|cos|tan|log|sqrt|abs|min|max|π)/i);
        if (funcMatch) {
            tokens.push(
                <span key={key++} className="math-func">{funcMatch[0]}</span>
            );
            remaining = remaining.slice(funcMatch[0].length);
            continue;
        }

        // Try number (including decimals)
        const numMatch = remaining.match(/^(\d+\.?\d*)/);
        if (numMatch) {
            tokens.push(
                <span key={key++} className="math-const">{numMatch[0]}</span>
            );
            remaining = remaining.slice(numMatch[0].length);
            continue;
        }

        // Try operator
        const opMatch = remaining.match(/^([+\-×÷*/=<>≤≥²³^|])/);
        if (opMatch) {
            tokens.push(
                <span key={key++} className="math-op">{opMatch[0]}</span>
            );
            remaining = remaining.slice(opMatch[0].length);
            continue;
        }

        // Try single-letter variable (not followed by a letter — i.e., standalone)
        const varMatch = remaining.match(/^([a-zθ])(?![a-zA-Z])/i);
        if (varMatch && knownVars.has(varMatch[1].toLowerCase())) {
            tokens.push(
                <span key={key++} className="math-var">{varMatch[0]}</span>
            );
            remaining = remaining.slice(varMatch[0].length);
            continue;
        }

        // Plain character (whitespace, parens, etc.)
        tokens.push(remaining[0]);
        remaining = remaining.slice(1);
    }

    return <>{tokens}</>;
};

/**
 * Simple wrapper component for colorized equations.
 */
export const ColorizedEquation = ({ equation, className = '' }) => {
    return (
        <span className={`colorized-equation ${className}`}>
            {colorizeEquation(equation)}
        </span>
    );
};

export default colorizeEquation;
