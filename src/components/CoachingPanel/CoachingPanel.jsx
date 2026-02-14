import React, { useState } from 'react';
import { MessageCircle, X, RefreshCw, HelpCircle } from 'lucide-react';
import { coachStudent } from '../../services/geminiService';
import './CoachingPanel.css';

const CoachingPanel = ({ problem, steps, currentEquation, onClose }) => {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const requestCoaching = async () => {
        setIsLoading(true);
        try {
            const guidance = await coachStudent(problem, steps, currentEquation);
            setMessages(prev => [...prev, {
                text: guidance,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        } catch (err) {
            setMessages(prev => [...prev, {
                text: "Hmm, I couldn't connect right now. Try checking your work step by step — what operation might help simplify things?",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }]);
        }
        setIsLoading(false);
    };

    // Auto-request coaching on first open if no messages
    React.useEffect(() => {
        if (messages.length === 0) {
            requestCoaching();
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="coaching-panel">
            <div className="coaching-header">
                <div className="coaching-title">
                    <HelpCircle size={18} />
                    <span>Math Coach</span>
                </div>
                <button className="coaching-close" onClick={onClose}>
                    <X size={18} />
                </button>
            </div>

            <div className="coaching-messages">
                {messages.map((msg, i) => (
                    <div key={i} className="coaching-message">
                        <div className="coach-avatar">🧑‍🏫</div>
                        <div className="coach-bubble">
                            <p>{msg.text}</p>
                            <span className="coach-time">{msg.timestamp}</span>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="coaching-message">
                        <div className="coach-avatar">🧑‍🏫</div>
                        <div className="coach-bubble loading">
                            <RefreshCw size={16} className="spin" />
                            <span>Thinking...</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="coaching-actions">
                <button
                    className="coach-ask-btn"
                    onClick={requestCoaching}
                    disabled={isLoading}
                >
                    <MessageCircle size={16} />
                    Still stuck? Ask again
                </button>
            </div>
        </div>
    );
};

export default CoachingPanel;
