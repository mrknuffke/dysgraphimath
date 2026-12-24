/** Text editing for the line box: what each keypad key types, and how a typed line is read. */
import { parseLine, isExpression } from '../math/parse';
import { isAnswerForm } from '../math/check';
import { spokenToMath } from './commandParser';

const SPACED = new Set(['=', '<', '>', '≤', '≥', '+', '-', '×', 'or']);
// After one of these (or at the start) a minus is a negative sign, not a subtraction.
const EXPECTS_VALUE = /(^|[=<>≤≥+\-×*/^(±√]|\bor)\s*$/;

/** Types `key` over the selection. Returns the new text and where the cursor goes. */
export function insertKey(text, start, end, key) {
    const before = text.slice(0, start);
    const after = text.slice(end);
    let typed = key;
    let caret = key.length;
    if (key === '√' || key === '(') {
        typed = key === '√' ? '√()' : '(';
        caret = key === '√' ? 2 : 1;
    } else if (key === '-' && EXPECTS_VALUE.test(before)) {
        typed = '-';
        caret = 1;
    } else if (SPACED.has(key)) {
        typed = `${/(^|\s)$/.test(before) ? '' : ' '}${key}${/^\s/.test(after) ? '' : ' '}`;
        caret = typed.length + (/^\s/.test(after) ? 1 : 0);
    }
    return { text: before + typed + after, caret: start + caret };
}

/** Deletes the selection, or one thing before the cursor. " + " counts as one thing. */
export function deleteBack(text, start, end) {
    if (start !== end) return { text: text.slice(0, start) + text.slice(end), caret: start };
    if (start === 0) return { text, caret: 0 };
    const before = text.slice(0, start);
    if (before.endsWith('√(') && text[start] === ')') {
        return { text: before.slice(0, -2) + text.slice(start + 1), caret: start - 2 };
    }
    const size = before.match(/ (?:[=<>≤≥+\-×]|or) $/)?.[0].length ?? 1;
    return { text: before.slice(0, -size) + text.slice(start), caret: start - size };
}

/**
 * Reads what the student typed or said as a line of math.
 * Returns the line to put on the page, or null if it isn't math.
 */
export function readWrittenLine(text, currentEquation, variable = 'x') {
    const found = [text, spokenToMath(text)].find(t => parseLine(t));
    if (!found) return null;
    const equation = found.trim().replace(/\s+/g, ' ');
    const current = parseLine(currentEquation);
    // A bare number while solving means "x = 5".
    if (current && !isExpression(current) && isExpression(parseLine(found)) && isAnswerForm(`x = ${equation}`)) {
        return `${variable} = ${equation}`;
    }
    return equation;
}

/** "2x + 5 = 15" -> its two sides, so equals signs can line up. Null for anything else. */
export function splitRelation(text) {
    if (typeof text !== 'string' || /\b(or|and)\b/.test(text)) return null;
    const pieces = text.split(/(<=|>=|=<|=>|[=<>≤≥≈])/);
    return pieces.length === 3 && pieces[0].trim() && pieces[2].trim()
        ? { left: pieces[0].trim(), op: pieces[1], right: pieces[2].trim() }
        : null;
}
