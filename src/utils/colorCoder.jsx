/* eslint-disable react-refresh/only-export-components */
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
export const colorizeEquation = (rawEquation) => {
    if (!rawEquation || typeof rawEquation !== 'string') return rawEquation;

    // Normalization to fix AI / Mathjs formatting issues before colorizing
    let equation = rawEquation.replace(/\b([a-z])\s+(\d+)\b/gi, '$1^$2'); // Fix "x 2" -> "x^2"
    equation = equation.replace(/\^ \s+/g, '^'); // Fix "^   2" -> "^2"
    equation = equation.replace(/\s+ \^/g, '^'); // Fix "x   ^2" -> "x^2"

    // Known single-letter variables (avoid coloring unit abbreviations)
    const knownVars = new Set(['x', 'y', 'z', 'a', 'b', 'c', 'd', 'n', 'r', 't', 'f', 'θ']);
    // Known math functions
    // const mathFuncs = new Set(['sin', 'cos', 'tan', 'log', 'sqrt', 'abs', 'min', 'max']);

    // Tokenize the equation preserving all characters
    const tokens = [];
    let remaining = equation;
    let key = 0;
    let prevWasLetter = false; // Track if previous character was a letter

    while (remaining.length > 0) {
        // Try exponent/superscript first
        // Matches ^{...} or ^x (single char)
        if (remaining.startsWith('^')) {
            let content = '';
            let skip = 0;

            if (remaining[1] === '{') {
                // Find closing brace: ^{...}
                const closingIndex = remaining.indexOf('}');
                if (closingIndex > -1) {
                    content = remaining.slice(2, closingIndex);
                    skip = closingIndex + 1;
                } else {
                    // Malformed brace — treat ^ as plain operator
                    tokens.push(<span key={key++} className="math-op">^</span>);
                    remaining = remaining.slice(1);
                    prevWasLetter = false;
                    continue;
                }
            } else if (remaining[1] === '(') {
                // Handle ^(...) forms:
                // - ^(-3) - negative integer
                // - ^(1/2) - rational exponent (fraction)
                // - ^(m/n) - variable rational exponent
                const parenMatch = remaining.slice(1).match(/^\(([^)]+)\)/);
                if (parenMatch) {
                    content = parenMatch[1];
                    skip = 1 + parenMatch[0].length; // ^ + (...)
                } else {
                    // Malformed parens — treat ^ as operator
                    tokens.push(<span key={key++} className="math-op">^</span>);
                    remaining = remaining.slice(1);
                    prevWasLetter = false;
                    continue;
                }
            } else if (remaining[1]) {
                // Match optional sign followed by one or more digits: ^-4, ^+2, ^28
                const signedDigitMatch = remaining.slice(1).match(/^([+-]?\d+)/);
                if (signedDigitMatch) {
                    content = signedDigitMatch[1];
                    skip = 1 + content.length; // ^ + sign? + digits
                } else {
                    // Single non-digit char (e.g. ^x, ^n)
                    content = remaining[1];
                    skip = 2;
                }
            } else {
                // Trailing ^ with nothing after it
                tokens.push(<span key={key++} className="math-op">^</span>);
                remaining = remaining.slice(1);
                prevWasLetter = false;
                continue;
            }

            tokens.push(
                <sup key={key++} className="math-sup">
                    {colorizeEquation(content)}
                </sup>
            );
            remaining = remaining.slice(skip);
            prevWasLetter = false;
            continue;
        }


        // Try math function (longest match)
        const funcMatch = remaining.match(/^(sin|cos|tan|log|sqrt|abs|min|max|π)/i);
        if (funcMatch && !prevWasLetter) {
            tokens.push(
                <span key={key++} className="math-func">{funcMatch[0]}</span>
            );
            remaining = remaining.slice(funcMatch[0].length);
            prevWasLetter = false;
            continue;
        }

        // Try number (including decimals)
        const numMatch = remaining.match(/^(\d+\.?\d*)/);
        if (numMatch) {
            tokens.push(
                <span key={key++} className="math-const">{numMatch[0]}</span>
            );
            remaining = remaining.slice(numMatch[0].length);
            prevWasLetter = false;
            continue;
        }

        // Try operator (without ^ since we handle it above)
        const opMatch = remaining.match(/^([+\-×÷*/=<>≤≥²³|])/);
        if (opMatch) {
            tokens.push(
                <span key={key++} className="math-op">{opMatch[0]}</span>
            );
            remaining = remaining.slice(opMatch[0].length);
            prevWasLetter = false;
            continue;
        }

        // Try single-letter variable (must be standalone: not preceded by a letter, not followed by a letter)
        const varMatch = remaining.match(/^([a-zθ])(?![a-zA-Z])/i);
        if (varMatch && !prevWasLetter && knownVars.has(varMatch[1].toLowerCase())) {
            tokens.push(
                <span key={key++} className="math-var">{varMatch[0]}</span>
            );
            remaining = remaining.slice(varMatch[0].length);
            prevWasLetter = false; // standalone var, next char is not a letter
            continue;
        }

        // Plain character (whitespace, parens, letters in words, etc.)
        const ch = remaining[0];
        prevWasLetter = /[a-zA-Z]/.test(ch);
        tokens.push(ch);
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
