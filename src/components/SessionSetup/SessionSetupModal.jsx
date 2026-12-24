import React from 'react';
import { Pencil, Mic, Rocket, FileText, Camera, FileDown, Sparkles, Library, Calculator, TrendingUp, Brain, CaseSensitive, X } from 'lucide-react';
import './SessionSetupModal.css';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { prepareFile } from '../../utils/prepareFile';
import { messageFor } from '../../utils/userError';
import { transcribeSpeech } from '../../services/speech';
import WebcamCapture from '../WebcamCapture/WebcamCapture';
import { logger } from '../../utils/logger';

const SessionSetupModal = ({ onSetupComplete, isProcessing, isOnline = true }) => {
    // State
    const [magicInput, setMagicInput] = React.useState("");
    const [isTranscribing, setIsTranscribing] = React.useState(false);
    const [statusMessage, setStatusMessage] = React.useState("");
    const [isDragActive, setIsDragActive] = React.useState(false);
    const [showWebcam, setShowWebcam] = React.useState(false);


    // File input refs
    const fileInputRef = React.useRef(null);
    const cameraInputRef = React.useRef(null);
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    const handleMagicSubmit = async () => {
        if (!magicInput.trim()) return;
        onSetupComplete({ action: "magic", query: magicInput });
    };

    const handleMicClick = async () => {
        setStatusMessage("");
        if (isRecording) {
            const blob = await stopRecording();
            setIsTranscribing(true);
            try {
                setMagicInput(await transcribeSpeech(blob));
            } catch (error) {
                logger.error(error);
                setStatusMessage(messageFor(error, "I couldn't use that recording. Try again."));
            } finally {
                setIsTranscribing(false);
            }
        } else {
            await startRecording();
        }
    };

    const handleFile = async (file) => {
        if (!file) return;

        setStatusMessage('Opening your file...');
        try {
            onSetupComplete({ action: "analyze-file", fileData: await prepareFile(file) });
        } catch (err) {
            logger.error('Could not open file:', err);
            setStatusMessage(messageFor(err, "I couldn't open that file. Try another one."));
        }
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
                    style={{ margin: '1rem 0', padding: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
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
                    <button className="action-card primary-outline full-width" style={{ width: '100%', justifyContent: 'center' }} onClick={() => onSetupComplete({ action: "draw" })}>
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
