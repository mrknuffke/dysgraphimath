import React, { useMemo, useState } from 'react';
import KatexEquation from './KatexEquation';
import { coefficientOf } from '../../services/equationSolver';
import { normalizeNotation } from '../../math/parse';
import './SelectableEquation.css';

const RELATIONS = ['=', '<', '>', '<=', '>='];
const OPERATORS = [...RELATIONS, '+', '-', 'or', 'and'];

/** "2x + 5 = 15" -> ['2x', '+', '5', '=', '15']. Parentheses stay whole. */
function tokenize(text) {
    const equation = normalizeNotation(text);
    const tokens = [];
    let buffer = '';
    let depth = 0;
    const pushBuffer = () => {
        if (buffer.trim()) tokens.push(buffer.trim());
        buffer = '';
    };

    for (let i = 0; i < equation.length; i++) {
        const char = equation[i];
        if (char === '(') { depth++; buffer += char; }
        else if (char === ')') { buffer += char; depth--; }
        else if (depth === 0 && /[-+=<>]/.test(char) && !(/[-+]/.test(char) && /[\^*/]\s*$/.test(buffer))) {
            pushBuffer();
            tokens.push(/[<>]/.test(char) && equation[i + 1] === '=' ? equation.slice(i, ++i + 1) : char);
        } else if (depth === 0 && /^\s(or|and)\s/.test(equation.slice(i, i + 5))) {
            pushBuffer();
            const word = equation.slice(i).trim().split(/\s/)[0];
            tokens.push(word);
            i += word.length + 1;
        } else { buffer += char; }
    }
    pushBuffer();
    return tokens;
}

/**
 * The newest line on the page. Tapping a term offers steps that use it.
 * Fills the notebook's columns: left side, relation, right side.
 * Give it key={equation} so a new line starts with nothing selected.
 */
const SelectableEquation = ({ equation, onOperation, highlight }) => {
    const [selectedIndex, setSelectedIndex] = useState(null);
    const tokens = useMemo(() => tokenize(equation), [equation]);

    const relations = tokens.flatMap((t, i) => (RELATIONS.includes(t) ? [i] : []));
    const splitAt = relations.length === 1 && !tokens.some(t => t === 'or' || t === 'and') ? relations[0] : null;
    const selected = selectedIndex !== null ? tokens[selectedIndex] : null;
    // Dividing 2x = 10 by "2x" helps nobody; by 2 does.
    const divisor = selected ? coefficientOf(selected) ?? selected : null;

    const act = (opId, value = null) => {
        setSelectedIndex(null);
        onOperation(opId, value);
    };

    const renderToken = (text, index) => {
        const math = /^(or|and)$/.test(text) ? text : <KatexEquation equation={text} highlight={highlight} />;
        if (OPERATORS.includes(text)) {
            // A minus at the start of a side belongs to the number, so it gets no space.
            const isSign = text === '-' && (index === 0 || RELATIONS.includes(tokens[index - 1]) || /^(or|and)$/.test(tokens[index - 1]));
            return <span key={index} className={`eq-token-op ${isSign ? 'eq-token-sign' : ''}`}>{math}</span>;
        }
        return (
            <button
                key={index}
                type="button"
                className={`eq-token-term ${selectedIndex === index ? 'eq-token-selected' : ''}`}
                aria-pressed={selectedIndex === index}
                aria-label={text}
                title="Tap for steps that use this term"
                onClick={() => setSelectedIndex(selectedIndex === index ? null : index)}
            >
                {math}
            </button>
        );
    };
    const part = (from, to) => tokens.slice(from, to).map((t, i) => renderToken(t, from + i));

    const action = (label, value, onClick) => (
        <button type="button" className="eq-action-btn" aria-label={label.replace('___', value ?? '')} onClick={onClick}>
            {value
                ? <>{label.split('___')[0]}<KatexEquation equation={value} highlight={false} />{label.split('___')[1]}</>
                : label}
        </button>
    );

    return (
        <>
            {splitAt === null ? <div className="line-whole">{part(0)}</div> : (
                <>
                    <div className="line-left">{part(0, splitAt)}</div>
                    <div className="line-op">{part(splitAt, splitAt + 1)}</div>
                    <div className="line-right">{part(splitAt + 1)}</div>
                </>
            )}
            {selected && (
                <div className="eq-action-bar line-under">
                    {relations.length > 0 && (
                        <>
                            {action('Add ___ to both sides', selected, () => act('add_both_sides', selected))}
                            {action('Subtract ___ from both sides', selected, () => act('subtract_both_sides', selected))}
                            {action('Multiply both sides by ___', selected, () => act('multiply_both_sides', selected))}
                            {action('Divide both sides by ___', divisor, () => act('divide_both_sides', divisor))}
                        </>
                    )}
                    {action('Combine like terms', null, () => act('combine_like_terms'))}
                    {selected.includes('(') && action('Distribute', null, () => act('distribute'))}
                    {action('Factor', null, () => act('factor'))}
                    <button type="button" className="eq-action-btn eq-action-cancel" onClick={() => setSelectedIndex(null)}>Cancel</button>
                </div>
            )}
        </>
    );
};

export default SelectableEquation;
