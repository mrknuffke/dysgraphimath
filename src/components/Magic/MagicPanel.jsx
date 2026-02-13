import React, { useState, useRef } from 'react';
import styles from './MagicPanel.module.css';
import { parseImageToGrid, parseVoiceToGrid } from '../../services/gemini';

const MagicPanel = ({ onGridUpdate, onProblemUpload }) => {
    const [status, setStatus] = useState('idle'); // idle, uploading, processing, error, success, recording
    const [message, setMessage] = useState('');
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    const handleVoiceStart = async () => {
        setStatus('recording');
        setMessage('Listening... (Click to Stop)');
        audioChunksRef.current = [];

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            // Detect supported mime type
            const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
            mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
                await processAudio(audioBlob, mimeType);

                // Stop all tracks to release mic
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorderRef.current.start();
        } catch (err) {
            console.error("Mic Error:", err);
            setStatus('error');
            setMessage('Microphone access denied or error.');
        }
    };

    const handleVoiceStop = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setStatus('processing');
            setMessage('Thinking...');
        }
    };

    const processAudio = async (audioBlob, mimeType) => {
        const reader = new FileReader();

        reader.onloadend = async () => {
            try {
                const base64Audio = reader.result.split(',')[1];
                // Pass mimeType to service
                const gridData = await parseVoiceToGrid(base64Audio, mimeType);

                if (gridData.problems && gridData.problems.length > 0) {
                    onGridUpdate(gridData.problems[0].cells);
                    setStatus('success');
                    setMessage('Voice command understood!');
                } else {
                    throw new Error("Could not understand math.");
                }
            } catch (error) {
                console.error("Processing Error:", error);
                setStatus('error');
                setMessage(error.message || "Error processing voice.");
            } finally {
                clearStatusAfterDelay();
            }
        };

        reader.onerror = () => {
            console.error("FileReader Error");
            setStatus('error');
            setMessage("Failed to read audio file.");
            clearStatusAfterDelay();
        };

        reader.readAsDataURL(audioBlob);
    };

    const clearStatusAfterDelay = () => {
        setTimeout(() => {
            setStatus(prev => {
                // Only clear if we are in a 'finished' state, don't interrupt new recording
                if (prev === 'success' || prev === 'error') {
                    setMessage('');
                    return 'idle';
                }
                return prev;
            });
        }, 5000);
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // Show preview immediately
        if (onProblemUpload) {
            const previewUrl = URL.createObjectURL(file);
            onProblemUpload({ type: 'image', data: previewUrl });
        }

        setStatus('processing');
        setMessage('Asking Gemini to read the math...');

        try {
            // Check for API key in env
            if (!import.meta.env.VITE_GEMINI_API_KEY) {
                throw new Error("API Key Missing! Add VITE_GEMINI_API_KEY to .env");
            }

            const gridData = await parseImageToGrid(file);
            console.log("Gemini Output:", gridData);

            // Assuming gridData has { problems: [ { cells: {} } ] } structure
            // We'll take the first problem found for now
            if (gridData.problems && gridData.problems.length > 0) {
                onGridUpdate(gridData.problems[0].cells);
                setStatus('success');
                setMessage('Done! Math inserted.');
            } else {
                throw new Error("No math problems found.");
            }

        } catch (error) {
            console.error(error);
            setStatus('error');
            setMessage(error.message);
        } finally {
            setTimeout(() => {
                if (status !== 'error') {
                    setStatus('idle');
                    setMessage('');
                }
            }, 3000);
        }
    };

    return (
        <div className={styles.magicPanel}>
            <h3>✨ AI Assistant</h3>
            <div className={styles.uploadArea}>
                <button
                    className={`${styles.uploadBtn} ${status === 'recording' ? styles.recordingBtn : ''}`}
                    onClick={status === 'recording' ? handleVoiceStop : handleVoiceStart}
                >
                    {status === 'recording' ? '⏹ Stop Recording' : '🎤 Voice Command'}
                </button>
                <div style={{ height: '10px' }}></div>
                <label htmlFor="file-upload" className={styles.uploadBtn}>
                    📷 Upload Math Image
                </label>
                <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                />
            </div>
            {status !== 'idle' && (
                <div className={`${styles.status} ${styles[status]}`}>
                    {message}
                </div>
            )}
            <div className={styles.info}>
                <small>Accepts photos of handwritten or printed math.</small>
            </div>
        </div>
    );
};

export default MagicPanel;
