import React, { useState } from 'react';
import { Mic, Check, X } from 'lucide-react';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import './SolveModal.css';
import { logger } from '../../utils/logger';

const SolveModal = ({ isOpen, onClose, onSolve, problem }) => {
    // Manage input state as object { x: "5", y: "10" }
    const [inputValues, setInputValues] = useState({});
    const [variables, setVariables] = useState(['x']);
    const [explanation, setExplanation] = useState("");
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [error, setError] = useState(null);
    const [activeField, setActiveField] = useState(null);
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    const [confirming, setConfirming] = useState(false);

    // Initialize variables on open
    React.useEffect(() => {
        if (isOpen && problem) {
            let vars = [];
            if (problem.variables && problem.variables.length > 0) {
                vars = problem.variables;
            } else if (problem.variable) {
                vars = [problem.variable];
            } else if (problem.initialEquation) {
                // Determine variables from equation if not provided
                // Re-using logic similar to App.jsx or passing it down
                // Simple regex fallback
                const regex = /\b([a-z])\b/gi;
                const known = new Set(['e', 'i', 'sin', 'cos', 'tan', 'log']);
                const found = new Set();
                let m;
                while ((m = regex.exec(problem.initialEquation)) !== null) {
                    const char = m[1].toLowerCase();
                    if (!known.has(char)) found.add(char);
                }
                vars = Array.from(found).sort();
            }
            if (vars.length === 0) vars = ['x'];
            setVariables(vars);

            // Init input values
            const initial = {};
            vars.forEach(v => initial[v] = "");
            setInputValues(initial);
            setExplanation("");
            setConfirming(false);
            setError(null);
        }
    }, [isOpen, problem]);

    if (!isOpen) return null;

    const handleInputChange = (variable, value) => {
        setInputValues(prev => ({ ...prev, [variable]: value }));
        if (confirming) setConfirming(false);
    };

    const handleSubmit = () => {
        // Validation needs to check all fields? Or at least one?
        // Let's require all visible fields to have something
        const missing = variables.some(v => !inputValues[v] || !inputValues[v].trim());
        if (missing) {
            setError("Please enter values for all variables");
            return;
        }

        if (!confirming) {
            setConfirming(true);
            return;
        }

        // If single variable, pass simple value for backward compat? 
        // App.jsx now handles object, so we pass object handles cases with 1 or more.
        // BUT if it's a single variable logic, App.jsx might expect 'x'.
        // Let's pass the object if > 1var, or even for 1var if App handles it.
        // My App.jsx update handles object.

        // Pass simple value if only 1 variable to be safe/cleaner for simple problems
        if (variables.length === 1) {
            onSolve(inputValues[variables[0]], explanation);
        } else {
            onSolve(inputValues, explanation);
        }

        setConfirming(false);
    };

    const handleCancel = () => {
        setConfirming(false);
        onClose();
    };

    const handleMicClick = async (field) => {
        if (isRecording) {
            if (activeField !== field) return;
            const blob = await stopRecording();
            if (blob && blob.size > 0) {
                setIsTranscribing(true);
                try {
                    const { transcribeAudio, isAIReady } = await import('../../services/intentParser');

                    if (!isAIReady()) {
                        setError("AI Service Unavailable");
                        return;
                    }

                    const result = await transcribeAudio(blob);
                    if (result.text) {
                        if (field === 'explanation') {
                            setExplanation(prev => (prev ? prev + " " : "") + result.text);
                        } else {
                            // field is a variable name like 'x'
                            // Clean up text to just get number/expression
                            let val = result.text.replace(new RegExp(`${field}\\s*=\\s*`, 'i'), '').replace(/is equal to/i, '').trim();
                            handleInputChange(field, val);
                        }
                    } else {
                        setError("Could not understand audio");
                    }
                } catch (err) {
                    logger.error(err);
                    setError("Error processing audio");
                } finally {
                    setIsTranscribing(false);
                    setActiveField(null);
                }
            }
        } else {
            const started = await startRecording();
            if (started) {
                setActiveField(field);
                setError(null);
            }
        }
    };

    return (
        <div className="solve-modal-overlay">
            <div className="solve-modal">
                <button className="close-btn" onClick={handleCancel}><X size={24} /></button>
                <h2>Submit Answer</h2>
                <p>Enter the final value{variables.length > 1 ? 's' : ''}:</p>

                <div className="variables-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {variables.map(variable => (
                        <div key={variable} className={`input-wrapper ${isRecording && activeField === variable ? 'recording' : ''}`}>
                            <span className="prefix">{variable} = </span>
                            <input
                                type="text"
                                value={inputValues[variable] || ""}
                                onChange={(e) => handleInputChange(variable, e.target.value)}
                                placeholder="e.g. 5"
                                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                                disabled={isTranscribing}
                                autoFocus={variables.indexOf(variable) === 0}
                            />
                            <button
                                className={`mic-btn ${isRecording && activeField === variable ? 'recording' : ''}`}
                                onClick={() => handleMicClick(variable)}
                                title={`Dictate ${variable}`}
                            >
                                <Mic size={20} />
                            </button>
                        </div>
                    ))}
                </div>

                <div className="explanation-wrapper">
                    <div className="explanation-header">
                        <label>How do you know? (Optional)</label>
                        <button
                            className={`mic-btn-small ${isRecording && activeField === 'explanation' ? 'recording' : ''}`}
                            onClick={() => handleMicClick('explanation')}
                            title="Dictate Explanation"
                        >
                            <Mic size={16} /> {isRecording && activeField === 'explanation' ? 'Stop' : 'Dictate'}
                        </button>
                    </div>
                    <textarea
                        value={explanation}
                        onChange={(e) => setExplanation(e.target.value)}
                        placeholder="Explain your reasoning..."
                        rows={3}
                        className={isRecording && activeField === 'explanation' ? 'recording-border' : ''}
                    />
                </div>

                {error && <div className="error-msg">{error}</div>}

                <div className="modal-actions">
                    <button className="cancel-btn" onClick={handleCancel}>Cancel</button>
                    <button className={`confirm-btn ${confirming ? 'confirming' : ''}`} onClick={handleSubmit}>
                        {confirming ? "Are you sure?" : "Submit Answer"}
                        {!confirming && <Check size={18} />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SolveModal;
