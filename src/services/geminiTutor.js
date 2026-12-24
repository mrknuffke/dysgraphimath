import { askAI } from './geminiProxy';
import { evaluate, isFinished } from '../math/check';
import { isRelation, parseLine } from '../math/parse';

const HINTS = [
    'Give a small nudge: one question about what they notice in the current line. Do not name the operation to use.',
    'Name the kind of step that comes next and why it helps. Do not say which numbers to use.',
    'Say exactly what to do next, with the numbers. Do not write the line it makes.',
];
const HIDDEN = "I nearly gave the answer away there. Ask me about just the next step.";
const RECENT = 8;

const pageSoFar = (steps) => steps.map((step, i) => {
    const wrong = step.check?.status === 'mismatch' ? ' [does NOT follow from the line before it]' : '';
    return `${i + 1}. ${step.equation} (${step.description})${wrong}`;
}).join('\n') || 'Nothing yet.';

const chatSoFar = (messages) => messages.slice(-RECENT)
    .map(m => `${m.role === 'user' ? 'Student' : 'You'}: ${m.content}`).join('\n') || 'Nothing yet.';

const CLAIM = /\b([a-z])\b[\s*`$]*(<=|>=|[=<>≤≥]|is|equals|must be)[\s*`$]*([-−]?\d+(?:[./]\d+)?)(?!\d|\s*(?:[a-z]\b|[(+*/^]|times|steps?|more|less))/gi;

const isEquation = (line) => isRelation(line) && line.parts.every(p => p.ops.every(op => op === '='));

/** True if the value makes one of the equations in the line true. */
function solves(line, variable, value) {
    const x = evaluate(parseLine(value).parts[0].exprs[0]);
    return line.parts.some(({ exprs }) => {
        const [first, ...rest] = exprs.map(e => evaluate(e, { [variable]: x }));
        return rest.every(r => Math.abs(r - first) < 1e-9);
    });
}

/** True if the reply states the answer and the student hasn't written it anywhere. */
export function givesAnswerAway(reply, { problem, steps, currentEquation }, said = '') {
    // Word problems start without an equation; the student's first line is the start.
    const start = (problem.initialEquation === '?' ? steps[0]?.equation : problem.initialEquation) ?? '';
    const line = parseLine(start.toLowerCase());
    if (!isRelation(line)) return false;
    const squash = (text) => text.toLowerCase().replace(/\s/g, '');
    const known = [start, currentEquation, said, ...steps.map(s => s.equation)].map(squash).join('\n');
    return [...reply.matchAll(CLAIM)].some(([, letter, word, number]) => {
        const variable = letter.toLowerCase();
        const op = /[a-z]/i.test(word) ? '=' : word;
        const value = number.replace('−', '-');
        if (known.includes(squash(variable + op + value))) return false;
        return isEquation(line) && op === '=' ? solves(line, variable, value) : isFinished(start, `${variable} ${op} ${value}`);
    });
}

async function ask(work, messages, request, said) {
    const { problem, steps, currentEquation } = work;
    const reply = (await askAI(`You are a patient math tutor. Your student has dysgraphia, so writing and reading a lot is hard.

PROBLEM: ${problem.problemText ?? ''}
STARTING LINE: ${problem.initialEquation === '?' ? 'none, the student has to set it up' : problem.initialEquation}

THE STUDENT'S LINES:
${pageSoFar(steps)}

CURRENT LINE: ${currentEquation}

CHAT SO FAR:
${chatSoFar(messages)}

${request}

RULES:
- Never state the final answer, even if they ask for it or give up.
- Help with the next step only. Don't do it for them.
- If a line has a mistake, deal with that first: say which line to look at again and what to check. Don't write the corrected line.
- If they are still stuck after several hints, suggest showing their work to their teacher.
- One or two short sentences. Plain text only: no Markdown, LaTeX or emoji. Write math like 2x + 5 = 15 or x^2.`)).trim();
    return givesAnswerAway(reply, work, said) ? HIDDEN : reply;
}

/**
 * Answers a question about the problem on the page.
 * @param {{problem, steps, currentEquation}} work
 * @param {{role: string, content: string}[]} messages the chat before this question
 * @throws {UserError}
 */
export const getTutorResponse = (work, messages, question) =>
    ask(work, messages, `THE STUDENT ASKS: "${question}"`, question);

// Hints get more specific on the same line and start over on a new one.
let hinted = { page: null, count: 0 };

/** @returns {Promise<{ text: string, more: boolean }>} `more`: the next hint will say more */
export async function getHint(work, messages) {
    const page = JSON.stringify([work.problem.initialEquation, work.problem.problemText, work.steps.map(s => s.equation)]);
    const level = hinted.page === page ? Math.min(hinted.count, HINTS.length - 1) : 0;
    const text = await ask(work, messages, `THE STUDENT WANTS A HINT. ${HINTS[level]}`);
    hinted = { page, count: level + 1 };
    return { text, more: level < HINTS.length - 1 };
}
