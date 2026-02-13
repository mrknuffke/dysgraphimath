import React, { useState, useRef } from 'react';
import styles from './MagicPanel.module.css';
import { parseImageToGrid, parseVoiceToGrid } from '../../services/gemini';

const MagicPanel = ({ onGridUpdate }) => {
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
            mediaRecorderRef.current = new MediaRecorder(stream);

            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/mp3' });
                await processAudio(audioBlob);
            };

            mediaRecorderRef.current.start();
        } catch (err) {
            console.error("Mic Error:", err);
            setStatus('error');
            setMessage('Microphone access denied.');
        }
    };

    const handleVoiceStop = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setStatus('processing');
            setMessage('Thinking...');
        }
    };

    const processAudio = async (audioBlob) => {
        try {
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
                const base64Audio = reader.result.split(',')[1];
                const gridData = await parseVoiceToGrid(base64Audio);

                if (gridData.problems && gridData.problems.length > 0) {
                    onGridUpdate(gridData.problems[0].cells);
                    setStatus('success');
                    setMessage('Voice command understood!');
                } else {
                    throw new Error("Could not understand math.");
                }

                resetStatus();
            };
        } catch (error) {
            console.error(error);
            setStatus('error');
            setMessage(error.message);
            resetStatus();
        }
    };

    const resetStatus = () => {
        setTimeout(() => {
            if (status !== 'recording') {
                setStatus('idle');
                setMessage('');
            }
        }, 3000);
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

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
