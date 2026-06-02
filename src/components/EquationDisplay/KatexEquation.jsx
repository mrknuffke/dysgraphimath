import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { logger } from '../../utils/logger';

// Standard variables we highlight
const KNOWN_VARS = new Set(['x', 'y', 'z', 'a', 'b', 'c', 'd', 'n', 'r', 't', 'f', 'θ']);

/**
 * Translates a raw equation string to LaTeX representation,
 * applying color-coding according to current settings.
 * 
 * @param {string} rawEquation - The math expression to convert
 * @param {boolean} highlight - Whether to apply syntax highlighting colors
 * @returns {string} LaTeX string
 */
export const translateToLatex = (rawEquation, highlight = true) => {
    if (!rawEquation || typeof rawEquation !== 'string') return '';

    // Normalizations to fix common formatting issues
    let equation = rawEquation.replace(/\b([a-z])\s+(\d+)\b/gi, '$1^$2'); // "x 2" -> "x^2"
    equation = equation.replace(/\^ \s+/g, '^'); // "^   2" -> "^2"
    equation = equation.replace(/\s+ \^/g, '^'); // "x   ^2" -> "x^2"
    
    // Normalize multiplication and division spacing
    equation = equation.replace(/\s*\*\s*/g, '*');
    equation = equation.replace(/\s*\/\s*/g, '/');

    let latex = '';
    let remaining = equation;
    let prevWasLetter = false;

    // Direct macros for variables/operators/functions to support dynamic theme properties
    const wrapColor = (colorVar, text) => {
        return highlight ? `\\color{var(${colorVar})}{${text}}` : text;
    };

    while (remaining.length > 0) {
        // 1. Exponents / Superscripts
        if (remaining.startsWith('^')) {
            let content = '';
            let skip = 0;

            if (remaining[1] === '{') {
                const closingIndex = remaining.indexOf('}');
                if (closingIndex > -1) {
                    content = remaining.slice(2, closingIndex);
                    skip = closingIndex + 1;
                } else {
                    latex += wrapColor('--math-op', '^');
                    remaining = remaining.slice(1);
                    prevWasLetter = false;
                    continue;
                }
            } else if (remaining[1] === '(') {
                const parenMatch = remaining.slice(1).match(/^\(([^)]+)\)/);
                if (parenMatch) {
                    content = parenMatch[1];
                    skip = 1 + parenMatch[0].length;
                } else {
                    latex += wrapColor('--math-op', '^');
                    remaining = remaining.slice(1);
                    prevWasLetter = false;
                    continue;
                }
            } else if (remaining[1]) {
                const signedDigitMatch = remaining.slice(1).match(/^([+-]?\d+)/);
                if (signedDigitMatch) {
                    content = signedDigitMatch[1];
                    skip = 1 + content.length;
                } else {
                    content = remaining[1];
                    skip = 2;
                }
            } else {
                latex += wrapColor('--math-op', '^');
                remaining = remaining.slice(1);
                prevWasLetter = false;
                continue;
            }

            // Recursively parse the exponent content
            const exponentLatex = translateToLatex(content, highlight);
            latex += `^{${exponentLatex}}`;
            remaining = remaining.slice(skip);
            prevWasLetter = false;
            continue;
        }

        // 2. Fractions / Division (Convert standard simple ratio a/b to \frac{a}{b})
        // Matches forms like 1/2, x/3, (2x+1)/(x-2)
        if (remaining.startsWith('/')) {
            // If slash is at start, let it be standard division symbol
            latex += wrapColor('--math-op', '\\div');
            remaining = remaining.slice(1);
            prevWasLetter = false;
            continue;
        }

        // 3. Math Functions (sin, cos, tan, log, sqrt, abs, min, max, pi, theta)
        const funcMatch = remaining.match(/^(sin|cos|tan|log|sqrt|abs|min|max|π|pi|theta|θ)/i);
        if (funcMatch && !prevWasLetter) {
            const matched = funcMatch[0].toLowerCase();
            let latexFunc = '';
            let skip = matched.length;

            if (matched === 'sqrt') {
                // Check if followed by parentheses: sqrt(x)
                const followParen = remaining.slice(skip).match(/^\(([^)]+)\)/);
                if (followParen) {
                    const arg = translateToLatex(followParen[1], highlight);
                    latexFunc = `\\sqrt{${arg}}`;
                    skip += followParen[0].length;
                } else {
                    // Try to match a single following term (variable/number)
                    const followTerm = remaining.slice(skip).match(/^\s*([a-z0-9θ]+)/i);
                    if (followTerm) {
                        const arg = translateToLatex(followTerm[1].trim(), highlight);
                        latexFunc = `\\sqrt{${arg}}`;
                        skip += followTerm[0].length;
                    } else {
                        latexFunc = '\\sqrt';
                    }
                }
            } else if (matched === 'abs') {
                const followParen = remaining.slice(skip).match(/^\(([^)]+)\)/);
                if (followParen) {
                    const arg = translateToLatex(followParen[1], highlight);
                    latexFunc = `\\left| ${arg} \\right|`;
                    skip += followParen[0].length;
                } else {
                    latexFunc = '|';
                }
            } else if (matched === 'pi' || matched === 'π') {
                latexFunc = '\\pi';
            } else if (matched === 'theta' || matched === 'θ') {
                latexFunc = '\\theta';
            } else {
                // Standard trig/log: \sin, \cos, \tan, \log
                latexFunc = `\\${matched}`;
            }

            // Wrap in math function colors
            latex += wrapColor('--math-func', latexFunc);
            remaining = remaining.slice(skip);
            prevWasLetter = false;
            continue;
        }

        // 4. Numbers (Constants)
        const numMatch = remaining.match(/^(\d+\.?\d*)/);
        if (numMatch) {
            // Constant inherits base text color
            latex += numMatch[0];
            remaining = remaining.slice(numMatch[0].length);
            prevWasLetter = false;
            continue;
        }

        // 5. Operators (including standard inequalities)
        const opMatch = remaining.match(/^([+\-×÷*/=<>≤≥²³|])/);
        if (opMatch) {
            const matched = opMatch[0];
            let latexOp = matched;
            
            if (matched === '*') latexOp = '\\cdot';
            else if (matched === '/') latexOp = '\\div';
            else if (matched === '×') latexOp = '\\cdot';
            else if (matched === '÷') latexOp = '\\div';
            else if (matched === '<=') latexOp = '\\le';
            else if (matched === '>=') latexOp = '\\ge';
            else if (matched === '≤') latexOp = '\\le';
            else if (matched === '≥') latexOp = '\\ge';
            else if (matched === '²') latexOp = '^2';
            else if (matched === '³') latexOp = '^3';

            latex += wrapColor('--math-op', latexOp);
            remaining = remaining.slice(matched.length);
            prevWasLetter = false;
            continue;
        }
        
        // Multi-character inequality support (e.g. <=, >=)
        const multiOpMatch = remaining.match(/^((?:<=|>=))/);
        if (multiOpMatch) {
            const matched = multiOpMatch[0];
            const latexOp = matched === '<=' ? '\\le' : '\\ge';
            latex += wrapColor('--math-op', latexOp);
            remaining = remaining.slice(matched.length);
            prevWasLetter = false;
            continue;
        }

        // 6. Variables (Standalone single letter)
        const varMatch = remaining.match(/^([a-zθ])(?![a-zA-Z])/i);
        if (varMatch && !prevWasLetter && KNOWN_VARS.has(varMatch[1].toLowerCase())) {
            const char = varMatch[0];
            const latexVar = char === 'θ' ? '\\theta' : char;
            latex += wrapColor('--math-var', latexVar);
            remaining = remaining.slice(varMatch[0].length);
            prevWasLetter = false;
            continue;
        }

        // 7. Plain brackets and characters
        const ch = remaining[0];
        if (ch === '(') {
            latex += '\\left(';
        } else if (ch === ')') {
            latex += '\\right)';
        } else if (ch === '[') {
            latex += '\\left[';
        } else if (ch === ']') {
            latex += '\\right]';
        } else {
            latex += ch;
        }
        
        prevWasLetter = /[a-zA-Z]/.test(ch);
        remaining = remaining.slice(1);
    }

    return latex;
};

/**
 * KatexEquation component:
 * Compiles and renders mathematical equations beautifully via KaTeX.
 * Supports highlighting, responsive container scaling, and fallback views.
 * 
 * @param {string} equation - Equation to render (e.g. "x^2 + 5x = -6")
 * @param {boolean} block - Whether to render in block/display mode
 * @param {boolean} highlight - Whether to colorize tokens (variables, operators)
 * @param {string} className - Additional CSS class name
 */
const KatexEquation = ({ equation, block = false, highlight = true, className = '' }) => {
    const html = useMemo(() => {
        if (!equation) return '';
        try {
            // Translate equation string to LaTeX representation
            const latex = translateToLatex(equation, highlight);
            
            // Render via KaTeX
            return katex.renderToString(latex, {
                displayMode: block,
                throwOnError: false,
                trust: true, // Required to support inline color variables correctly
                strict: false
            });
        } catch (e) {
            logger.error('Error rendering KaTeX equation:', e, { equation });
            // Safe fallback: render text safely by escaping HTML
            const safeEquation = String(equation)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
            return `<span>${safeEquation}</span>`;
        }
    }, [equation, highlight, block]);

    return (
        <span 
            className={`katex-equation-wrapper ${className}`}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    );
};

export default KatexEquation;
