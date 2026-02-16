import React, { useState, useEffect } from 'react';
import { colorizeEquation } from '../../utils/colorCoder';
import './SelectableEquation.css';

const SelectableEquation = ({ equation, onOperation }) => {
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
            if (char === '(') { if (depth === 0) pushBuffer(); depth++; buffer += char; }
            else if (char === ')') { buffer += char; depth--; if (depth === 0) pushBuffer(); }
            else if (['+', '-', '='].includes(char) && depth === 0) {
                pushBuffer();
                newTokens.push({ id: `tok-${newTokens.length}`, text: char });
            } else { buffer += char; }
        }
        pushBuffer();

        setTokens(newTokens);
        setSelectedIndex(null);
    }, [equation]);

    const equalsIndex = tokens.findIndex(t => t.text === '=');
    const hasEquals = equalsIndex !== -1;

    const handleTokenClick = (index) => {
        const token = tokens[index];
        const isOp = ['=', '+', '-'].includes(token.text);
        if (isOp) return;

        if (selectedIndex === index) {
            setSelectedIndex(null);
            return;
        }
        setSelectedIndex(index);
    };

    const getTokenSide = (index) => {
        if (!hasEquals) return 'left';
        return index < equalsIndex ? 'left' : 'right';
    };

    const getTokenSign = (index) => {
        if (index > 0 && tokens[index - 1].text === '-') return '-';
        return '+';
    };

    const handleAction = (action) => {
        if (selectedIndex === null) return;
        const token = tokens[selectedIndex];
        const value = token.text;

        switch (action) {
            case 'move':
                if (hasEquals) {
                    const sign = getTokenSign(selectedIndex);
                    const op = sign === '+' ? 'subtract_both_sides' : 'add_both_sides';
                    onOperation(op, value);
                }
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
    const selectedSide = selectedIndex !== null ? getTokenSide(selectedIndex) : null;
    const otherSide = selectedSide === 'left' ? 'right' : 'left';
    const isParenGroup = selectedToken && selectedToken.text.includes('(');

    return (
        <div className="selectable-equation-wrapper">
            <div className="selectable-equation">
                {tokens.map((token, index) => {
                    const isOp = ['=', '+', '-'].includes(token.text);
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
                            {isOp ? token.text : colorizeEquation(token.text)}
                        </span>
                    );
                })}
            </div>

            {selectedIndex !== null && (
                <div className="eq-action-bar">
                    {hasEquals && (
                        <button className="eq-action-btn" onClick={() => handleAction('move')}>
                            Move to {otherSide} side
                        </button>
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
