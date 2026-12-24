import { describe, it, expect } from 'vitest';
import katex from 'katex';
import { parseExpr, parseLine } from './parse';
import { toTerms, formatTerms } from './terms';
import { factorTerms, simplifyTerms } from './factor';
import { checkLine, evaluate, isAnswerForm, isFinished } from './check';
import { lineToLatex } from './latex';
import { readProblem, buildProblem, buildProblems, isWordProblem } from './problem';

const at = (text, scope) => evaluate(parseExpr(text), scope);
const factor = text => formatTerms(factorTerms(toTerms(parseExpr(text))));
const simplify = text => formatTerms(simplifyTerms(toTerms(parseExpr(text))));

describe('reading student notation', () => {
    it.each([
        ['2x', 6], ['2(x+1)', 8], ['x(x+2)', 15], ['x(x+2)^2', 75], ['1/2x', 1.5], ['2/3(x+3)', 4],
        ['-x^2', -9], ['x²', 9], ['x⁻¹', 1 / 3], ['3 × x', 9], ['x ÷ 3', 1], ['√9', 3], ['sqrt 9 + 1', 4],
        ['|x - 5|', 2], ['2^-1', 0.5], ['2^2x', 12], ['.5x', 1.5], ['1,200 + x', 1203], ['3*-2', -6],
        ['½x', 1.5], ['xy', 12], ['cbrt(-8)', -2], ['5−x', 2], ['12/2/3', 2], ['2^3^2', 512],
    ])('%s', (text, value) => expect(at(text, { x: 3, y: 4 })).toBeCloseTo(value, 10));

    it.each(['', 'hello', '2x +', '3 4', '(x+1', 'x = ', 'add 5', '5 to the left', 'Plot Point', '2x $ 5'])(
        'rejects %j', text => expect(parseExpr(text)).toBeNull());

    it('reads alternatives, chains and special answers', () => {
        expect(parseLine('x = 2 or 3').parts).toHaveLength(2);
        expect(parseLine('x = 2, x = 3').parts).toHaveLength(2);
        expect(parseLine('x = ±3').parts).toHaveLength(2);
        expect(parseLine('-3 < x <= 5').parts[0].ops).toEqual(['<', '<=']);
        expect(parseLine('no solution')).toEqual({ special: 'none' });
        expect(parseLine('Infinitely many solutions')).toEqual({ special: 'all' });
        expect(parseLine('The slope is 3')).toBeNull();
    });
});

describe('factoring', () => {
    it.each([
        ['x^2 - 5x + 6', ['(x - 2)', '(x - 3)']], ['x^2 - 9', ['(x + 3)', '(x - 3)']],
        ['2x^2 + 7x + 3', ['(2x + 1)', '(x + 3)']], ['x^2 + 6x + 9', ['(x + 3)^2']],
        ['x^3 - x', ['x(', '(x + 1)', '(x - 1)']], ['-x^2 + 4', ['-', '(x - 2)', '(x + 2)']],
    ])('%s', (text, pieces) => {
        const out = factor(text);
        pieces.forEach(p => expect(out).toContain(p));
        expect(at(out, { x: 1.7 })).toBeCloseTo(at(text, { x: 1.7 }), 9);
    });
    it('takes out common factors', () => {
        expect(factor('6x + 9')).toBe('3(2x + 3)');
        expect(factor('4x^2y + 6xy')).toBe('2xy(2x + 3)');
    });
    it('leaves primes alone', () => {
        expect(factor('x^2 + 1')).toBe('x^2 + 1');
        expect(factor('x + 2')).toBe('x + 2');
    });
});

describe('simplifying', () => {
    it.each([
        ['3x + 2x', '5x'], ['2(x+3) + 4x', '6x + 6'], ['(2x+4)/2', 'x + 2'], ['(x^2-4)/(x-2)', 'x + 2'],
        ['x^3 * x^4', 'x^7'], ['x^5/x^2', 'x^3'], ['1/3 + 1/6', '1/2'], ['0.1 + 0.2', '3/10'], ['x/2 + x/3', '5x/6'],
    ])('%s -> %s', (a, b) => expect(simplify(a)).toBe(b));
});

describe('checking the next line', () => {
    const cases = {
        ok: [
            ['2x + 5 = 15', '2x = 10'], ['2x + 5 = 15', 'x = 5'], ['2x + 5 = 15', '5 = x'], ['2x + 5 = 15', '2x + 5 - 5 = 15 - 5'],
            ['3(x+2) = 12', '3x + 6 = 12'], ['x/3 = 4', 'x = 12'], ['x^2 - 5x + 6 = 0', '(x-2)(x-3) = 0'],
            ['x^2 - 5x + 6 = 0', 'x = 2 or x = 3'], ['x^2 - 5x + 6 = 0', 'x = 3, 2'], ['(x-2)(x-3)=0', 'x - 2 = 0 or x - 3 = 0'],
            ['x^2 = 9', 'x = ±3'], ['x^2 = 5', 'x = ±sqrt(5)'], ['x^2 = 5', 'x = ±2.24'], ['3x = 1', 'x = 0.33'],
            ['-2x < 6', 'x > -3'], ['-2x < 6', '-3 < x'], ['-6 < 2x < 10', '-3 < x < 5'], ['x^2 < 9', '-3 < x < 3'],
            ['|x| = 3', 'x = 3 or x = -3'], ['x + 1 = x + 2', 'no solution'], ['x + 1 = x + 2', '1 = 2'],
            ['2(x+1) = 2x + 2', 'infinitely many solutions'], ['2(x+1) = 2x + 2', '2 = 2'], ['3 = 3', '0 = 0'],
            ['2x + y = 5', 'y = 5 - 2x'], ['y - 3 = 2(x - 1)', 'y = 2x + 1'], ['xy = 6', 'y = 6/x'], ['2x + y < 5', 'y < 5 - 2x'],
            ['5/x = 2', '5 = 2x'], ['sqrt(x) = 3', 'x = 9'], ['2^x = 8', 'x = 3'], ['sqrt(x) = x - 2', 'x = 4'],
            ['3x + 2x', '5x'], ['3x + 2x', '3x + 2x = 5x'], ['3x + 2x', '= 5x'.slice(2)], ['x^2 * x^3', 'x^5'], ['2/3', '0.67'],
            ['X + 1 = 3', 'x = 2'], ['sin(x) = 0.5', 'x = 30'], ['0.1x = 0.3', 'x = 3'], ['x^3 - x = 0', 'x(x-1)(x+1) = 0'],
        ],
        mismatch: [
            ['2x + 5 = 15', '2x = 20'], ['2x + 5 = 15', 'x = 10'], ['-2x < 6', 'x < -3'], ['-2x < 6', 'x >= -3'],
            ['x^2 = 9', 'x = 3'], ['2x = 5x', '2 = 5'], ['3(x+2) = 12', '3x + 2 = 12'], ['3x + 2x', '6x'], ['3x + 2x', '5x^2'],
            ['2x + y = 5', 'y = 5 + 2x'], ['x + 1 = x + 2', 'x = 1'], ['2^x = 8', 'x = 4'], ['3x = 1', 'x = 0.3333'.replace('3333', '4')],
            ['(x+3)^2', 'x^2 + 9'], ['x = 3', 'x^2 = 9'],
        ],
        unknown: [
            ['y = 2x + 3', 'y = 2(4) + 3'], ['2x + 5 = 15', '2(5) + 5 = 15'], ['x = 5', 'hello there'], ['Plot Point', 'x = 2'],
            ['x + 2 = 5', 'y = 3'], ['A = pi r^2', 'r = sqrt(A/pi)'],
        ],
    };
    for (const status in cases) {
        it.each(cases[status])(`${status}: %s  ->  %s`, (a, b) => expect(checkLine(a, b).status).toBe(status));
    }
    it('says what went wrong', () => {
        expect(checkLine('x^2 = 9', 'x = 3').reason).toBe('lost');
        expect(checkLine('x = 3', 'x^2 = 9').reason).toBe('gained');
        expect(checkLine('2x = 10', 'x = 4').reason).toBe('different');
        expect(checkLine('3x = 1', 'x = 0.33').reason).toBe('rounded');
    });
});

describe('knowing when a problem is finished', () => {
    it.each(['x = 5', '5 = x', 'x = 5/2', 'x = 2.5', 'x = -3', 'x = sqrt(5)', 'x > -3', 'x = 2 or x = 3', 'no solution', 'x = 1 + sqrt(5)'])(
        '%s is an answer', t => expect(isAnswerForm(t)).toBe(true));
    it.each(['2x = 10', 'x = 10/2', 'x = 2 + 3', 'x = y', '5 = 5', 'x'])(
        '%s is not finished', t => expect(isAnswerForm(t)).toBe(false));
    it('needs an answer to the original problem', () => {
        expect(isFinished('2x + 5 = 15', 'x = 5')).toBe(true);
        expect(isFinished('2x + 5 = 15', 'x = 10')).toBe(false);
        expect(isFinished('x^2 = 9', 'x = 3')).toBe(false);
        expect(isFinished('3x + 2x', '5x', 'simplify')).toBe(true);
        expect(isFinished('3x + 2x + 1', '3x + 2x + 1', 'simplify')).toBe(false);
        expect(isFinished('2(x + 3) + x', '2x + 6 + x', 'simplify')).toBe(false);
        expect(isFinished('x^2 - 9', '(x+3)(x-3)', 'factor')).toBe(true);
        expect(isFinished('4x^2 - 36', '4(x^2 - 9)', 'factor')).toBe(false);
    });
});

describe('drawing equations', () => {
    const samples = ['x^2 - 5x + 6 = 0', '5 * x', 'x ^ 2', '(2x + 5)/2 = 15/2', 'x <= 3', 'x = ±3', 'sqrt(x + 1) = 3', 'x = 2 or x = 3',
        'Plot Point', '(4, 4)', '|x| = 2', '2^(x+1)', 'log(x) = 2', '-2x < 6', '50% of 20', 'cost_a & b', '?', 'x^', '\\frac{1}{2}', '0.50'];
    it.each(samples)('KaTeX accepts %s, with and without color', text => {
        for (const hl of [false, true]) {
            const html = katex.renderToString(lineToLatex(text, hl), { throwOnError: true, trust: true, strict: false });
            expect(html).not.toContain('katex-error');
        }
    });
    it('keeps exponents, fractions and typed decimals', () => {
        expect(lineToLatex('x ^ 2')).toBe('{x}^{2}');
        expect(lineToLatex('(x + 1)/2')).toBe('\\frac{x+1}{2}');
        expect(lineToLatex('0.50')).toBe('0.50');
        expect(lineToLatex('x <= 3')).toContain('\\le');
    });
});

describe('reading problems', () => {
    it.each([
        ['2x + 5 = 15', '2x + 5 = 15', 'solve'], ['-2x < 6', '-2x < 6', 'solve'], ['3) Solve for x: 2x = 4', '2x = 4', 'solve'],
        ['Simplify 3x + 2x', '3x + 2x', 'simplify'], ['Factor x^2 - 9', 'x^2 - 9', 'factor'], ['3x + 2x', '3x + 2x', 'simplify'],
    ])('%s', (text, equation, operationType) => expect(readProblem(text)).toEqual({ equation, operationType }));
    it.each(['Grade 8 fractions', 'algebra word problems', 'IM-2 triangle inequality', 'quadratics', 'x'])(
        '%s is a topic', t => expect(readProblem(t)).toBeNull());
    it('asks the student to set up a word problem', () => {
        const p = buildProblem('Sam buys 3 pens for $2 each. How much does Sam spend?');
        expect(p).toMatchObject({ type: 'word', initialEquation: '?' });
    });
    it('tells a word problem from a topic', () => {
        expect(isWordProblem('Sam buys 3 pens and pays 6 dollars. What does each pen cost?')).toBe(true);
        expect(isWordProblem('give me 5 word problems about slope for grade 8')).toBe(false);
        expect(isWordProblem('grade 8 linear equations')).toBe(false);
    });
    it('reads one problem per line', () => {
        expect(buildProblems('1. x + 1 = 2\n\n2. y - 3 = 4').map(p => [p.initialEquation, p.variable])).toEqual([['x + 1 = 2', 'x'], ['y - 3 = 4', 'y']]);
    });
});
