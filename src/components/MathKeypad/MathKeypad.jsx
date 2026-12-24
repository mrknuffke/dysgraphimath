import React from 'react';
import './MathKeypad.css';

const symbolKeys = ([first = 'x', second = 'y']) => [
    [first], [second], ['²', '□²', 'squared'], ['√', '√', 'square root'],
    ['('], [')'], ['^', '□ⁿ', 'to the power of'], ['π', 'π', 'pi'],
    ['<', '<', 'less than'], ['>', '>', 'greater than'], ['≤', '≤', 'less than or equal to'], ['≥', '≥', 'greater than or equal to'],
    ['±', '±', 'plus or minus'], ['or'], [',', ',', 'comma'], ['|', '|', 'absolute value bar'],
];
const NUMBER_KEYS = [
    ['7'], ['8'], ['9'], ['/', '÷', 'divided by, or a fraction'],
    ['4'], ['5'], ['6'], ['×', '×', 'times'],
    ['1'], ['2'], ['3'], ['-', '−', 'minus'],
    ['0'], ['.', '.', 'decimal point'], ['=', '=', 'equals'], ['+', '+', 'plus'],
];

const Key = ({ onPress, label, className = '', children }) => (
    <button
        type="button"
        className={`key ${className}`}
        aria-label={label}
        // Keep the cursor in the line box.
        onPointerDown={e => e.preventDefault()}
        onMouseDown={e => e.preventDefault()}
        onClick={onPress}
    >
        {children}
    </button>
);

const MathKeypad = ({ variables, onKey }) => {
    const render = kind => ([value, face = value, label = value]) => (
        <Key key={value} label={label} className={kind} onPress={() => onKey(value)}>{face}</Key>
    );
    return (
        <div className="math-keypad" role="group" aria-label="Math keypad">
            <div className="key-block">{symbolKeys(variables).map(render('key-symbol'))}</div>
            <div className="key-block">
                {NUMBER_KEYS.map(k => render(/\d/.test(k[0]) ? 'key-number' : 'key-symbol')(k))}
            </div>
        </div>
    );
};

export default MathKeypad;
