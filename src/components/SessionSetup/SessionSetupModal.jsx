import React from 'react';
import { Pencil, Mic, Rocket, FileText, Camera, FileDown, Sparkles, Library } from 'lucide-react';
import './SessionSetupModal.css';
import { useAudioRecorder } from '../../utils/useAudioRecorder';

const SessionSetupModal = ({ onSetupComplete }) => {
    const [mode, setMode] = React.useState('magic'); // 'magic' or 'manual'
    const [magicInput, setMagicInput] = React.useState("");
    const [activeUpload, setActiveUpload] = React.useState(null); // 'text', 'image', 'pdf'
    const [activityText, setActivityText] = React.useState("");
    const [isTranscribing, setIsTranscribing] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState("");

    // File input refs for click-to-upload within drop zones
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

        // If it looks like a direct command or topic, we can try to generate a problem
        // For now, pass to App.jsx to handle routing, BUT if we want to generate here:
        // We can check if it's a "create/generate" intent.

        onSetupComplete({ action: "magic", query: magicInput });
    };

    const handleMicClick = async () => {
        setStatusMessage(""); // Clear previous status
        if (isRecording) {
            const blob = await stopRecording();
            console.log("Audio Blob:", blob);
            if (blob && blob.size > 0) {
                setIsTranscribing(true);
                try {
                    const { transcribeAudio, isAIReady } = await import('../../services/intentParser');

                    if (!isAIReady()) {
                        // Fallback: If no intent parser key, try the Gemini Service key or just proceed
                        // But here we are just transcribing.
                        setStatusMessage("transcription not available without key");
                        setIsTranscribing(false);
                        return;
                    }

                    const result = await transcribeAudio(blob);
                    if (result.error) {
                        setStatusMessage("AI Error: " + result.error);
                    } else if (result.text) {
                        setMagicInput(result.text);
                        setStatusMessage(""); // Clear error if success
                    } else {
                        setStatusMessage(`Could not understand audio (${Math.round(blob.size / 1024)}KB, ${blob.type}). Try speaking clearly.`);
                    }
                } catch (error) {
                    console.error(error);
                    setStatusMessage("Error: " + error.message);
                } finally {
                    setIsTranscribing(false);
                }
            } else {
                setStatusMessage("Error: No audio recorded (empty file).");
            }
        } else {
            await startRecording();
            setStatusMessage("");
        }
    };

    const [isDragging, setIsDragging] = React.useState(false);

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            processFile(files[0]);
        }
    };

    const processFile = (file) => {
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

    const handleFileUploadSelector = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        processFile(file);
    };

    const handleTextSubmit = () => {
        if (!activityText.trim()) return;
        onSetupComplete({
            action: "analyze-file",
            fileData: activityText,
            mimeType: "text/plain"
        });
    };

    const toggleUpload = (type) => {
        if (activeUpload === type) {
            setActiveUpload(null);
        } else {
            setActiveUpload(type);
        }
    };

    return (
        <div className="setup-overlay">
            <div className="setup-modal">
                <button className="close-setup" onClick={() => onSetupComplete({ action: "cancel" })}>×</button>
                <div className="logo-badge"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 56, height: 56, borderRadius: 12 }} /></div>

                {mode === 'magic' ? (
                    <>
                        <h2>What are we working on?</h2>
                        <p>Tell me your grade level or topic (e.g., "7th grade ratios", "Algebra 1 systems").</p>

                        <div className={`magic-input-wrapper ${isRecording ? 'recording' : ''}`}>
                            <input
                                type="text"
                                className="magic-input"
                                placeholder={isRecording ? "Listening..." : isTranscribing ? "Transcribing..." : "Type here or click mic..."}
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
                        </div>
                        {statusMessage && <div className="status-message">{statusMessage}</div>}

                        <button className="magic-start-btn" onClick={handleMagicSubmit}>
                            Let's Go! <Rocket size={18} />
                        </button>

                        <div
                            className={`upload-section ${isDragging ? 'drag-active' : ''}`}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            <p className="upload-divider">or load a problem directly</p>

                            {isDragging && (
                                <div className="drag-overlay">
                                    <div className="drag-content">
                                        <FileDown size={48} />
                                        <p>Drop image or PDF here</p>
                                    </div>
                                </div>
                            )}

                            <div className="upload-buttons">
                                <button
                                    className="upload-btn"
                                    onClick={() => {
                                        console.log("Draw button clicked"); // Debug
                                        onSetupComplete({ action: "draw" });
                                    }}
                                >
                                    <span className="upload-icon"><Pencil size={24} /></span>
                                    <span className="upload-label">Draw</span>
                                </button>
                                <button
                                    className={`upload-btn ${activeUpload === 'text' ? 'active' : ''}`}
                                    onClick={() => toggleUpload('text')}
                                >
                                    <span className="upload-icon"><FileText size={24} /></span>
                                    <span className="upload-label">Text</span>
                                </button>
                                <button
                                    className={`upload-btn ${activeUpload === 'image' ? 'active' : ''}`}
                                    onClick={() => toggleUpload('image')}
                                >
                                    <span className="upload-icon"><Camera size={24} /></span>
                                    <span className="upload-label">Image</span>
                                </button>
                                <button
                                    className={`upload-btn ${activeUpload === 'pdf' ? 'active' : ''}`}
                                    onClick={() => toggleUpload('pdf')}
                                >
                                    <span className="upload-icon"><FileDown size={24} /></span>
                                    <span className="upload-label">PDF</span>
                                </button>
                            </div>

                            {activeUpload === 'text' && (
                                <div className="text-upload-area fade-in">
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

                            {activeUpload === 'image' && (
                                <div className="drop-zone fade-in" onClick={() => imageInputRef.current?.click()}>
                                    <Camera size={32} />
                                    <p>Drop image here or <span>click to browse</span></p>
                                    <input
                                        ref={imageInputRef}
                                        type="file"
                                        accept="image/*"
                                        hidden
                                        onChange={handleFileUploadSelector}
                                    />
                                </div>
                            )}

                            {activeUpload === 'pdf' && (
                                <div className="drop-zone fade-in" onClick={() => pdfInputRef.current?.click()}>
                                    <FileDown size={32} />
                                    <p>Drop PDF here or <span>click to browse</span></p>
                                    <input
                                        ref={pdfInputRef}
                                        type="file"
                                        accept="application/pdf"
                                        hidden
                                        onChange={handleFileUploadSelector}
                                    />
                                </div>
                            )}
                        </div>

                        <button className="manual-link" onClick={() => setMode('manual')}>
                            I'll choose manually
                        </button>

                        <div className="suggestions-section">
                            <p className="upload-divider">Need ideas?</p>
                            <div className="suggestion-chips">
                                {suggestions.map((s, i) => (
                                    <button
                                        key={i}
                                        className="suggestion-chip"
                                        onClick={() => {
                                            if (s.action === 'magic') {
                                                setMagicInput(s.value);
                                                handleMagicSubmit();
                                            } else {
                                                onSetupComplete({
                                                    action: s.action,
                                                    initialValue: s.value,
                                                    skipModal: true // Auto-load if it's a direct equation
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
                    </>
                ) : (
                    <>
                        <h2>Welcome to DysgraphiMath</h2>
                        <p>How would you like to start today?</p>

                        <div className="setup-actions">
                            <button className="setup-option-btn primary" onClick={() => onSetupComplete({ action: "custom" })}>
                                <span className="btn-icon"><Sparkles size={28} /></span>
                                <div className="btn-text">
                                    <strong>Type Your Own</strong>
                                    <span>Type, Speak, or Scan an equation</span>
                                </div>
                            </button>

                            <button className="setup-option-btn primary-alt" onClick={() => onSetupComplete({ action: "draw" })}>
                                <span className="btn-icon"><Pencil size={28} /></span>
                                <div className="btn-text">
                                    <strong>Draw It</strong>
                                    <span>Sketch equations or problems</span>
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
