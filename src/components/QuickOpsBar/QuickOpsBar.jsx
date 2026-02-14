import React, { useState } from 'react';
import { OPERATIONS } from '../OperationPanel/OperationPanel';
import './QuickOpsBar.css';

const QuickOpsBar = ({ pinnedOps, onExecute }) => {
    const [activeOp, setActiveOp] = useState(null);
    const [inputValue, setInputValue] = useState("");

    if (!pinnedOps || pinnedOps.length === 0) return null;

    const pinned = OPERATIONS.filter(op => pinnedOps.includes(op.id));

    const handleClick = (op) => {
        if (op.needsValue) {
            setActiveOp(op);
            setInputValue("");
        } else {
            onExecute(op.id, null);
        }
    };

    const handleSubmit = () => {
        if (!inputValue || !activeOp) return;
        onExecute(activeOp.id, parseFloat(inputValue));
        setActiveOp(null);
        setInputValue("");
    };

    return (
        <div className="quick-ops-bar">
            <div className="quick-ops-buttons">
                {pinned.map(op => (
                    <button
                        key={op.id}
                        className={`quick-op-btn ${activeOp?.id === op.id ? 'active' : ''}`}
                        onClick={() => handleClick(op)}
                        title={op.label}
                    >
                        <span className="quick-op-symbol">{op.shortLabel}</span>
                    </button>
                ))}
            </div>

            {activeOp && (
                <div className="quick-op-input">
                    <span className="quick-op-label">{activeOp.label} by:</span>
                    <input
                        type="number"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSubmit()}
                        autoFocus
                        placeholder="#"
                    />
                    <button className="quick-op-go" onClick={handleSubmit}>Go</button>
                    <button className="quick-op-cancel" onClick={() => setActiveOp(null)}>×</button>
                </div>
            )}
        </div>
    );
};

export default QuickOpsBar;
