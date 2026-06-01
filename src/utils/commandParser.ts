/**
 * commandParser.ts
 *
 * Shared command-to-operation parser. Single source of truth for all
 * natural-language text commands that map to a local math operation ID.
 *
 * Used by:
 *   - App.jsx › handleCommand()   (voice + text input via CommandBar)
 *   - StepsDisplay.jsx › handleManualSubmit()  (inline text input)
 *
 * Returns { opId, opValue } when a local regex matches, or null when
 * the caller should fall through to Gemini / a solve attempt.
 */

export interface ParsedOperation {
    opId: string;
    opValue: string | null;
}

/**
 * Parses raw text input into a structured operation or returns null if no match is found.
 * 
 * @param text Raw command text
 * @returns ParsedOperation structure or null
 */
export function parseCommandToOperation(text: string | null | undefined): ParsedOperation | null {
    if (!text) return null;
    const lower = text.trim().toLowerCase();

    // ── Keyword-only operations (no numeric value needed) ─────────────────────
    if (/^distribute/i.test(lower)) return { opId: 'distribute', opValue: null };
    if (/^combine/i.test(lower)) return { opId: 'combine_like_terms', opValue: null };
    if (/^simplify/i.test(lower)) return { opId: 'simplify', opValue: null };
    if (/^factor/i.test(lower)) return { opId: 'factor', opValue: null };
    if (/^expand/i.test(lower)) return { opId: 'expand', opValue: null };
    if (/^square\s+root/i.test(lower)) return { opId: 'sqrt_both_sides', opValue: null };
    if (/^square/i.test(lower)) return { opId: 'square_both_sides', opValue: null };

    // ── "divide/multiply both sides by X" ────────────────────────────────────
    const byMatch = lower.match(/^(?:divide|div)\s+(?:both\s+sides\s+)?by\s+(.+)$/);
    if (byMatch) return { opId: 'divide_both_sides', opValue: byMatch[1].trim() };

    const mulMatch = lower.match(/^(?:multiply|mul)\s+(?:both\s+sides\s+)?by\s+(.+)$/);
    if (mulMatch) return { opId: 'multiply_both_sides', opValue: mulMatch[1].trim() };

    // ── "add X to both sides" ─────────────────────────────────────────────────
    const addMatch = lower.match(/^add\s+(.+?)(?:\s+to\s+(?:both\s+sides)?)?$/);
    if (addMatch) return { opId: 'add_both_sides', opValue: addMatch[1].trim() };

    // ── "subtract X from both sides" / "sub X" ───────────────────────────────
    const subMatch = lower.match(/^(?:subtract|sub)\s+(.+?)(?:\s+from\s+(?:both\s+sides)?)?$/);
    if (subMatch) return { opId: 'subtract_both_sides', opValue: subMatch[1].trim() };

    // ── Short forms: "div 3", "mul 2", "add 5", "sub 3" ─────────────────────
    const shortMatch = lower.match(/^(div|mul|add|sub)\s+(\S+)$/);
    if (shortMatch) {
        const opMap: Record<string, string> = {
            div: 'divide_both_sides',
            mul: 'multiply_both_sides',
            add: 'add_both_sides',
            sub: 'subtract_both_sides',
        };
        return { opId: opMap[shortMatch[1]], opValue: shortMatch[2] };
    }

    // No local match → caller should use Gemini or treat as solve attempt
    return null;
}
