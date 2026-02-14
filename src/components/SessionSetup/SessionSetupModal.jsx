import React from 'react';
import { Pencil, Mic, Rocket, FileText, Camera, FileDown, Sparkles, Library } from 'lucide-react';
import './SessionSetupModal.css';

const SessionSetupModal = ({ onSetupComplete }) => {
    const [mode, setMode] = React.useState('magic'); // 'magic' or 'manual'
    const [magicInput, setMagicInput] = React.useState("");
    const [showTextInput, setShowTextInput] = React.useState(false);
    const [activityText, setActivityText] = React.useState("");

    const handleMagicSubmit = () => {
        if (!magicInput.trim()) return;
        onSetupComplete({ action: "magic", query: magicInput });
    };

    const handleFileUpload = (e) => {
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

    const handleTextSubmit = () => {
        if (!activityText.trim()) return;
        onSetupComplete({
            action: "analyze-file",
            fileData: activityText,
            mimeType: "text/plain"
        });
    };

    return (
        <div className="setup-overlay">
            <div className="setup-modal">
                <button className="close-setup" onClick={() => onSetupComplete({ action: "cancel" })}>×</button>
                <div className="logo-badge"><Pencil size={32} /></div>

                {mode === 'magic' ? (
                    <>
                        <h2>What are we working on?</h2>
                        <p>Tell me your grade level or topic (e.g., "7th grade ratios", "Algebra 1 systems").</p>

                        <div className="magic-input-wrapper">
                            <input
                                type="text"
                                className="magic-input"
                                placeholder="Type here or click mic..."
                                value={magicInput}
                                onChange={(e) => setMagicInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleMagicSubmit()}
                            />
                            <span className="mic-icon"><Mic size={20} /></span>
                        </div>

                        <button className="magic-start-btn" onClick={handleMagicSubmit}>
                            Let's Go! <Rocket size={18} />
                        </button>

                        <div className="upload-section">
                            <p className="upload-divider">or load a problem directly</p>
                            <div className="upload-buttons">
                                <button
                                    className="upload-btn"
                                    onClick={() => {
                                        setShowTextInput(!showTextInput);
                                    }}
                                >
                                    <span className="upload-icon"><FileText size={24} /></span>
                                    <span className="upload-label">Text</span>
                                </button>
                                <label className="upload-btn">
                                    <span className="upload-icon"><Camera size={24} /></span>
                                    <span className="upload-label">Image</span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        hidden
                                        onChange={handleFileUpload}
                                    />
                                </label>
                                <label className="upload-btn">
                                    <span className="upload-icon"><FileDown size={24} /></span>
                                    <span className="upload-label">PDF</span>
                                    <input
                                        type="file"
                                        accept="application/pdf"
                                        hidden
                                        onChange={handleFileUpload}
                                    />
                                </label>
                            </div>

                            {showTextInput && (
                                <div className="text-upload-area">
                                    <textarea
                                        className="text-upload-input"
                                        placeholder="Paste your activity text or problem here..."
                                        value={activityText}
                                        onChange={(e) => setActivityText(e.target.value)}
                                        autoFocus
                                    />
                                    <button
                                        className="text-submit-btn"
                                        onClick={handleTextSubmit}
                                        disabled={!activityText.trim()}
                                    >
                                        Analyze This Problem →
                                    </button>
                                </div>
                            )}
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
                                <span className="btn-icon"><Sparkles size={28} /></span>
                                <div className="btn-text">
                                    <strong>Solve My Own Problem</strong>
                                    <span>Type, Speak, or Scan an equation</span>
                                </div>
                            </button>

                            <button className="setup-option-btn secondary" onClick={() => onSetupComplete({ action: "library" })}>
                                <span className="btn-icon"><Library size={28} /></span>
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
