import React, { useState, useRef, useEffect } from 'react';
import styles from './TutorPanel.module.css';
import { getTutorResponse } from '../../services/geminiTutor';

const TutorPanel = ({ gridContext }) => {
    const [messages, setMessages] = useState([
        { role: 'model', text: "Hi! I'm your math tutor. How can I help you today?" }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            // Filter history to match Gemini format (role: 'user'|'model', parts: [{text: ...}])
            const history = messages.map(msg => ({
                role: msg.role,
                parts: [{ text: msg.text }]
            }));

            const responseText = await getTutorResponse(history, gridContext, input);

            const tutorMsg = { role: 'model', text: responseText };
            setMessages(prev => [...prev, tutorMsg]);
        } catch (error) {
            console.error("Tutor Error:", error);
            setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble thinking right now. Check your API key?" }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <div className={styles.tutorPanel}>
            <div className={styles.header}>
                <span>🎓 Tutor Mode</span>
            </div>
            <div className={styles.messages}>
                {messages.map((msg, idx) => (
                    <div key={idx} className={`${styles.message} ${styles[msg.role === 'model' ? 'tutor' : 'user']}`}>
                        {msg.text}
                    </div>
                ))}
                {isTyping && <div className={styles.typing}>Tutor is thinking...</div>}
                <div ref={messagesEndRef} />
            </div>
            <div className={styles.inputArea}>
                <input
                    className={styles.input}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask for help..."
                    disabled={isTyping}
                />
                <button className={styles.sendBtn} onClick={handleSend} disabled={isTyping}>
                    Send
                </button>
            </div>
        </div>
    );
};

export default TutorPanel;
