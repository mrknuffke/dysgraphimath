import React, { useState } from 'react';
import './OperationPanel.css';

const OperationPanel = ({ onExecute, onClose }) => {
    const [selectedOperation, setSelectedOperation] = useState(null);
    const [inputValue, setInputValue] = useState("");

    const operations = [
        { id: "add_both_sides", label: "Add ___ to both sides", needsValue: true },
        { id: "subtract_both_sides", label: "Subtract ___ from both sides", needsValue: true },
        { id: "multiply_both_sides", label: "Multiply both sides by ___", needsValue: true },
        { id: "divide_both_sides", label: "Divide both sides by ___", needsValue: true },
        { id: "distribute", label: "Distribute", needsValue: false },
        { id: "combine_like_terms", label: "Combine like terms", needsValue: false },
        { id: "simplify", label: "Simplify", needsValue: false }
    ];

    function handleOperationClick(operation) {
        if (operation.needsValue) {
            setSelectedOperation(operation);
            setInputValue("");
        } else {
            onExecute(operation.id, null);
            onClose();
        }
    }

    function handleSubmitValue() {
        if (!inputValue) return;
        onExecute(selectedOperation.id, parseFloat(inputValue));
        setSelectedOperation(null);
        setInputValue("");
        onClose();
    }

    return (
        <div className="operation-panel-overlay">
            <div className="operation-panel">
                <div className="panel-header">
                    <h3>Choose Operation</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                {!selectedOperation ? (
                    <div className="operations-list">
                        {operations.map(op => (
                            <button
                                key={op.id}
                                className="operation-btn"
                                onClick={() => handleOperationClick(op)}
                            >
                                {op.label}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="value-input-container">
                        <h4>{selectedOperation.label.replace('___', '...')}</h4>
                        <div className="input-group">
                            <input
                                type="number"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                autoFocus
                                placeholder="Enter number"
                                onKeyPress={(e) => e.key === 'Enter' && handleSubmitValue()}
                            />
                        </div>
                        <div className="button-group">
                            <button className="execute-btn" onClick={handleSubmitValue}>Execute</button>
                            <button className="back-btn" onClick={() => setSelectedOperation(null)}>Back</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OperationPanel;
