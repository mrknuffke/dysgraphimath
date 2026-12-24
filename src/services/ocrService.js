import { askAI, filePart, withoutFences } from './geminiProxy';
import { UserError } from '../utils/userError';

const PROBLEMS_PROMPT = `Copy the math problems from this file.

- One problem per line. Copy all of them, in order.
- Use ^ for exponents, * for multiplication and / for division.
- Copy word problems in full, on one line.
- If there is an instruction such as "simplify" or "factor", put it in front of the expression.
- Leave out numbering such as "1." or "a)" and anything that isn't a problem.
- The handwriting may be messy. Use the rest of the problem to tell look-alike marks apart (1 and l, 0 and O, 5 and S).
- Do not solve anything.
- If there are no problems, answer with the single word NOTHING.

Answer with the problems only.`;

const linePrompt = (previousLine) => `This is a photo of handwritten math by a student whose handwriting is hard to read. Write down what they wrote.

- Copy it exactly, even if the math is wrong. Do not correct it, simplify it, solve it or add to it. If they made a mistake, they need to see it.
- Use ^ for exponents, * for multiplication, / for fractions, sqrt() for roots, <= and >= for inequalities, and "or" between two answers.
- If they wrote several lines, put each on its own line.
- Leave out anything crossed out.
${previousLine && previousLine !== '?' ? `- The line above it on their page is: ${previousLine}
  Use that only to tell look-alike marks apart, such as which letter they are using. It does not tell you what the new line should say.
` : ''}- If you can't read any of it, answer with the single word NOTHING.

Answer with the math only.`;

async function readLines(prompt, dataUrl, nothingFound) {
    const text = withoutFences(await askAI([prompt, filePart(dataUrl)])).replaceAll('$', '');
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length || /^nothing\.?$/i.test(text.trim())) throw new UserError(nothingFound, 'nothing_found');
    return lines;
}

/** Copies problems from a photo or PDF, one per line. @throws {UserError} */
export async function readProblems(dataUrl) {
    return (await readLines(PROBLEMS_PROMPT, dataUrl, "I couldn't find any math in that. Try a closer, brighter photo.")).join('\n');
}

/** Reads the student's own handwriting. @returns {Promise<string[]>} the lines, mistakes included @throws {UserError} */
export function readHandwriting(dataUrl, previousLine) {
    return readLines(linePrompt(previousLine), dataUrl, "I couldn't read that. Try writing it bigger.");
}
