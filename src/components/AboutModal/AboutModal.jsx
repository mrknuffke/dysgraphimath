import React from 'react';
import { X, Heart, ExternalLink, GraduationCap } from 'lucide-react';
import './AboutModal.css';

const AboutModal = ({ onClose }) => {
    return (
        <div className="about-modal-overlay">
            <div className="about-modal">
                <button className="close-icon" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="about-header">
                    <div className="logo-icon-large">
                        <GraduationCap size={48} />
                    </div>
                    <h2>About DysgraphiMath</h2>
                </div>

                <div className="about-content">
                    <section>
                        <h3>Why this exists</h3>
                        <p>
                            DysgraphiMath was created to separate <strong>mathematical thinking</strong> from <strong>motor demand</strong>.
                            For students with dysgraphia or fine-motor challenges, the physical act of writing math can be the biggest barrier to learning it.
                        </p>
                    </section>

                    <section>
                        <h3>How it works</h3>
                        <ul className="feature-list">
                            <li><strong>Magic Start:</strong> Just say or type what you want to practice (e.g., "System of equations").</li>
                            <li><strong>Multi-Input:</strong> Type, Speak, Draw, or Upload a photo of your work.</li>
                            <li><strong>AI Powered:</strong> Gemini helps you with the math mechanics while you focus on the logic.</li>
                            <li><strong>Process over Product:</strong> We capture your thinking and reasoning, step-by-step.</li>
                        </ul>
                    </section>

                    <section className="credits">
                        <p>Created by <a href="https://davidknuffke.com" target="_blank" rel="noopener noreferrer" className="credit-link">David Knuffke <ExternalLink size={12} /></a></p>
                        <p className="sub-credit">Built with <Heart size={12} className="heart-icon" /> for accessible education.</p>
                    </section>
                </div>

                <button className="primary-btn full-width" onClick={onClose}>
                    Got it!
                </button>
            </div>
        </div>
    );
};

export default AboutModal;
