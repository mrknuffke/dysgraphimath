import React, { useEffect, useRef, useState } from 'react';
import { Pencil, Check, X, CircleAlert, CircleCheck } from 'lucide-react';
import SelectableEquation from '../EquationDisplay/SelectableEquation';
import KatexEquation from '../EquationDisplay/KatexEquation';
import './StepsDisplay.css';

// Says where to look without giving the answer away.
const CHECK_MESSAGES = {
    lost: 'Check this line. A solution from the line above is missing.',
    gained: 'Check this line. It allows a solution the line above does not.',
    different: "Check this line. It doesn't match the line above.",
};

const StepsDisplay = ({ steps, currentEquation, isSolved, visualSettings, onOperation, onEditStep }) => {
    const bottomRef = useRef(null);
    const [editingStep, setEditingStep] = useState(null); // { index, field }
    const [editValue, setEditValue] = useState("");
    const editInputRef = useRef(null);
    const hasFlaggedLine = steps.some(s => s.check?.status === 'mismatch');

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [steps]);

    const startEdit = (index, field, currentValue) => {
        setEditingStep({ index, field });
        setEditValue(currentValue);
        setTimeout(() => editInputRef.current?.focus(), 0);
    };

    const saveEdit = () => {
        if (editingStep && onEditStep) {
            onEditStep(editingStep.index, editingStep.field, editValue);
        }
        setEditingStep(null);
        setEditValue("");
    };

    const cancelEdit = () => {
        setEditingStep(null);
        setEditValue("");
    };

    return (
        <div className="steps-display">
            <div className="steps-label">Your Work:</div>

            <div className="steps-container">
                {steps.length === 0 ? (
                    <div className="empty-state">
                        <div className="step-equation active initial-equation">
                            {currentEquation ? <KatexEquation equation={currentEquation} highlight={visualSettings?.syntaxHighlighting} /> : "Loading..."}
                        </div>
                        <p>Ready to start solving.</p>
                        <p className="empty-hint">Type your next line below, or say a step like "subtract 5".</p>
                    </div>
                ) : (
                    steps.map((step, index) => (
                        <div key={index} className="step-row fade-in">
                            <div className="step-number">{index + 1}.</div>
                            <div className="step-content">
                                {editingStep?.index === index && editingStep?.field === 'equation' ? (
                                    <div className="step-edit-row">
                                        <input
                                            ref={editInputRef}
                                            className="step-edit-input equation-edit"
                                            value={editValue}
                                            onChange={(e) => setEditValue(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
                                        />
                                        <button className="step-edit-btn save" onClick={saveEdit} title="Save"><Check size={16} /></button>
                                        <button className="step-edit-btn cancel" onClick={cancelEdit} title="Cancel"><X size={16} /></button>
                                    </div>
                                ) : (
                                    <div className="step-equation" onClick={() => onEditStep && startEdit(index, 'equation', step.equation)}>
                                        <KatexEquation equation={step.equation} highlight={visualSettings?.syntaxHighlighting} />
                                        {onEditStep && <Pencil size={14} className="step-edit-icon" />}
                                    </div>
                                )}
                                {editingStep?.index === index && editingStep?.field === 'description' ? (
                                    <div className="step-edit-row">
                                        <input
                                            ref={editInputRef}
                                            className="step-edit-input"
                                            value={editValue}
                                            onChange={(e) => setEditValue(e.target.value)}
                                            onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') cancelEdit(); }}
                                        />
                                        <button className="step-edit-btn save" onClick={saveEdit} title="Save"><Check size={16} /></button>
                                        <button className="step-edit-btn cancel" onClick={cancelEdit} title="Cancel"><X size={16} /></button>
                                    </div>
                                ) : (
                                    <div className="step-description" onClick={() => onEditStep && startEdit(index, 'description', step.description)}>
                                        → {step.description}
                                        {onEditStep && <Pencil size={12} className="step-edit-icon" />}
                                        {step.transcript && <div className="step-transcript">"{step.transcript}"</div>}
                                    </div>
                                )}

                                {step.check?.status === 'mismatch' && (
                                    <div className="step-check">
                                        <CircleAlert size={18} aria-hidden="true" />
                                        <span>{CHECK_MESSAGES[step.check.reason] ?? CHECK_MESSAGES.different}</span>
                                    </div>
                                )}

                                {/* Scratch space - show if enabled in settings */}
                                {visualSettings?.showScratchSpace && (
                                    <div className="step-scratch-space">
                                        <div className="scratch-space-label">Scratch Work:</div>
                                        <div className="scratch-space-content" contentEditable suppressContentEditableWarning>
                                            {/* Empty area for scratch work */}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}

                {/* Always show the current state at the bottom if steps exist or if it's the initial state */}
                {!isSolved && (
                    <div className="step-row current-step">
                        <div className="step-number">...</div>
                        <div className="step-content" style={{ width: '100%' }}>
                            <SelectableEquation
                                equation={currentEquation || ""}
                                onOperation={onOperation}
                                visualSettings={visualSettings}
                            />
                        </div>
                    </div>
                )}

                {isSolved && (
                    <div className="solution-indicator">
                        <span className="checkmark"><CircleCheck size={40} aria-hidden="true" /></span>
                        <div className="solution-text">{hasFlaggedLine ? 'This answer works.' : 'Looking good!'}</div>
                        <div className="solution-subtext">
                            {hasFlaggedLine
                                ? 'One of your lines above still needs a look.'
                                : 'You can keep working on this problem or move to the next one.'}
                        </div>
                        <div className="final-answer"><KatexEquation equation={currentEquation} highlight={visualSettings?.syntaxHighlighting} /></div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </div>
    );
};

export default StepsDisplay;
