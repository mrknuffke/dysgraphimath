import React, { useState } from 'react';
import { Mic, Check, X } from 'lucide-react';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import './SolveModal.css';

const SolveModal = ({ isOpen, onClose, onSolve, problem }) => {
    const [inputValue, setInputValue] = useState("");
    const [explanation, setExplanation] = useState("");
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [error, setError] = useState(null);
    const [activeField, setActiveField] = useState(null); // Moved up to valid hook position
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    if (!isOpen) return null;

    const handleSubmit = () => {
        if (!inputValue.trim()) return;
        onSolve(inputValue, explanation);
        setInputValue("");
        setExplanation("");
        setError(null);
    };

    const handleMicClick = async (field) => {
        if (isRecording) {
            if (activeField !== field) return; // Prevent stopping the wrong one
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
                        if (field === 'input') {
                            setInputValue(result.text.replace(/x\s*=\s*/i, '').replace(/is equal to/i, '').trim());
                        } else {
                            setExplanation(prev => (prev ? prev + " " : "") + result.text);
                        }
                    } else {
                        setError("Could not understand audio");
                    }
                } catch (err) {
                    console.error(err);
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
                <button className="close-btn" onClick={onClose}><X size={24} /></button>
                <h2>Solve Problem</h2>
                <p>Enter the final value for <strong>{problem?.variable || "x"}</strong>:</p>

                <div className={`input-wrapper ${isRecording && activeField === 'input' ? 'recording' : ''}`}>
                    <span className="prefix">{problem?.variable || "x"} = </span>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="e.g. 5, 2.5, 1/2"
                        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                        disabled={isTranscribing}
                        autoFocus
                    />
                    <button
                        className={`mic-btn ${isRecording && activeField === 'input' ? 'recording' : ''}`}
                        onClick={() => handleMicClick('input')}
                        title="Dictate Answer"
                    >
                        <Mic size={20} />
                    </button>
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
                    <button className="cancel-btn" onClick={onClose}>Cancel</button>
                    <button className="confirm-btn" onClick={handleSubmit}>
                        Check Answer <Check size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SolveModal;
