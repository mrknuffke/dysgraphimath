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
                        <h3>Why Problem-Solve Here?</h3>
                        <p>
                            DysgraphiMath separates <strong>mathematical thinking</strong> from <strong>motor demand</strong>.
                            For students with dysgraphia, the physical act of writing can be the biggest barrier to showing what they know.
                        </p>
                    </section>

                    <section>
                        <h3>Three Modes of Support</h3>
                        <ul className="feature-list">
                            <li>
                                <strong>Cleanup Mode:</strong> Digitizes your handwritten work. Upload a photo, and AI converts messy handwriting into clean, legible, typed math that you can edit and share.
                            </li>
                            <li>
                                <strong>Solver Mode:</strong> A step-by-step assistant. Solve problems using Voice ("Subtract 5") or Drawing, while the AI handles the tidy formatting and calculation.
                            </li>
                            <li>
                                <strong>Grid Mode:</strong> Generates custom printable grid/dot paper or creates clean worksheets from photos of problem sets.
                            </li>
                        </ul>
                    </section>

                    <section>
                        <h3>Privacy & Data</h3>
                        <p className="privacy-note">
                            <strong>Your work stays yours.</strong> All processing happens in your browser session. We do not store your math problems or personal data on any server.
                        </p>
                    </section>

                    <section className="credits">
                        <p>Created by <a href="https://davidknuffke.com" target="_blank" rel="noopener noreferrer" className="credit-link">David Knuffke <ExternalLink size={12} /></a></p>
                        <p className="sub-credit">Built with <Heart size={12} fill="#e03131" color="#e03131" className="heart-icon" /> for accessible education.</p>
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
