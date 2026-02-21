import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, ArrowRight, Sparkles, Pencil, Check, X } from 'lucide-react';
import SelectableEquation from '../EquationDisplay/SelectableEquation';
import { transcribeAudio } from '../../services/operationParser';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { colorizeEquation } from '../../utils/colorCoder';
import './StepsDisplay.css';

const StepsDisplay = ({ steps, currentEquation, isSolved, problem, visualSettings, onOperation, onEditStep }) => {
    const bottomRef = useRef(null);
    const [inputValue, setInputValue] = useState("");
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [editingStep, setEditingStep] = useState(null); // { index, field }
    const [editValue, setEditValue] = useState("");
    const editInputRef = useRef(null);

    // Local audio recorder for this input
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [steps]);

    const handleMicClick = async () => {
        if (isRecording) {
            // Stop
            setIsTranscribing(true);
            const blob = await stopRecording();
            if (blob) {
                const result = await transcribeAudio(blob);
                if (result.text) {
                    setInputValue(result.text);
                }
            }
            setIsTranscribing(false);
        } else {
            // Start
            await startRecording();
        }
    };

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

    const handleManualSubmit = () => {
        if (!inputValue.trim()) return;

        const val = inputValue.trim();
        const lower = val.toLowerCase();

        // Check keywords FIRST (before = sign check, since natural language may contain =)
        // Pattern: "distribute" (with optional extra words)
        if (/^distribute/i.test(lower)) {
            onOperation('distribute', null);
            setInputValue("");
            return;
        }
        if (/^combine/i.test(lower)) {
            onOperation('combine_like_terms', null);
            setInputValue("");
            return;
        }
        if (/^simplify/i.test(lower)) {
            onOperation('simplify', null);
            setInputValue("");
            return;
        }
        if (/^factor/i.test(lower)) {
            onOperation('factor', null);
            setInputValue("");
            return;
        }

        // Check for explicit solve/step (contains =)
        if (val.includes('=')) {
            onOperation('solve', val);
            setInputValue("");
            return;
        }

        // Natural language patterns:
        // "divide both sides by 3" / "divide by 3"
        // "multiply both sides by 2" / "multiply by 2"
        // "add 5 to both sides" / "add 5"
        // "subtract 3 from both sides" / "subtract 3" / "sub 3"

        const opMap = {
            'add': 'add_both_sides',
            'sub': 'subtract_both_sides',
            'subtract': 'subtract_both_sides',
            'mul': 'multiply_both_sides',
            'multiply': 'multiply_both_sides',
            'div': 'divide_both_sides',
            'divide': 'divide_both_sides',
            'simplify': 'simplify',
            'distribute': 'distribute',
            'combine': 'combine_like_terms',
            'factor': 'factor'
        };

        // Pattern: "[op] both sides by [value]" or "[op] by [value]"
        const byPattern = /^(divide|multiply|mul|div)\s+(?:both\s+sides\s+)?by\s+(.+)$/i;
        const byMatch = lower.match(byPattern);
        if (byMatch) {
            const op = opMap[byMatch[1].toLowerCase()];
            const value = byMatch[2].trim();
            if (op && value) {
                onOperation(op, value);
                setInputValue("");
                return;
            }
        }

        // Pattern: "[op] [value] to/from both sides" or "[op] [value]"
        const toFromPattern = /^(add|subtract|sub)\s+(.+?)(?:\s+(?:to|from)\s+(?:both\s+sides)?)?$/i;
        const toFromMatch = lower.match(toFromPattern);
        if (toFromMatch) {
            const op = opMap[toFromMatch[1].toLowerCase()];
            const value = toFromMatch[2].trim();
            if (op && value) {
                onOperation(op, value);
                setInputValue("");
                return;
            }
        }

        // Simple: "[op] [value]" (e.g. "div 3", "add 5")
        const parts = val.split(/\s+/);
        const cmd = parts[0].toLowerCase();
        if (opMap[cmd] && parts.length >= 2) {
            // Take the last token as value (skip filler words)
            const value = parts[parts.length - 1];
            if (!isNaN(parseFloat(value))) {
                onOperation(opMap[cmd], value);
                setInputValue("");
                return;
            }
        }

        // Fallback: treat as solve attempt
        onOperation('solve', val);
        setInputValue("");
    };

    return (
        <div className="steps-display">
            <div className="steps-label">Your Work:</div>

            <div className="steps-container">
                {steps.length === 0 ? (
                    <div className="empty-state">
                        <div className="step-equation active initial-equation">{currentEquation ? colorizeEquation(currentEquation) : "Loading..."}</div>
                        <p>Ready to start solving.</p>
                        <p className="empty-hint">Use the Action Bar below to solve step-by-step.</p>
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
                                        {colorizeEquation(step.equation)}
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
                            />
                        </div>
                    </div>
                )}

                {isSolved && (
                    <div className="solution-indicator">
                        <span className="checkmark">★</span>
                        <div className="solution-text">Looking good!</div>
                        <div className="solution-subtext">You can keep working on this problem or move to the next one.</div>
                        <div className="final-answer">{currentEquation}</div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </div>
    );
};

export default StepsDisplay;
