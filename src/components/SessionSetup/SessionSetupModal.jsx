import React from 'react';
import './SessionSetupModal.css';

const SessionSetupModal = ({ onSetupComplete }) => {
    const [mode, setMode] = React.useState('magic'); // 'magic' or 'manual'
    const [magicInput, setMagicInput] = React.useState("");

    const handleMagicSubmit = () => {
        if (!magicInput.trim()) return;
        //Pass the magic input to parent to handle (parsing logic)
        onSetupComplete({ action: "magic", query: magicInput });
    };

    const handleFileUpload = (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = reader.result;
            onSetupComplete({
                action: "analyze-file",
                fileData: base64String,
                mimeType: file.type
            });
        };
        reader.readAsDataURL(file);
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

                        <div className="upload-options">
                            <p className="upload-divider">or upload a problem</p>
                            <div className="upload-buttons">
                                <label className="upload-btn">
                                    📷 Image
                                    <input
                                        type="file"
                                        accept="image/*"
                                        hidden
                                        onChange={(e) => handleFileUpload(e, 'image')}
                                    />
                                </label>
                                <label className="upload-btn">
                                    📄 PDF
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        hidden
                                        onChange={(e) => handleFileUpload(e, 'pdf')}
                                    />
                                </label>
                            </div>
                        </div>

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
