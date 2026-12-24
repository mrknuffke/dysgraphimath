import React from 'react';
import { Pencil, Mic, Rocket, FileText, Camera, FileDown, Sparkles, Library, Calculator, TrendingUp, Brain, CaseSensitive, X } from 'lucide-react';
import './SessionSetupModal.css';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { isHeicFile, convertHeicToJpeg } from '../../utils/heicConverter';
import WebcamCapture from '../WebcamCapture/WebcamCapture';
import { logger } from '../../utils/logger';

const SessionSetupModal = ({ onSetupComplete, isProcessing, isOnline = true }) => {
    // State
    const [magicInput, setMagicInput] = React.useState("");
    const [nameInput, setNameInput] = React.useState(() => localStorage.getItem("studentName") || "");
    const [isTranscribing, setIsTranscribing] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState("");
    const [isDragActive, setIsDragActive] = React.useState(false);
    const [showWebcam, setShowWebcam] = React.useState(false);

    React.useEffect(() => {
        if (nameInput) {
            localStorage.setItem("studentName", nameInput);
        }
    }, [nameInput]);

    // File input refs
    const fileInputRef = React.useRef(null);
    const cameraInputRef = React.useRef(null);
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    const handleMagicSubmit = async () => {
        if (!magicInput.trim()) return;
        onSetupComplete({ action: "magic", query: magicInput, studentName: nameInput });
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
                    logger.error(error);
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

    const handleFile = async (file) => {
        if (!file) return;

        const MAX_MB = 20;
        if (file.size > MAX_MB * 1024 * 1024) {
            setStatusMessage(`File too large (max ${MAX_MB}MB). Please compress or crop your image.`);
            return;
        }

        let processBlob = file;
        let mimeType = file.type || 'image/jpeg';

        if (isHeicFile(file)) {
            setStatusMessage('Converting HEIC image...');
            try {
                processBlob = await convertHeicToJpeg(file);
                mimeType = 'image/jpeg';
                setStatusMessage('');
            } catch (err) {
                logger.error('HEIC conversion failed:', err);
                setStatusMessage(err.message);
                return;
            }
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            onSetupComplete({
                action: "analyze-file",
                fileData: reader.result,
                mimeType,
                studentName: nameInput
            });
        };
        reader.readAsDataURL(processBlob);
    }

    const handleFileUploadSelector = (e) => {
        handleFile(e.target.files[0]);
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragActive(true);
        } else if (e.type === "dragleave") {
            setIsDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleWebcamCapture = (blob) => {
        setShowWebcam(false);
        const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
        handleFile(file);
    };

    const handleTakePhoto = () => {
        if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            setShowWebcam(true);
        } else {
            cameraInputRef.current?.click();
        }
    };

    return (
        <div className="setup-overlay">
            <div className="setup-modal">
                <button className="close-setup" onClick={() => onSetupComplete({ action: "cancel" })} title="Close"><X size={18} /></button>
                <div className="logo-badge"><img src="/favicon.png" alt="DysgraphiMath" style={{ width: 56, height: 56, borderRadius: 12 }} /></div>

                <h2>Ready to Work?</h2>
                <p>Type a topic, equation, or paste problems below to get started.</p>

                <div className="name-input-group" style={{ marginBottom: '1.5rem', width: '100%' }}>
                    <input
                        type="text"
                        className="magic-input"
                        style={{ fontSize: '1.1rem', padding: '0.8rem', width: '100%' }}
                        placeholder="Enter Student Name (Optional)"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                    />
                </div>

                <div className={`magic-input-wrapper ${isRecording ? 'recording' : ''}`}>
                    <textarea
                        className="magic-input"
                        rows={2}
                        style={{ resize: 'none', fontFamily: 'inherit' }}
                        autoCapitalize="off"
                        autoCorrect="off"
                        aria-label="Problems, one per line"
                        placeholder={isRecording ? "Listening..." : isTranscribing ? "Transcribing..." : "2x + 5 = 15, a topic, or several problems, one per line"}
                        value={magicInput}
                        onChange={(e) => setMagicInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key !== 'Enter' || e.shiftKey) return;
                            e.preventDefault();
                            handleMagicSubmit();
                        }}
                        disabled={isRecording || isTranscribing}
                    />
                    <button
                        className={`mic-icon-btn ${isRecording ? 'recording' : ''}`}
                        onClick={handleMicClick}
                        title={!isOnline ? "Voice requires internet" : isRecording ? "Stop Recording" : "Speak"}
                        disabled={!isOnline}
                    >
                        <Mic size={20} />
                    </button>
                    {/* Arrow button removed from here */}
                </div>

                <button
                    className="primary-btn full-width"
                    style={{ marginTop: '1rem', padding: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                    onClick={handleMagicSubmit}
                    disabled={!magicInput.trim() || isProcessing}
                >
                    {isProcessing ? <Sparkles size={20} className="spin" /> : <Rocket size={20} />}
                    <span>Start Working</span>
                </button>
                {isProcessing && <div className="processing-indicator">Setting up your problem...</div>}
                {statusMessage && <div className="status-message">{statusMessage}</div>}

                {/* Unified Drop/Scan Zone */}
                <div
                    className={`upload-drop-zone ${isDragActive ? 'active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <div className="drop-icon-group">
                        <Camera size={32} />
                        <FileDown size={32} />
                    </div>
                    <div className="drop-text">
                        <strong>Scan Worksheet or Upload PDF</strong>
                        <span>Drop file here or click to browse</span>
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,application/pdf"
                        hidden
                        onChange={handleFileUploadSelector}
                    />
                    <input
                        ref={cameraInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        hidden
                        onChange={handleFileUploadSelector}
                    />
                </div>
                <button className="setup-camera-btn" onClick={handleTakePhoto}>
                    <Camera size={18} />
                    Take Photo
                </button>

                <div className="action-grid" style={{ marginTop: '1rem' }}>
                    <button className="action-card primary-outline full-width" style={{ width: '100%', justifyContent: 'center' }} onClick={() => onSetupComplete({ action: "draw", studentName: nameInput })}>
                        <Pencil size={24} />
                        <span>Draw It</span>
                    </button>
                </div>
            </div>

            {showWebcam && (
                <WebcamCapture
                    onCapture={handleWebcamCapture}
                    onClose={() => setShowWebcam(false)}
                />
            )}
        </div>
    );
};

export default SessionSetupModal;
