import React from 'react';
import './SessionSetupModal.css';

const SessionSetupModal = ({ onSetupComplete }) => {
    return (
        <div className="setup-overlay">
            <div className="setup-modal">
                <div className="logo-badge">✏️</div>
                <h2>Welcome to DysgraphiMath</h2>
                <p>How would you like to start today?</p>

                <div className="setup-actions">
                    <button className="setup-option-btn primary" onClick={() => onSetupComplete({ action: "custom" })}>
                        <span className="btn-icon">✨</span>
                        <div className="btn-text">
                            <strong>Solve My Own Problem</strong>
                            <span>Type, Speak, or Scan an equation</span>
                        </div>
                    </button>

                    <button className="setup-option-btn secondary" onClick={() => onSetupComplete({ action: "library" })}>
                        <span className="btn-icon">📚</span>
                        <div className="btn-text">
                            <strong>Practice a Topic</strong>
                            <span>Choose from grades 6-12 & Geometry</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SessionSetupModal;
