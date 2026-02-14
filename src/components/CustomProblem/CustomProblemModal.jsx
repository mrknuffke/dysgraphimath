import React, { useState } from 'react';
import { Camera, Bot } from 'lucide-react';
import { extractEquationFromImage } from '../../services/ocrService';
import './CustomProblemModal.css';

const CustomProblemModal = ({ onSubmit, onClose, initialValue = "" }) => {
    const [input, setInput] = useState(initialValue);
    const [isProcessing, setIsProcessing] = useState(false);
    // Use a counter or simple ref for key if needed, or just let React handle file input reset via logic
    const [fileInputKey, setFileInputKey] = useState(0);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsProcessing(true);
        try {
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64String = reader.result;
                const equation = await extractEquationFromImage(base64String);
                setInput(equation);
                setIsProcessing(false);
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error(error);
            alert("Failed to scan image. Please try again.");
            setIsProcessing(false);
        }
        setFileInputKey(prev => prev + 1);
    };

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
                        <label className="media-btn">
                            <Camera size={16} /> Scan / Upload
                            <input
                                key={fileInputKey}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleImageUpload}
                                style={{ display: 'none' }}
                            />
                        </label>
                    </div>
                    {isProcessing && <p className="scanning-text">Scanning image... <Bot size={16} /></p>}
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
