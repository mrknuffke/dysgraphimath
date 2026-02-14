/**
 * Renders simple math text to HTML string with proper formatting.
 * Handles:
 * - Exponents: 2^3 -> 2<sup>3</sup>, 2^{x+1} -> 2<sup>x+1</sup>
 * - Multiplication: * -> ×
 * - Subtraction: - -> − (en dash)
 * 
 * @param {string} text 
 * @returns {string} HTML string
 */
export function renderMathText(text) {
    if (!text) return "";

    let rendered = text;

    // Replace standard hyphen with en-dash for better typography
    rendered = rendered.replace(/-/g, '−');

    // Replace asterisk with multiplication sign
    rendered = rendered.replace(/\*/g, '×');

    // Handle exponents with braces: 2^{x+1}
    rendered = rendered.replace(/\^{([^}]+)}/g, '<sup>$1</sup>');

    // Handle simple single-digit/char exponents: 2^3, x^y
    // Note: This is a simple regex and might need adjustment for complex cases
    rendered = rendered.replace(/\^([a-zA-Z0-9])/g, '<sup>$1</sup>');

    return rendered;
}
