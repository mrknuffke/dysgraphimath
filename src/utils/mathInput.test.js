import { describe, it, expect } from 'vitest';
import { insertKey, deleteBack, readWrittenLine, splitRelation } from './mathInput';

const type = (keys, from = '') => keys.reduce(
    (s, k) => (k === 'DEL' ? deleteBack(s.text, s.caret, s.caret) : insertKey(s.text, s.caret, s.caret, k)),
    { text: from, caret: from.length }
);

describe('keypad typing', () => {
    it.each([
        [['2', 'x', '+', '5', '=', '1', '5'], '2x + 5 = 15'],
        [['x', '=', '-', '3'], 'x = -3'],
        [['-', '2', 'x', '<', '6'], '-2x < 6'],
        [['3', '×', '-', '2'], '3 × -2'],
        [['4', '-', '(', '-', '1', ')'], '4 - (-1)'],
        [['x', '=', '2', 'or', 'x', '=', '-', '3'], 'x = 2 or x = -3'],
        [['√', '9'], '√(9)'],
        [['x', '²', '=', '9'], 'x² = 9'],
        [['x', '=', 'DEL', '+', '1'], 'x + 1'],
        [['√', 'DEL', '4'], '4'],
        [['1', '2', 'DEL'], '1'],
        [['DEL'], ''],
    ])('%j types "%s"', (keys, expected) => expect(type(keys).text).toBe(expected));

    it('inserts in the middle without doubling spaces', () => {
        const r = insertKey('2x + 5 = 15', 6, 6, '-');
        expect(r.text).toBe('2x + 5 - = 15');
        expect(insertKey(r.text, r.caret, r.caret, '5').text).toBe('2x + 5 - 5= 15');
    });

    it('replaces a selection', () => {
        expect(insertKey('2x = 10', 5, 7, '8')).toEqual({ text: '2x = 8', caret: 6 });
        expect(deleteBack('2x = 10', 0, 5)).toEqual({ text: '10', caret: 0 });
    });
});

describe('readWrittenLine', () => {
    it.each([
        ['2x=10', '2x + 5 = 15', '2x=10'],
        ['5', '2x = 10', 'x = 5'],
        ['5x', '3x + 2x', '5x'],
        ['7', '3 + 4', '7'],
        ['two x equals ten', '2x + 5 = 15', '2 x = 10'],
        ['move the five', '2x + 5 = 15', null],
    ])('%s after %s', (text, current, expected) => expect(readWrittenLine(text, current)).toBe(expected));

    it('uses the variable in the problem', () => expect(readWrittenLine('4', '2p = 8', 'p')).toBe('p = 4'));
});

describe('splitRelation', () => {
    it.each([
        ['2x + 5 = 15', ['2x + 5', '=', '15']],
        ['-2x <= 6', ['-2x', '<=', '6']],
        ['x ≥ 3', ['x', '≥', '3']],
        ['-3 < x < 5', null],
        ['x = 2 or x = 3', null],
        ['3x + 2x', null],
        ['x =', null],
    ])('%s', (text, expected) => {
        const r = splitRelation(text);
        expect(r && [r.left, r.op, r.right]).toEqual(expected);
    });
});
