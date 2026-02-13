import React, { useState } from 'react';
import './VoiceConfirmationModal.css';

const VoiceConfirmationModal = ({ command, onConfirm, onCancel }) => {
    // Initialize state from props (parent controls reset via key)
    const [value, setValue] = useState(command.value || "");
    // const [operation, setOperation] = useState(command.operation); // Operation editing not exposed yet
    const operation = command.operation;

    const handleConfirm = () => {
        onConfirm({
            ...command,
            value: value,
            operation: operation
        });
    };

    const opDisplay = operation.replace(/_/g, " ");

    return (
        <div className="voice-modal-overlay">
            <div className="voice-modal">
                <div className="voice-header">
                    <h3>Confirm Voice Command</h3>
                </div>

                <div className="voice-content">
                    <p>I heard:</p>
                    <div className="command-preview">
                        <strong>{opDisplay}</strong>
                        <input
                            type="text"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            className="value-input"
                            placeholder="Value"
                        />
                    </div>
                </div>

                <div className="voice-footer">
                    <button className="cancel-btn" onClick={onCancel}>Cancel</button>
                    <button className="confirm-btn" onClick={handleConfirm}>Execute</button>
                </div>
            </div>
        </div>
    );
};

export default VoiceConfirmationModal;
