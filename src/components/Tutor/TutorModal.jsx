import React, { useState, useEffect, useRef } from 'react';
import { getHint, getTutorResponse } from '../../services/geminiTutor';
import { transcribeSpeech } from '../../services/speech';
import { messageFor } from '../../utils/userError';
import { Mic, Send, Lightbulb, X } from 'lucide-react';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import './TutorModal.css';
import { logger } from '../../utils/logger';

const TutorModal = ({ problem, steps, currentEquation, onClose }) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hi! I'm here to help. Stuck on a step?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isTranscribing, setIsTranscribing] = useState(false);
    const [moreHints, setMoreHints] = useState(false);

    const messagesEndRef = useRef(null);
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    async function answer(question, getReply) {
        const work = { problem, steps, currentEquation };
        const chat = messages.filter(m => !m.failed);
        setMessages(prev => [...prev, { role: 'user', content: question }]);
        setIsLoading(true);
        try {
            const content = await getReply(work, chat);
            setMessages(prev => [...prev, { role: 'assistant', content }]);
        } catch (error) {
            logger.error('Tutor error:', error);
            setMessages(prev => [...prev, { role: 'assistant', failed: true, content: messageFor(error, "I can't answer right now. Try again.") }]);
        }
        setIsLoading(false);
    }

    const sendMessage = () => {
        const question = input.trim();
        if (!question || isLoading) return;
        setInput('');
        answer(question, (work, chat) => getTutorResponse(work, chat, question));
    };

    const askForHint = () => answer(moreHints ? 'Tell me more' : 'Give me a hint', async (work, chat) => {
        const { text, more } = await getHint(work, chat);
        setMoreHints(more);
        return text;
    });

    const handleMicClick = async () => {
        if (isRecording) {
            const blob = await stopRecording();
            setIsTranscribing(true);
            try {
                setInput(await transcribeSpeech(blob));
            } catch (err) {
                logger.error(err);
                setMessages(prev => [...prev, { role: "assistant", content: messageFor(err, "I couldn't use that recording. Try again.") }]);
            } finally {
                setIsTranscribing(false);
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
                    <button className="close-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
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

                <div className="hint-shortcuts">
                    <button
                        className="hint-btn"
                        onClick={askForHint}
                        disabled={isLoading}
                    >
                        <Lightbulb size={16} />
                        {moreHints ? 'More help' : 'Get Hint'}
                    </button>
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
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder={isRecording ? "Listening..." : isTranscribing ? "Transcribing..." : "Ask a question..."}
                        disabled={isRecording || isTranscribing}
                        autoFocus
                    />
                    <button onClick={sendMessage} aria-label="Send" disabled={isLoading || !input.trim()}>
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TutorModal;
