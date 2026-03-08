import { useState, useRef } from 'react';
import { logger } from './logger';

export function useAudioRecorder() {
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            // Detect supported mime type
            const mimeType = [
                'audio/webm',
                'audio/mp4',
                'audio/ogg',
                'audio/wav',
            ].find(type => MediaRecorder.isTypeSupported(type));

            const options = mimeType ? { mimeType } : {};
            mediaRecorderRef.current = new MediaRecorder(stream, options);
            chunksRef.current = [];

            mediaRecorderRef.current.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    chunksRef.current.push(event.data);
                }
            };

            mediaRecorderRef.current.start();
            setIsRecording(true);
            return true;
        } catch (err) {
            logger.error("Error accessing microphone:", err);
            alert("Could not access microphone. Please ensure permission is granted.");
            return false;
        }
    };

    const stopRecording = () => {
        return new Promise((resolve) => {
            if (!mediaRecorderRef.current) {
                resolve(null);
                return;
            }

            mediaRecorderRef.current.onstop = () => {
                const mimeType = mediaRecorderRef.current.mimeType || 'audio/webm';
                const audioBlob = new Blob(chunksRef.current, { type: mimeType });

                // Stop all tracks to release microphone
                mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
                setIsRecording(false);
                resolve(audioBlob);
            };

            mediaRecorderRef.current.stop();
        });
    };

    return {
        isRecording,
        startRecording,
        stopRecording
    };
}
