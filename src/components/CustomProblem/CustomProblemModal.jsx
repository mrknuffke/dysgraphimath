import React, { useState } from 'react';
import './CustomProblemModal.css';

const CustomProblemModal = ({ onSubmit, onClose }) => {
    const [input, setInput] = useState("");

    const handleSubmit = () => {
        if (!input.trim()) return;

        // Create a custom problem object
        const customProblem = {
            id: `custom-${Date.now()}`,
            topic: "Custom",
            subtopic: "User Entry",
            difficulty: "custom",
            problemText: "Solve the equation:",
            initialEquation: input.trim(),
            solution: null // Solver will determine correctness by simplifying
        };

        onSubmit(customProblem);
    };

    return (
        <div className="custom-problem-overlay">
            <div className="custom-problem-modal">
                <div className="modal-header">
                    <h3>Enter Your Problem</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="modal-content">
                    <div className="input-group">
                        <label>Type your equation:</label>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="e.g., 3x + 5 = 20"
                            autoFocus
                        />
                    </div>

                    <div className="divider"><span>OR</span></div>

                    <div className="media-buttons">
                        <button className="media-btn disabled" title="Coming in Phase 4">
                            📷 Take Photo
                        </button>
                        <button className="media-btn disabled" title="Coming in Phase 4">
                            📁 Upload Image
                        </button>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="cancel-btn" onClick={onClose}>Cancel</button>
                    <button className="submit-btn" onClick={handleSubmit} disabled={!input.trim()}>
                        Start Solving
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CustomProblemModal;
