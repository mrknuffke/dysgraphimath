import React, { useState, useEffect } from 'react';
import { Trophy, ArrowRight, FileDown, X, User } from 'lucide-react';
import './CompletionModal.css';

const CompletionModal = ({ onNext, onFinish, onClose, studentName, setStudentName }) => {
    const [nameInput, setNameInput] = useState(studentName || "");
    const [explanation, setExplanation] = useState("");
    const [isAskingName, setIsAskingName] = useState(false);

    useEffect(() => {
        setNameInput(studentName || "");
    }, [studentName]);

    const handleNext = () => {
        // Just go to next, don't worry about name unless they entered one
        if (nameInput && nameInput !== studentName) {
            setStudentName(nameInput);
        }
        onNext();
    };

    const handleFinishClick = () => {
        if (!nameInput.trim()) {
            setIsAskingName(true);
        } else {
            setStudentName(nameInput);
            onFinish(explanation);
        }
    };

    const handleNameSubmit = () => {
        if (!nameInput.trim()) return;
        setStudentName(nameInput);
        onFinish(explanation);
    };

    return (
        <div className="completion-overlay">
            <div className="completion-modal">
                <button className="close-icon" onClick={onClose} title="Return to view problem">
                    <X size={20} />
                </button>

                <div className="completion-header">
                    <div className="trophy-icon">
                        <Trophy size={48} />
                    </div>
                    <h2>Problem Solved!</h2>
                    <p>Great job! This problem has been added to your session.</p>
                </div>

                <div className="completion-body">
                    {isAskingName ? (
                        <div className="name-prompt-slide">
                            <div className="completion-form-group">
                                <label>Enter Student Name for Report:</label>
                                <div className="input-wrapper name-input">
                                    <User size={18} />
                                    <input
                                        type="text"
                                        placeholder="Your Name"
                                        value={nameInput}
                                        onChange={(e) => setNameInput(e.target.value)}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div className="completion-form-group">
                                <label>Explain your thinking (Optional):</label>
                                <div className="explanation-area">
                                    <textarea
                                        placeholder="How did you solve this?"
                                        rows={3}
                                        value={explanation}
                                        onChange={(e) => setExplanation(e.target.value)}
                                    />
                                    {/* Mic button logic to be added if needed, or simple text for now */}
                                </div>
                            </div>

                            <button className="primary-btn full-width" onClick={handleNameSubmit}>
                                <FileDown size={18} /> Generate PDF
                            </button>
                        </div>
                    ) : (
                        <div className="action-buttons">
                            <button className="secondary-btn" onClick={handleFinishClick}>
                                <FileDown size={18} /> Finish & Download
                            </button>
                            <button className="primary-btn" onClick={handleNext}>
                                Next Problem <ArrowRight size={18} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CompletionModal;
