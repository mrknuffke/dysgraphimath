/** Turns typed, pasted or scanned text into problem objects. */
import { parseLine, isExpression, variablesOf } from './parse';

const VERBS = { solve: 'solve', simplify: 'simplify', evaluate: 'evaluate', determine: 'determine', factor: 'factor', expand: 'simplify', combine: 'simplify', calculate: 'evaluate', find: 'determine' };
const INSTRUCTIONS = {
    solve: 'Solve the equation:',
    simplify: 'Simplify the expression:',
    evaluate: 'Evaluate:',
    determine: 'Determine the value:',
    factor: 'Factor the expression:',
};

/** "3) Solve for x: 2x + 5 = 15" -> { equation: '2x + 5 = 15', operationType: 'solve' }, or null if it isn't math. */
export function readProblem(text) {
    let rest = String(text).trim().replace(/^(?:#?\d+\s*[.)](?=\s)|[a-z]\)\s)\s*/i, '');
    let operationType = null;
    const verb = rest.match(/^(solve|simplify|evaluate|determine|factor|expand|calculate|find)\b(?:\s+(?:the\s+)?(?:equation|expression|inequality|value))?(?:\s+for\s+[a-z])?\s*:?\s*/i);
    if (verb) {
        operationType = VERBS[verb[1].toLowerCase()];
        rest = rest.slice(verb[0].length);
    }
    const line = parseLine(rest);
    if (!line || line.special) return null;
    const expression = isExpression(line);
    // A bare word-like answer such as "x" isn't a problem.
    if (expression && !/\d|[-+*/^]/.test(rest)) return null;
    if (expression && operationType === 'solve') operationType = 'simplify';
    return { equation: rest.trim(), operationType: operationType ?? (expression ? 'simplify' : 'solve') };
}

/** A pasted word problem, as opposed to a topic to make a problem about. */
export function isWordProblem(text) {
    const t = String(text).trim();
    if (/^(give|make|generate|create|write|practice|i want|can you|quiz)\b/i.test(t)) return false;
    return t.split(/\s+/).length >= 6 && /\d/.test(t);
}

export function buildProblem(text, options = {}) {
    const read = readProblem(text);
    const base = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`,
        topic: 'My problem',
        subtopic: '',
        solution: null,
    };
    if (!read) {
        // Several words: a word problem. The student writes the equation as the first step.
        const isWords = (String(text).match(/[A-Za-z]{2,}/g) ?? []).length >= 3;
        return isWords
            ? { ...base, type: 'word', operationType: options.operationType || 'solve', problemText: text.trim(), initialEquation: '?' }
            : { ...base, type: 'equation', operationType: options.operationType || 'solve', problemText: INSTRUCTIONS.solve, initialEquation: text.trim() };
    }
    const operationType = options.operationType || read.operationType;
    const line = parseLine(read.equation);
    const vars = variablesOf(...line.parts.flatMap(p => p.exprs));
    const variable = vars.has('x') ? 'x' : [...vars][0] ?? 'x';
    return {
        ...base,
        type: 'equation',
        operationType,
        problemText: options.fullText || INSTRUCTIONS[operationType] || 'Solve:',
        initialEquation: read.equation,
        variable,
    };
}

/** One problem per line. */
export const buildProblems = (text, options) => String(text)
    .split(/\n/).map(l => l.trim()).filter(Boolean)
    .map(l => buildProblem(l, options));
