import React, { useState } from 'react';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { parseSessionIntent } from '../../services/intentParser';
import './SessionSetupModal.css';

const SessionSetupModal = ({ onSetupComplete, onClose }) => {
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const { isRecording, stopRecording } = useAudioRecorder();

    const handleVoiceInput = async () => {
        if (isRecording) {
            setIsLoading(true);
            await stopRecording();
            // Since we don't have a transcription service for general text yet,
            // we will rely on the user to type or use system dictation if available.
            // For now, stopping recording just resets the UI state.

            // Let's use Browser SpeechRecognition for the "Input" part if available, else text.
            setIsLoading(false);
        } else {
            // Browser Speech API
            if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                const recognition = new SpeechRecognition();
                recognition.lang = 'en-US';
                recognition.start();

                recognition.onstart = () => { };
                recognition.onresult = (event) => {
                    const transcript = event.results[0][0].transcript;
                    setInput(transcript);
                    // Optionally auto-submit?
                };
                recognition.onerror = (e) => console.error(e);
            } else {
                alert("Speech recognition not supported in this browser. Please type.");
            }
        }
    };

    const handleSubmit = async () => {
        if (!input.trim()) return;
        setIsLoading(true);

        try {
            const intent = await parseSessionIntent(input);
            if (intent) {
                onSetupComplete(intent);
            } else {
                alert("I couldn't quite understand that. Try being more specific, e.g., 'Grade 8 exponents'.");
            }
        } catch (e) {
            console.error(e);
            alert("Error processing request.");
        }
        setIsLoading(false);
    };

    return (
        <div className="setup-overlay">
            <div className="setup-modal">
                <button className="close-btn-corner" onClick={onClose}>×</button>
                <h2>What are we working on?</h2>
                <p>Tell me your grade level or topic (e.g., "7th grade ratios", "Algebra 1 systems").</p>

                <div className="setup-input-container">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Type here or clickmic..."
                        rows={3}
                    />
                    <button
                        className={`mic-btn ${isRecording ? 'recording' : ''}`}
                        onClick={handleVoiceInput}
                        title="Use Microphone"
                    >
                        🎤
                    </button>
                </div>

                <div className="setup-actions">
                    <button className="start-btn" onClick={handleSubmit} disabled={isLoading || !input}>
                        {isLoading ? "Thinking..." : "Let's Go! 🚀"}
                    </button>
                    <button className="skip-btn" onClick={() => onSetupComplete({ action: "cancel" })}>
                        I'll choose manually
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SessionSetupModal;
