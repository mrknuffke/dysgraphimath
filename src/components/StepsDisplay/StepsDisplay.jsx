import React, { useEffect, useRef, useState } from 'react';
import { FileDown, Mic, Square, ArrowRight, Sparkles } from 'lucide-react';
import { generateSolutionPDF } from '../../utils/pdfGenerator';
import DraggableEquation from '../EquationDisplay/DraggableEquation';
import { transcribeCommand } from '../../services/operationParser';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { colorizeEquation } from '../../utils/colorCoder';
import './StepsDisplay.css';

const StepsDisplay = ({ steps, currentEquation, isSolved, problem, onOperation }) => {
    const bottomRef = useRef(null);
    const [inputValue, setInputValue] = useState("");
    const [isTranscribing, setIsTranscribing] = useState(false);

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
                const text = await transcribeCommand(blob);
                if (text) {
                    // Heuristic: if it looks like an equation, fix formatting? 
                    // The prompt handles "equals" -> "="
                    setInputValue(text);
                }
            }
            setIsTranscribing(false);
        } else {
            // Start
            await startRecording();
        }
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
                                <div className="step-equation">{colorizeEquation(step.equation)}</div>
                                <div className="step-description">→ {step.description}</div>
                            </div>
                        </div>
                    ))
                )}

                {/* Always show the current state at the bottom if steps exist or if it's the initial state */}
                {!isSolved && (
                    <div className="step-row current-step">
                        <div className="step-number">...</div>
                        <div className="step-content" style={{ width: '100%' }}>
                            <DraggableEquation
                                equation={currentEquation || ""}
                                onOperation={onOperation}
                            />
                        </div>
                    </div>
                )}

                {isSolved && (
                    <div className="solution-indicator fade-in">
                        <span className="checkmark">✓</span>
                        <span className="solution-text">Solution found!</span>
                        <div className="final-answer">{currentEquation}</div>
                        <button
                            className="pdf-btn"
                            onClick={() => generateSolutionPDF(problem, steps, currentEquation)}
                        >
                            <FileDown size={16} /> Download PDF Solution
                        </button>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </div>
    );
};

export default StepsDisplay;
