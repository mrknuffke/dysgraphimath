import { describe, it, expect } from 'vitest';
import { executeOperation, StepError, VALID_OPERATIONS, coefficientOf } from './equationSolver';
import { parseCommandToOperation, spokenToMath } from '../utils/commandParser';
import { checkLine } from '../math/check';
import { OPERATION_CATEGORIES } from '../data/operations';
import { parseLine } from '../math/parse';

const step = (eq, command) => {
    const op = parseCommandToOperation(command);
    expect(op, `"${command}" should be understood`).not.toBeNull();
    return executeOperation(eq, { operation: op.opId, value: op.opValue }).newEquation;
};

describe('steps', () => {
    it.each([
        ['2x + 5 = 15', 'subtract 5', '2x = 10'],
        ['2x = 10', 'divide by 2', 'x = 5'],
        ['2x + 5 = 15', 'divide by 2', 'x + 5/2 = 15/2'],
        ['3x + 2x + 5 = 10', 'subtract 5', '3x + 2x = 5'],
        ['3x + 2x = 10', 'combine like terms', '5x = 10'],
        ['3(x + 2) = 12', 'divide by 3', 'x + 2 = 4'],
        ['3(x + 2) = 12', 'distribute', '3x + 6 = 12'],
        ['2x + 3 = x + 7', 'subtract x', 'x + 3 = 7'],
        ['2x + 3 = x + 7', 'subtract 3x', '-x + 3 = -2x + 7'],
        ['x/3 = 4', 'multiply by 3', 'x = 12'],
        ['5/x = 2', 'multiply by x', '5 = 2x'],
        ['0.5x = 1.25', 'multiply by 2', 'x = 2.5'],
        ['x^2 = 9', 'square root', 'x = 3 or x = -3'],
        ['x^2 = 5', 'square root', 'x = sqrt(5) or x = -sqrt(5)'],
        ['(x + 2)^2 = 9', 'square root both sides', 'x + 2 = 3 or x + 2 = -3'],
        ['x + 2 = 3 or x + 2 = -3', 'subtract 2', 'x = 1 or x = -5'],
        ['x^3 = -8', 'cube root', 'x = -2'],
        ['sqrt(x) = 3', 'square both sides', 'x = 9'],
        ['-2x < 6', 'divide by -2', 'x > -3'],
        ['-2x < 6', 'divide by negative two', 'x > -3'],
        ['-6 < -2x < 10', 'divide by -2', '3 > x > -5'],
        ['(x - 2)(x - 3) = 0', 'set each factor to zero', 'x - 2 = 0 or x - 3 = 0'],
        ['2x + 5 = 15', 'minus 5 from both sides', '2x = 10'],
        ['2x + 5 = 15', 'take away five', '2x = 10'],
        ['x = 10/2', 'simplify', 'x = 5'],
        ['3x + 2x', 'simplify', '5x'],
    ])('%s, %s -> %s', (eq, command, expected) => expect(step(eq, command)).toBe(expected));

    it('factors for real', () => {
        const out = step('x^2 - 5x + 6 = 0', 'factor');
        expect(out).toContain('(x - 2)');
        expect(out).toContain('(x - 3)');
    });

    it('"divide by negative ___" works whether or not the minus is typed', () => {
        for (const value of ['2', '-2', 2]) {
            const r = executeOperation('-2x < 6', { operation: 'divide_by_negative', value });
            expect(r.newEquation).toBe('x > -3');
            expect(r.description).toContain('flipped');
        }
    });

    it.each([
        ['2x + 5 = 15', 'divide by 0'], ['2x + 5 = 15', 'multiply by 0'], ['2x = 5x', 'divide by x'], ['x^2 = -4', 'square root'],
        ['x^2 + 1 = 0', 'factor'], ['x + 2 = 5', 'combine like terms'], ['x < 5', 'multiply by x'], ['3x + 2x', 'add 5'],
        ['x^2 - 5x + 6 = 0', 'set each factor to zero'], ['x^2 < 9', 'square root'], ['x = 5', 'divide by (2 - 2)'],
        ['x(x - 3) = 2(x - 3)', 'divide by (x - 3)'],
    ])('explains why not: %s, %s', (eq, command) => expect(() => step(eq, command)).toThrow(StepError));

    it('allows dividing by a variable when nothing is lost', () => {
        expect(step('xy = 6', 'divide by x')).toBe('y = 6/x');
    });

    it('never changes the solutions', () => {
        const equations = ['2x + 5 = 15', '3(x - 4) = 2x + 1', 'x/2 - 3 = 7', '4 - x = 9', 'x^2 - 5x + 6 = 0', '2(x+1)(x-3) = 0',
            '-3x + 1 < 10', '0.2x + 1.5 = 3', '-(x + 2) = 5', '(x+1)/3 = 2', 'x = 1 or x = 2', '5 - 2(x - 1) >= 3'];
        const commands = ['subtract 5', 'add 2x', 'multiply by 3', 'divide by -4', 'multiply by 1/2', 'distribute', 'expand', 'simplify', 'factor', 'combine like terms'];
        let ran = 0;
        for (const eq of equations) for (const c of commands) {
            let out;
            try { out = step(eq, c); } catch (e) { expect(e).toBeInstanceOf(StepError); continue; }
            expect(parseLine(out), `${eq} | ${c} -> ${out}`).not.toBeNull();
            expect(checkLine(eq, out).status, `${eq} | ${c} -> ${out}`).toBe('ok');
            ran++;
        }
        expect(ran).toBeGreaterThan(80);
    });

    it('supports every listed operation', () => {
        for (const id of Object.keys(VALID_OPERATIONS)) {
            const eq = id === 'zero_product' ? 'x(x - 1) = 0' : id === 'factor' ? 'x^2 - 1 = 0' : '2(x + 1) + x = 8 + 1';
            const { newEquation } = executeOperation(eq, { operation: id, value: '2' });
            expect(parseLine(newEquation), `${id}: ${newEquation}`).not.toBeNull();
        }
    });
});

describe('commands', () => {
    it.each(['2x = 10', 'x = 5', 'add 5 to the left side', 'what do I do next', 'square root of 9 is 3', 'set equal to zero'])(
        'leaves %j for something else', text => expect(parseCommandToOperation(text)).toBeNull());
    it('understands spoken math', () => {
        expect(spokenToMath('two x plus twenty five equals negative three')).toBe('2 x + 25 = -3');
        expect(spokenToMath('x squared is less than or equal to nine')).toBe('x^2 <= 9');
        expect(spokenToMath('x is greater than negative three')).toBe('x > -3');
    });
    it('finds coefficients', () => {
        expect(coefficientOf('2x')).toBe('2');
        expect(coefficientOf('x/3')).toBe('1/3');
        expect(coefficientOf('x')).toBeNull();
        expect(coefficientOf('7')).toBeNull();
    });
});

describe('Steps panel', () => {
    const operations = OPERATION_CATEGORIES.flatMap(c => c.operations);
    it.each(operations.filter(o => o.phrase))('"$phrase" reads as $id', ({ id, phrase }) => {
        expect(parseCommandToOperation(`${phrase}3`)).toEqual({ opId: id, opValue: '3' });
    });
    it('only offers steps the solver has', () => {
        for (const { id } of operations) expect(VALID_OPERATIONS).toHaveProperty(id);
    });
});
