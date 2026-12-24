import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { lineToLatex } from '../../math/latex';
import { logger } from '../../utils/logger';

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
            const latex = lineToLatex(equation, highlight);
            
            // Render via KaTeX
            return katex.renderToString(latex, {
                displayMode: block,
                throwOnError: false,
                // Only our own color classes. Equation text can come from OCR or the AI.
                trust: ({ command }) => command === '\\htmlClass',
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
