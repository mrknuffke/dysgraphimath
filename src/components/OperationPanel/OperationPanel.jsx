import React from 'react';
import { X } from 'lucide-react';
import { OPERATION_CATEGORIES } from '../../data/operations';
import './OperationPanel.css';

/** Every named step on one screen. */
const OperationPanel = ({ onOperation, onStartStep, onClose }) => {
    const choose = (operation) => {
        onClose();
        if (operation.phrase) onStartStep(operation.phrase);
        else onOperation(operation.id, null);
    };

    return (
        <div
            className="operation-panel-overlay"
            onClick={(e) => e.target === e.currentTarget && onClose()}
            onKeyDown={(e) => e.key === 'Escape' && onClose()}
        >
            <div className="operation-panel" role="dialog" aria-label="Choose a step">
                <div className="panel-header">
                    <h3>Choose a step</h3>
                    <button type="button" className="close-btn" onClick={onClose} aria-label="Close" autoFocus><X size={18} /></button>
                </div>
                {OPERATION_CATEGORIES.map(category => (
                    <section key={category.id} className="operation-group">
                        <h4>{category.label}</h4>
                        <div className="operation-buttons">
                            {category.operations.map(op => (
                                <button key={op.id} type="button" onClick={() => choose(op)}>{op.label}</button>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );
};

export default OperationPanel;
