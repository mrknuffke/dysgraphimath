import React, { useState, useEffect, useRef } from 'react';
import { getTutorResponse } from '../../services/geminiTutor';
import { Mic, Send } from 'lucide-react';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import './TutorModal.css';

const TutorModal = ({ problem, steps, currentEquation, onClose, initialQuery }) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hi! I'm here to help. Stuck on a step?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);

    const messagesEndRef = useRef(null);
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Handle initial "I'm stuck" query if provided
    useEffect(() => {
        if (initialQuery) {
            setInput(initialQuery);
            // Optionally auto-send? Let's just pre-fill for now or auto-send if it's "I'm stuck"
            if (initialQuery === "I'm stuck") {
                sendMessage("I'm stuck and need a hint.");
            }
        }
    }, [initialQuery]);

    async function sendMessage(textOverride) {
        const textToSend = textOverride || input;
        if (!textToSend.trim()) return;

        const userMessage = { role: "user", content: textToSend };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await getTutorResponse(
                problem,
                steps,
                currentEquation,
                textToSend
            );
            setMessages(prev => [...prev, { role: "assistant", content: response }]);
        } catch {
            setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting right now." }]);
        }

        setIsLoading(false);
    }

    const handleMicClick = async () => {
        if (isRecording) {
            const blob = await stopRecording();
            if (blob && blob.size > 0) {
                setIsTranscribing(true);
                try {
                    const { transcribeAudio, isAIReady } = await import('../../services/intentParser');

                    if (!isAIReady()) {
                        setMessages(prev => [...prev, { role: "assistant", content: "Voice recognition unavailable (missing API key)." }]);
                        return;
                    }

                    const result = await transcribeAudio(blob);
                    if (result.text) {
                        setInput(result.text);
                        // Optional: auto-send
                    }
                } catch (err) {
                    console.error(err);
                } finally {
                    setIsTranscribing(false);
                }
            }
        } else {
            await startRecording();
        }
    };

    return (
        <div className="tutor-overlay">
            <div className="tutor-modal">
                <div className="tutor-header">
                    <h3>Math Tutor</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <div className="messages-area">
                    {messages.map((msg, i) => (
                        <div key={i} className={`message ${msg.role}`}>
                            <div className="bubble">{msg.content}</div>
                        </div>
                    ))}
                    {isLoading && <div className="message assistant"><div className="bubble typing">...</div></div>}
                    <div ref={messagesEndRef} />
                </div>

                <div className="input-area">
                    <button
                        className={`mic-btn ${isRecording ? 'recording' : ''}`}
                        onClick={handleMicClick}
                        title={isRecording ? "Stop" : "Speak"}
                    >
                        <Mic size={20} />
                    </button>
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder={isRecording ? "Listening..." : isTranscribing ? "Transcribing..." : "Ask a question..."}
                        disabled={isRecording || isTranscribing}
                        autoFocus
                    />
                    <button onClick={() => sendMessage()} disabled={isLoading || (!input.trim() && !isRecording)}>
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TutorModal;
