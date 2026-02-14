import React, { useState, useEffect } from 'react';

const DraggableEquation = ({ equation, onOperation }) => {
    const [tokens, setTokens] = useState([]);

    useEffect(() => {
        if (!equation) return;

        const newTokens = [];
        let currentRef = '';
        let depth = 0;

        // Helper to push current buffer
        const pushBuffer = () => {
            if (currentRef.trim()) {
                newTokens.push({
                    id: `tok-${newTokens.length}`,
                    text: currentRef.trim()
                });
            }
            currentRef = '';
        };

        // Iterate chars
        for (let i = 0; i < equation.length; i++) {
            const char = equation[i];

            if (char === '(') {
                if (depth === 0) pushBuffer(); // Start of group
                depth++;
                currentRef += char;
            } else if (char === ')') {
                currentRef += char;
                depth--;
                if (depth === 0) pushBuffer(); // End of group
            } else if (['+', '-', '='].includes(char) && depth === 0) {
                // Top-level operator
                pushBuffer(); // Push whatever was before

                // Push operator as its own token
                newTokens.push({
                    id: `tok-${newTokens.length}`,
                    text: char
                });
            } else {
                // Regular char or inside parens
                currentRef += char;
            }
        }
        pushBuffer(); // Flush remainder

        setTokens(newTokens);
    }, [equation]);

    const handleDragStart = (e, token, index) => {
        // Prevent dragging operators
        const isOperator = ['=', '+', '-'].includes(token.text);
        if (isOperator) {
            e.preventDefault();
            return;
        }

        // Determine sign based on previous token
        let sign = '+';
        if (index > 0 && tokens[index - 1].text === '-') {
            sign = '-';
        }

        e.dataTransfer.setData("application/json", JSON.stringify({
            value: token.text,
            sign: sign,
            originIndex: index
        }));

        // Add a visual drag class
        e.target.classList.add('dragging-token');
    };

    const handleDrop = (e, targetToken, targetIndex) => {
        e.preventDefault();
        e.target.classList.remove('drag-over-token');
        const data = e.dataTransfer.getData("application/json");
        if (!data) return;

        const { value, sign } = JSON.parse(data);

        // Determine sides
        const equalsIndex = tokens.findIndex(t => t.text === '=');
        const originIndex = JSON.parse(data).originIndex;

        // Check if crossed the equals sign
        const originSide = originIndex < equalsIndex ? 'left' : 'right';
        const targetSide = targetIndex < equalsIndex ? 'left' : 'right';

        if (originSide !== targetSide) {
            const op = sign === '+' ? 'subtract_both_sides' : 'add_both_sides';

            // Allow variables too (e.g. 2x)
            // Simple heuristic: if it contains x, y, z OR is a number
            if (/^[0-9]+[a-z]*$/i.test(value) || !isNaN(parseFloat(value))) {
                if (window.confirm(`Move ${sign}${value} to the other side? (${op.replace(/_/g, ' ')})`)) {
                    onOperation(op, value);
                }
            }
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.target.classList.add('drag-over-token');
    };

    const handleDragLeave = (e) => {
        e.target.classList.remove('drag-over-token');
    }

    return (
        <div className="draggable-equation" style={{
            display: 'flex',
            gap: '12px',
            fontSize: '1.8rem',
            justifyContent: 'center',
            padding: '1.5rem',
            background: 'white',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            flexWrap: 'wrap',
            alignItems: 'center',
            minHeight: '80px'
        }}>
            {tokens.map((token, index) => {
                const isOperator = ['=', '+', '-'].includes(token.text);
                return (
                    <span
                        key={token.id}
                        draggable={!isOperator}
                        onDragStart={(e) => handleDragStart(e, token, index)}
                        onDrop={(e) => handleDrop(e, token, index)}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        className={!isOperator ? "draggable-token" : ""}
                        style={{
                            cursor: isOperator ? 'default' : 'grab',
                            padding: isOperator ? '0 8px' : '4px 12px',
                            fontWeight: isOperator ? 'bold' : 'normal',
                            color: isOperator ? '#64748b' : '#0f172a',
                            // Only bg/border on hover via CSS class, or subtle here
                            background: isOperator ? 'transparent' : '#f1f5f9',
                            borderRadius: '8px',
                            transition: 'all 0.2s ease',
                            border: isOperator ? 'none' : '1px solid transparent'
                        }}
                        title={!isOperator ? "Drag to other side to move" : ""}
                    >
                        {token.text}
                    </span>
                );
            })}
            <style>{`
                .draggable-token:hover {
                    background: #dfe7ef !important;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                    border-color: #cbd5e1 !important;
                }
                .drag-over-token {
                    background: #dbeafe !important;
                    border: 2px dashed #3b82f6 !important;
                }
            `}</style>
        </div>
    );
};

export default DraggableEquation;
