import React, { useState } from 'react';
import { Pin, PinOff, ChevronRight, ArrowLeft } from 'lucide-react';
import './OperationPanel.css';

// Define the nested structure
const OPERATION_CATEGORIES = [
    {
        id: "basic",
        label: "Basic Math",
        operations: [
            { id: "add_both_sides", label: "Add ___ to both sides", needsValue: true },
            { id: "subtract_both_sides", label: "Subtract ___ from both sides", needsValue: true },
            { id: "multiply_both_sides", label: "Multiply both sides by ___", needsValue: true },
            { id: "divide_both_sides", label: "Divide both sides by ___", needsValue: true },
        ]
    },
    {
        id: "inequalities",
        label: "Inequalities",
        operations: [
            { id: "multiply_by_negative", label: "Multiply by negative ___ (flip sign)", needsValue: true },
            { id: "divide_by_negative", label: "Divide by negative ___ (flip sign)", needsValue: true },
        ]
    },
    {
        id: "powers_roots",
        label: "Powers & Roots",
        operations: [
            { id: "square_both_sides", label: "Square both sides", needsValue: false },
            { id: "sqrt_both_sides", label: "Square root both sides", needsValue: false },
            { id: "power_both_sides", label: "Raise both sides to power ___", needsValue: true },
            { id: "root_both_sides", label: "Take ___ root of both sides", needsValue: true },
        ]
    },
    {
        id: "logs_trig",
        label: "Logs & Trig",
        operations: [
            { id: "log_both_sides", label: "Take log of both sides", needsValue: false },
            { id: "ln_both_sides", label: "Take ln of both sides", needsValue: false },
            { id: "sin_both_sides", label: "Take sin of both sides", needsValue: false },
            { id: "cos_both_sides", label: "Take cos of both sides", needsValue: false },
            { id: "tan_both_sides", label: "Take tan of both sides", needsValue: false },
            { id: "arcsin_both_sides", label: "Take arcsin of both sides", needsValue: false },
            { id: "arccos_both_sides", label: "Take arccos of both sides", needsValue: false },
            { id: "arctan_both_sides", label: "Take arctan of both sides", needsValue: false },
        ]
    },
    {
        id: "algebra",
        label: "Algebra",
        operations: [
            { id: "distribute", label: "Distribute", needsValue: false },
            { id: "combine_like_terms", label: "Combine like terms", needsValue: false },
            { id: "factor", label: "Factor", needsValue: false },
            { id: "zero_product", label: "Set each factor equal to zero", needsValue: false },
            { id: "expand", label: "Expand", needsValue: false },
            { id: "simplify", label: "Simplify", needsValue: false }
        ]
    }
];

const OperationPanel = ({ onOperation, onClose, pinnedOps = [], togglePinnedOp }) => {
    const [currentCategory, setCurrentCategory] = useState(null);
    const [selectedOperation, setSelectedOperation] = useState(null);
    const [inputValue, setInputValue] = useState("");

    function handleCategoryClick(category) {
        setCurrentCategory(category);
    }

    function handleOperationClick(operation) {
        if (operation.needsValue) {
            setSelectedOperation(operation);
            setInputValue("");
        } else {
            onOperation(operation.id, null);
            onClose();
        }
    }

    function handleSubmitValue() {
        if (!inputValue.trim()) return;
        onOperation(selectedOperation.id, inputValue.trim());
        setSelectedOperation(null);
        setInputValue("");
        onClose();
    }

    function handleBack() {
        if (selectedOperation) {
            setSelectedOperation(null);
        } else if (currentCategory) {
            setCurrentCategory(null);
        }
    }

    const isPinned = (opId) => pinnedOps.includes(opId);

    // Flatten operations for pinning check if needed, or just look up
    const allOps = OPERATION_CATEGORIES.flatMap(c => c.operations);

    return (
        <div className="operation-panel-overlay">
            <div className="operation-panel">
                <div className="panel-header">
                    {(currentCategory || selectedOperation) && (
                        <button className="back-nav-btn" onClick={handleBack}><ArrowLeft size={18} /></button>
                    )}
                    <h3>
                        {selectedOperation ? selectedOperation.label.split('___')[0] :
                            currentCategory ? currentCategory.label :
                                "Choose Operation"}
                    </h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                {!currentCategory ? (
                    // Category Selection
                    <div className="category-grid">
                        {OPERATION_CATEGORIES.map(cat => (
                            <button key={cat.id} className="category-card" onClick={() => handleCategoryClick(cat)}>
                                <span className="cat-label">{cat.label}</span>
                                <ChevronRight size={20} className="cat-arrow" />
                            </button>
                        ))}
                    </div>
                ) : !selectedOperation ? (
                    // Operation Selection within Category
                    <div className="operations-list">
                        {currentCategory.operations.map(op => (
                            <div key={op.id} className="operation-row">
                                <button
                                    className="operation-btn"
                                    onClick={() => handleOperationClick(op)}
                                >
                                    {op.label}
                                </button>
                                {togglePinnedOp && (
                                    <button
                                        className={`pin-btn ${isPinned(op.id) ? 'pinned' : ''}`}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            togglePinnedOp(op.id);
                                        }}
                                        title={isPinned(op.id) ? "Unpin from toolbar" : "Pin to toolbar"}
                                    >
                                        {isPinned(op.id) ? <PinOff size={14} /> : <Pin size={14} />}
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    // Value Input
                    <div className="value-input-container">
                        <h4>{selectedOperation.label}</h4>
                        <div className="input-group">
                            <input
                                type="text"
                                autoCapitalize="off"
                                autoCorrect="off"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                autoFocus
                                placeholder="A number or term, like 5 or 2x"
                                onKeyPress={(e) => e.key === 'Enter' && handleSubmitValue()}
                            />
                        </div>
                        <div className="button-group">
                            <button className="execute-btn" onClick={handleSubmitValue}>Do it</button>
                            <button className="back-btn" onClick={() => setSelectedOperation(null)}>Back</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Export flattened operations for reference/IDs
export const OPERATIONS = OPERATION_CATEGORIES.flatMap(c => c.operations);

export default OperationPanel;
