/**
 * commandParser.ts
 *
 * Turns a typed or spoken step ("take away 5 from both sides") into an
 * operation ID and value. Shared by text and voice input.
 *
 * Returns null when nothing matches, or when the value isn't math we can read
 * ("add 5 to the left side"), so the caller can treat the text as a written
 * line or ask the AI.
 */
import { parseExpr } from '../math/parse';

export interface ParsedOperation {
    opId: string;
    opValue: string | null;
}

const NUMBER_WORDS: Record<string, number> = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
    eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
    eighty: 80, ninety: 90,
};
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety';
const UNITS = 'one|two|three|four|five|six|seven|eight|nine';

/** "negative two x squared" -> "-2 x^2" */
export function spokenToMath(text: string): string {
    return text
        .replace(new RegExp(`\\b(${TENS})[-\\s](${UNITS})\\b`, 'gi'),
            (_, t: string, u: string) => String(NUMBER_WORDS[t.toLowerCase()] + NUMBER_WORDS[u.toLowerCase()]))
        .replace(new RegExp(`\\b(${Object.keys(NUMBER_WORDS).join('|')})\\b`, 'gi'),
            w => String(NUMBER_WORDS[w.toLowerCase()]))
        .replace(/\bone[-\s]half\b|\b1[-\s]half\b|\ba half\b/gi, '(1/2)')
        .replace(/\s*\bsquared\b/gi, '^2')
        .replace(/\s*\bcubed\b/gi, '^3')
        .replace(/\s*\bto the power of\s+/gi, '^')
        .replace(/\bsquare root of\b/gi, 'sqrt')
        .replace(/\b(?:divided by|over)\b/gi, '/')
        .replace(/\b(?:multiplied by|times)\b/gi, '*')
        .replace(/\bplus\b/gi, '+')
        .replace(/\bminus\b/gi, '-')
        .replace(/\bnegative\s+/gi, '-')
        .replace(/\bis (?:equal to|less than or equal to|greater than or equal to|less than|greater than)\b/gi,
            m => RELATION_WORDS[m.toLowerCase()])
        .replace(/\bequals\b/gi, '=')
        .trim();
}

const RELATION_WORDS: Record<string, string> = {
    'is equal to': '=',
    'is less than': '<',
    'is greater than': '>',
    'is less than or equal to': '<=',
    'is greater than or equal to': '>=',
};

const BOTH = '(?:both(?:\\s+sides)?|each side|everything)';
const KEYWORDS: Array<[RegExp, string]> = [
    [/^(?:distribute|multiply it out)\b/, 'distribute'],
    [/^(?:combine|collect|add up)\b(?:.*\bterms\b)?\s*$/, 'combine_like_terms'],
    [/^simplify\b/, 'simplify'],
    [/^factor\b/, 'factor'],
    [/^(?:expand|multiply out|foil)\b/, 'expand'],
    [/^(?:zero product|set (?:each|both|the) (?:factors?|one|part|brackets?)|use the zero product)\b/, 'zero_product'],
    [/^(?:take (?:the )?)?square root\b(?!\s+of\s+(?!both|each))/, 'sqrt_both_sides'],
    [/^square(?:\s+both(?:\s+sides)?)?$/, 'square_both_sides'],
];

const VALUED: Array<[RegExp, string]> = [
    [new RegExp(`^(?:divide|div)\\s+(?:${BOTH}\\s+)?by\\s+(.+)$`), 'divide_both_sides'],
    [new RegExp(`^(?:multiply|mul)\\s+(?:${BOTH}\\s+)?by\\s+(.+)$`), 'multiply_both_sides'],
    [new RegExp(`^(?:add|plus)\\s+(.+?)(?:\\s+(?:to|on)\\s+${BOTH})?$`), 'add_both_sides'],
    [new RegExp(`^(?:subtract|sub|minus|take away|take off|remove)\\s+(.+?)(?:\\s+(?:from|on)\\s+${BOTH})?$`), 'subtract_both_sides'],
    [new RegExp(`^(?:times|mul)\\s+(.+?)(?:\\s+on\\s+${BOTH})?$`), 'multiply_both_sides'],
    [/^(?:divided by|div)\s+(.+)$/, 'divide_both_sides'],
    [new RegExp(`^raise\\s+(?:${BOTH}\\s+)?to\\s+(?:the\\s+)?power\\s+(?:of\\s+)?(.+)$`), 'power_both_sides'],
    [new RegExp(`^take root\\s+(.+?)(?:\\s+of\\s+${BOTH})?$`), 'root_both_sides'],
];

export function parseCommandToOperation(text: string | null | undefined): ParsedOperation | null {
    if (!text) return null;
    const input = text.trim().replace(/[.!]$/, '');
    const lower = input.toLowerCase();
    if (/[=<>≤≥]/.test(input)) return null;

    if (/^(?:take (?:the )?)?cube root\b/.test(lower)) return { opId: 'root_both_sides', opValue: '3' };
    for (const [pattern, opId] of KEYWORDS) {
        if (pattern.test(lower)) return { opId, opValue: null };
    }
    for (const [pattern, opId] of VALUED) {
        const m = input.match(new RegExp(pattern.source, 'i'));
        if (!m) continue;
        const value = spokenToMath(m[1]);
        return parseExpr(value) ? { opId, opValue: value } : null;
    }
    return null;
}
