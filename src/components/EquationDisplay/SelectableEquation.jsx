import React, { useState, useEffect } from 'react';
import KatexEquation from './KatexEquation';
import { coefficientOf } from '../../services/equationSolver';
import './SelectableEquation.css';

const RELATIONS = ['=', '<', '>', '<=', '>='];
const OPERATORS = [...RELATIONS, '+', '-', 'or', 'and'];

const SelectableEquation = ({ equation, onOperation, visualSettings }) => {
    const [tokens, setTokens] = useState([]);
    const [selectedIndex, setSelectedIndex] = useState(null);

    useEffect(() => {
        if (!equation) return;

        const newTokens = [];
        let buffer = '';
        let depth = 0;

        const pushBuffer = () => {
            if (buffer.trim()) {
                newTokens.push({ id: `tok-${newTokens.length}`, text: buffer.trim() });
            }
            buffer = '';
        };

        for (let i = 0; i < equation.length; i++) {
            const char = equation[i];
            if (char === '(') { depth++; buffer += char; }
            else if (char === ')') { buffer += char; depth--; }
            else if (depth === 0 && /[-+=<>]/.test(char) && !(/[-+]/.test(char) && /[\^*/]\s*$/.test(buffer))) {
                pushBuffer();
                const text = /[<>]/.test(char) && equation[i + 1] === '=' ? equation.slice(i, ++i + 1) : char;
                newTokens.push({ id: `tok-${newTokens.length}`, text });
            } else if (depth === 0 && /^\s(or|and)\s/.test(equation.slice(i, i + 5))) {
                pushBuffer();
                const text = equation.slice(i).trim().split(/\s/)[0];
                newTokens.push({ id: `tok-${newTokens.length}`, text });
                i += text.length + 1;
            } else { buffer += char; }
        }
        pushBuffer();

        setTokens(newTokens);
        setSelectedIndex(null);
    }, [equation]);

    const hasEquals = tokens.some(t => RELATIONS.includes(t.text));

    const handleTokenClick = (index) => {
        const token = tokens[index];
        if (OPERATORS.includes(token.text)) return;

        if (selectedIndex === index) {
            setSelectedIndex(null);
            return;
        }
        setSelectedIndex(index);
    };

    const handleAction = (action, customValue) => {
        if (selectedIndex === null) return;
        const token = tokens[selectedIndex];
        const value = customValue || token.text;

        switch (action) {
            case 'add_both_sides':
                onOperation('add_both_sides', value);
                break;
            case 'subtract_both_sides':
                onOperation('subtract_both_sides', value);
                break;
            case 'multiply_both_sides':
                onOperation('multiply_both_sides', value);
                break;
            case 'divide_both_sides':
                onOperation('divide_both_sides', value);
                break;
            case 'combine':
                onOperation('combine_like_terms', null);
                break;
            case 'factor':
                onOperation('factor', null);
                break;
            case 'distribute':
                onOperation('distribute', null);
                break;
        }
        setSelectedIndex(null);
    };

    const selectedToken = selectedIndex !== null ? tokens[selectedIndex] : null;
    // Dividing 2x = 10 by "2x" helps nobody; by 2 does.
    const divisor = selectedToken ? coefficientOf(selectedToken.text) ?? selectedToken.text : null;
    const isParenGroup = selectedToken && selectedToken.text.includes('(');

    return (
        <div className="selectable-equation-wrapper">
            <div className="selectable-equation">
                {tokens.map((token, index) => {
                    const isOp = OPERATORS.includes(token.text);
                    const isSelected = selectedIndex === index;
                    return (
                        <span
                            key={token.id}
                            className={[
                                'eq-token',
                                isOp ? 'eq-token-op' : 'eq-token-term',
                                isSelected ? 'eq-token-selected' : '',
                                !isOp ? 'eq-token-clickable' : ''
                            ].filter(Boolean).join(' ')}
                            onClick={() => handleTokenClick(index)}
                            title={!isOp ? 'Tap to select this term' : ''}
                        >
                            {/^(or|and)$/.test(token.text)
                                ? token.text
                                : <KatexEquation equation={token.text} highlight={visualSettings?.syntaxHighlighting} />}
                        </span>
                    );
                })}
            </div>

            {selectedIndex !== null && (
                <div className="eq-action-bar">
                    <div className="eq-action-label">What do you want to do with {selectedToken.text}?</div>
                    {hasEquals && (
                        <>
                            <button className="eq-action-btn" onClick={() => handleAction('add_both_sides')}>
                                Add {selectedToken.text} to both sides
                            </button>
                            <button className="eq-action-btn" onClick={() => handleAction('subtract_both_sides')}>
                                Subtract {selectedToken.text} from both sides
                            </button>
                            <button className="eq-action-btn" onClick={() => handleAction('multiply_both_sides')}>
                                Multiply both sides by {selectedToken.text}
                            </button>
                            <button className="eq-action-btn" onClick={() => handleAction('divide_both_sides', divisor)}>
                                Divide both sides by {divisor}
                            </button>
                        </>
                    )}
                    <button className="eq-action-btn" onClick={() => handleAction('combine')}>
                        Combine like terms
                    </button>
                    {isParenGroup && (
                        <button className="eq-action-btn" onClick={() => handleAction('distribute')}>
                            Distribute
                        </button>
                    )}
                    <button className="eq-action-btn" onClick={() => handleAction('factor')}>
                        Factor
                    </button>
                    <button className="eq-action-btn eq-action-cancel" onClick={() => setSelectedIndex(null)}>
                        Cancel
                    </button>
                </div>
            )}
        </div>
    );
};

export default SelectableEquation;
