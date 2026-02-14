import React from 'react';
import { Pencil, Mic, Rocket, FileText, Camera, FileDown, Sparkles, Library } from 'lucide-react';
import './SessionSetupModal.css';
import { useAudioRecorder } from '../../utils/useAudioRecorder';

const SessionSetupModal = ({ onSetupComplete }) => {
    // State
    const [magicInput, setMagicInput] = React.useState("");
    const [isTranscribing, setIsTranscribing] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState("");

    // File input refs
    const imageInputRef = React.useRef(null);
    const pdfInputRef = React.useRef(null);

    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    const suggestions = [
        { label: "Solve a Linear Equation", action: "custom", value: "2x + 5 = 15", icon: "🔢" },
        { label: "Graphing Practice", action: "custom", value: "y = 2x - 4", icon: "📈" },
        { label: "Draw a Problem", action: "draw", value: null, icon: "✏️" },
        { label: "Try a Word Problem", action: "magic", value: "Algebra word problem involving age", icon: "🧠" },
    ];

    const handleMagicSubmit = async () => {
        if (!magicInput.trim()) return;
        onSetupComplete({ action: "magic", query: magicInput });
    };

    const handleMicClick = async () => {
        setStatusMessage("");
        if (isRecording) {
            const blob = await stopRecording();
            if (blob && blob.size > 0) {
                setIsTranscribing(true);
                try {
                    const { transcribeAudio, isAIReady } = await import('../../services/intentParser');

                    if (!isAIReady()) {
                        setStatusMessage("transcription not available without key");
                        setIsTranscribing(false);
                        return;
                    }

                    const result = await transcribeAudio(blob);
                    if (result.error) {
                        setStatusMessage("AI Error: " + result.error);
                    } else if (result.text) {
                        setMagicInput(result.text);
                        setStatusMessage("");
                    } else {
                        setStatusMessage("Could not understand audio. Try speaking clearly.");
                    }
                } catch (error) {
                    console.error(error);
                    setStatusMessage("Error: " + error.message);
                } finally {
                    setIsTranscribing(false);
                }
            } else {
                setStatusMessage("Error: No audio recorded.");
            }
        } else {
            await startRecording();
        }
    };

    const handleFileUploadSelector = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            onSetupComplete({
                action: "analyze-file",
                fileData: reader.result,
                mimeType: file.type
            });
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="setup-overlay">
            <div className="setup-modal">
                <button className="close-setup" onClick={() => onSetupComplete({ action: "cancel" })}>×</button>
                <div className="logo-badge"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 56, height: 56, borderRadius: 12 }} /></div>

                <h2>Ready to Work?</h2>
                <p>Type a problem, topic, or upload a worksheet to get started.</p>

                <div className={`magic-input-wrapper ${isRecording ? 'recording' : ''}`}>
                    <input
                        type="text"
                        className="magic-input"
                        placeholder={isRecording ? "Listening..." : isTranscribing ? "Transcribing..." : "Type a problem or topic..."}
                        value={magicInput}
                        onChange={(e) => setMagicInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleMagicSubmit()}
                        disabled={isRecording || isTranscribing}
                    />
                    <button
                        className={`mic-icon-btn ${isRecording ? 'recording' : ''}`}
                        onClick={handleMicClick}
                        title={isRecording ? "Stop Recording" : "Speak"}
                    >
                        <Mic size={20} />
                    </button>
                    <button className="magic-start-arrow" onClick={handleMagicSubmit} disabled={!magicInput.trim()}>
                        <Rocket size={20} />
                    </button>
                </div>
                {statusMessage && <div className="status-message">{statusMessage}</div>}

                <div className="action-grid">
                    <button className="action-card primary" onClick={() => onSetupComplete({ action: "draw" })}>
                        <Pencil size={24} />
                        <span>Draw It</span>
                    </button>
                    <button className="action-card" onClick={() => imageInputRef.current?.click()}>
                        <Camera size={24} />
                        <span>Scan Image</span>
                        <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleFileUploadSelector}
                        />
                    </button>
                    <button className="action-card" onClick={() => pdfInputRef.current?.click()}>
                        <FileDown size={24} />
                        <span>Upload PDF</span>
                        <input
                            ref={pdfInputRef}
                            type="file"
                            accept="application/pdf"
                            hidden
                            onChange={handleFileUploadSelector}
                        />
                    </button>
                    <button className="action-card secondary" onClick={() => onSetupComplete({ action: "library" })}>
                        <Library size={24} />
                        <span>Browse Topics</span>
                    </button>
                </div>

                <div className="suggestions-section">
                    <p className="upload-divider">Or try an example:</p>
                    <div className="suggestion-chips">
                        {suggestions.map((s, i) => (
                            <button
                                key={i}
                                className="suggestion-chip"
                                onClick={() => {
                                    if (s.action === 'magic') {
                                        setMagicInput(s.value);
                                        // Optional: auto-submit or just fill
                                    } else {
                                        onSetupComplete({
                                            action: s.action,
                                            initialValue: s.value,
                                            skipModal: true
                                        });
                                    }
                                }}
                            >
                                <span className="suggestion-icon">{s.icon}</span>
                                {s.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SessionSetupModal;
