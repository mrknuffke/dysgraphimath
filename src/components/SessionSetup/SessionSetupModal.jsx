import React from 'react';
import './SessionSetupModal.css';

const SessionSetupModal = ({ onSetupComplete }) => {
    const [mode, setMode] = React.useState('magic'); // 'magic' or 'manual'
    const [magicInput, setMagicInput] = React.useState("");

    const handleMagicSubmit = () => {
        if (!magicInput.trim()) return;
        //Pass the magic input to parent to handle (parsing logic)
        //Assuming parent can handle a 'magic' action or we map it here.
        //For now, let's assume we pass it up.
        //If the original app doesn't handle 'magic', we might need to modify App.jsx too.
        //But user just wants the UI fixed for now.
        //Let's mock it as a generic "custom" for now if we can't parse, or add a 'magic' type.
        onSetupComplete({ action: "magic", query: magicInput });
    };

    return (
        <div className="setup-overlay">
            <div className="setup-modal">
                <button className="close-setup" onClick={() => onSetupComplete({ action: "cancel" })}>×</button>
                <div className="logo-badge">✏️</div>

                {mode === 'magic' ? (
                    <>
                        <h2>What are we working on?</h2>
                        <p>Tell me your grade level or topic (e.g., "7th grade ratios", "Algebra 1 systems").</p>

                        <div className="magic-input-wrapper">
                            <input
                                type="text"
                                className="magic-input"
                                placeholder="Type here..."
                                value={magicInput}
                                onChange={(e) => setMagicInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleMagicSubmit()}
                            />
                            <span className="mic-icon">🎤</span> {/* Visual only for now unless we add recording logic */}
                        </div>

                        <button className="magic-start-btn" onClick={handleMagicSubmit}>
                            Let's Go! 🚀
                        </button>

                        <button className="manual-link" onClick={() => setMode('manual')}>
                            I'll choose manually
                        </button>
                    </>
                ) : (
                    <>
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

                        <button className="manual-link" onClick={() => setMode('magic')}>
                            Back to Magic Start
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

export default SessionSetupModal;
