import { describe, it, expect, vi, beforeEach } from 'vitest';
import { askAI } from './geminiProxy';
import { getHint, getTutorResponse, givesAnswerAway } from './geminiTutor';

vi.mock('./geminiProxy', () => ({ askAI: vi.fn() }));

const work = (start, ...lines) => ({
    problem: { problemText: 'Solve:', initialEquation: start, operationType: 'solve' },
    steps: lines.map(l => ({ description: 'My next line', ...(typeof l === 'string' ? { equation: l } : l) })),
    currentEquation: lines.at(-1)?.equation ?? lines.at(-1) ?? start,
});
const prompt = () => askAI.mock.calls.at(-1)[0];
const hintsFor = async (w, n) => { for (let i = 0; i < n; i++) await getHint(w, []); return prompt(); };

beforeEach(() => { askAI.mockReset(); askAI.mockResolvedValue('What do you notice?'); });

describe('hints', () => {
    it('get more specific on one line and start over on the next', async () => {
        const first = work('2x + 5 = 15');
        expect(await getHint(first, [])).toEqual({ text: 'What do you notice?', more: true });
        expect(prompt()).toContain('small nudge');
        expect(await hintsFor(first, 1)).toContain('kind of step');
        expect((await getHint(first, [])).more).toBe(false);
        expect(prompt()).toContain('exactly what to do next');
        expect(await hintsFor(first, 1)).toContain('exactly what to do next');
        expect(await hintsFor(work('2x + 5 = 15', '2x = 10'), 1)).toContain('small nudge');
    });

    it("don't move on when the AI fails", async () => {
        askAI.mockRejectedValueOnce(new Error('down'));
        await expect(getHint(work('3x = 9'), [])).rejects.toThrow('down');
        await getHint(work('3x = 9'), []);
        expect(prompt()).toContain('small nudge');
    });
});

describe('what the tutor is told', () => {
    it('includes marked lines, the chat and the question', async () => {
        const w = work('2x + 5 = 15', { equation: '2x = 20', check: { status: 'mismatch' } });
        await getTutorResponse(w, [{ role: 'assistant', content: 'Look at the 5.' }], 'why?');
        expect(prompt()).toMatch(/1\. 2x = 20 .*does NOT follow/);
        expect(prompt()).toContain('You: Look at the 5.');
        expect(prompt()).toContain('THE STUDENT ASKS: "why?"');
    });

    it('never says a line is wrong when the check is unsure', async () => {
        await getTutorResponse(work('sin(x) = 1', { equation: 'x = 90', check: { status: 'unknown' } }), [], 'ok?');
        expect(prompt()).not.toContain('does NOT follow');
    });
});

describe('giving the answer away', () => {
    const w = work('2x + 5 = 15', '2x = 10');
    it.each(['So x = 5.', 'That means x is 5', 'x equals 5!', 'x = 5 is the answer', 'You get x = 5 when you divide', 'X = 5.0', '**x** = 5', 'x = 10/2'])('hides "%s"', async (reply) => {
        askAI.mockResolvedValue(reply);
        expect(await getTutorResponse(w, [], 'help')).not.toBe(reply);
    });

    it.each([
        'Divide both sides by 2.', 'You have 2x = 10. What is x being multiplied by?', 'If x = 3, what is 2x + 5?',
        'x is 5 steps away from being alone', 'x = 5y would be different', 'x = 15 is too big', 'x is multiplied by 2',
    ])('keeps "%s"', async (reply) => {
        askAI.mockResolvedValue(reply);
        expect(await getTutorResponse(w, [], 'help')).toBe(reply);
    });

    it('allows an answer the student already has', () => {
        expect(givesAnswerAway('Yes, x = 5 works.', work('2x = 10', 'x = 5'))).toBe(false);
        expect(givesAnswerAway('Put x = 5 back in.', w, 'is it x=5?')).toBe(false);
    });

    it('hides one root of two, and negative and fraction answers', () => {
        expect(givesAnswerAway('One answer is x = 2.', work('x^2 - 5x + 6 = 0'))).toBe(true);
        expect(givesAnswerAway('so x = −3', work('x + 3 = 0'))).toBe(true);
        expect(givesAnswerAway('so x = 3/4', work('4x = 3'))).toBe(true);
    });

    it('covers inequalities', () => {
        expect(givesAnswerAway('so x > 5', work('2x + 5 > 15'))).toBe(true);
        expect(givesAnswerAway('is x > 3 enough?', work('2x + 5 > 15'))).toBe(false);
    });

    it('works on word problems and expressions', () => {
        expect(givesAnswerAway('Let p = 4', work('?'))).toBe(false);
        expect(givesAnswerAway('so x = 4', work('?', '3x = 12'))).toBe(true);
        expect(givesAnswerAway('If x = 4, try it', work('3x + 2x'))).toBe(false);
    });
});
