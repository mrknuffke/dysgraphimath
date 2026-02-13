import React, { useState, useEffect, useRef } from 'react';
import { getTutorResponse } from '../../services/geminiTutor';
import './TutorModal.css';

const TutorModal = ({ problem, steps, currentEquation, onClose }) => {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Hi! I'm here to help. Stuck on a step?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    async function sendMessage() {
        if (!input.trim()) return;

        const userMessage = { role: "user", content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await getTutorResponse(
                problem,
                steps,
                currentEquation,
                input
            );
            setMessages(prev => [...prev, { role: "assistant", content: response }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting right now." }]);
        }

        setIsLoading(false);
    }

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
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                        placeholder="Ask a question..."
                        autoFocus
                    />
                    <button onClick={sendMessage} disabled={isLoading || !input.trim()}>
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TutorModal;
