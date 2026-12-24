import { logger } from '../utils/logger';

/**
 * Simple wrapper for the Web Speech API's SpeechSynthesis functionality.
 */

let speechSynth = window.speechSynthesis;
// let currentUtterance = null; // Unused tracking for now

export const speakText = (text, onEnd) => {
    if (!speechSynth) {
        logger.warn("Speech Synthesis not supported");
        return;
    }

    // Cancel any current speaking
    cancelSpeech();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.0; // Normal speed
    utterance.pitch = 1.0;

    // Optional: Select a better voice if available
    const voices = speechSynth.getVoices();
    // Try to find a Google US English voice or similar high quality one
    const preferredVoice = voices.find(v => v.name.includes("Google US English")) ||
        voices.find(v => v.lang === 'en-US');

    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }

    utterance.onend = () => {
        // currentUtterance = null;
        if (onEnd) onEnd();
    };

    utterance.onerror = (e) => {
        logger.error("Speech error", e);
        // currentUtterance = null;
    };

    // currentUtterance = utterance;
    speechSynth.speak(utterance);
};

export const cancelSpeech = () => {
    if (speechSynth) {
        speechSynth.cancel();
        // currentUtterance = null;
    }
};

export const isSpeaking = () => {
    return speechSynth ? speechSynth.speaking : false;
};
