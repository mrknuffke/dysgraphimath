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
        // Check for explicit solve/step
        if (val.includes('=')) {
            onOperation('solve', val);
        } else {
            // Command parsing
            const parts = val.split(' ');
            const opMap = {
                'add': 'add_both_sides',
                'sub': 'subtract_both_sides',
                'subtract': 'subtract_both_sides',
                'mul': 'multiply_both_sides',
                'multiply': 'multiply_both_sides',
                'div': 'divide_both_sides',
                'divide': 'divide_both_sides',
                'simplify': 'simplify'
            };

            const cmd = parts[0].toLowerCase();
            if (opMap[cmd] && parts[1]) {
                onOperation(opMap[cmd], parts[1]);
            } else if (cmd === 'simplify') {
                // simplify might not have a value
                onOperation('simplify', null);
            } else {
                // Default fallback
                onOperation('solve', val);
            }
        }
        setInputValue("");
    };

    return (
        <div className="steps-display">
            <div className="steps-label">Your Work:</div>

            <div className="steps-container">
                {steps.length === 0 ? (
                    <div className="empty-state">
                        <div className="step-equation active initial-equation">{colorizeEquation(currentEquation)}</div>
                        <p>Ready to start solving.</p>
                        <p className="empty-hint">Press "Speak Next Step" or "Choose Operation" to begin</p>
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
                {steps.length > 0 && !isSolved && (
                    <div className="step-row current-step">
                        <div className="step-number">...</div>
                        <div className="step-content" style={{ width: '100%' }}>
                            <DraggableEquation
                                equation={currentEquation}
                                onOperation={onOperation}
                            />

                            {/* Manual Input Field */}
                            <div className="manual-input-container" style={{
                                marginTop: '1rem',
                                display: 'flex',
                                gap: '8px',
                                alignItems: 'center'
                            }}>
                                <input
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder={isTranscribing ? "Transcribing..." : isRecording ? "Listening..." : "Type command (e.g. 'sub 5') or equation..."}
                                    className="manual-step-input"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleManualSubmit();
                                    }}
                                    disabled={isRecording || isTranscribing}
                                    style={{
                                        flex: 1,
                                        padding: '10px',
                                        borderRadius: '8px',
                                        border: '1px solid #cbd5e1',
                                        fontSize: '1rem'
                                    }}
                                />
                                <button
                                    className={`input-action-btn ${isRecording ? 'recording' : ''}`}
                                    onClick={handleMicClick}
                                    title={isRecording ? "Stop Recording" : "Speak to Type"}
                                    style={{
                                        background: isRecording ? '#ef4444' : '#f1f5f9',
                                        color: isRecording ? 'white' : '#475569',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '10px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        minWidth: '42px'
                                    }}
                                >
                                    {isRecording ? <Square size={20} fill="currentColor" /> : <Mic size={20} />}
                                </button>
                                <button
                                    className="input-action-btn"
                                    onClick={() => onOperation('simplify', null)}
                                    title="Simplify Equation"
                                    style={{
                                        background: '#8b5cf6', // Violet
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '10px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        minWidth: '42px'
                                    }}
                                >
                                    <Sparkles size={20} />
                                </button>
                                <button
                                    className="input-action-btn"
                                    onClick={handleManualSubmit}
                                    title="Submit Step"
                                    style={{
                                        background: '#3b82f6',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        padding: '10px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        minWidth: '42px'
                                    }}
                                >
                                    <ArrowRight size={20} />
                                </button>
                            </div>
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
