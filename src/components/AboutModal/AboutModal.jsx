import React, { useState } from 'react';
import { X, Heart, ExternalLink, Coffee, FileText, Calculator, Grid3X3, ArrowLeft } from 'lucide-react';
import './AboutModal.css';

const MODE_GUIDES = {
    cleanup: {
        title: "Clean Up My Work",
        icon: <FileText size={28} />,
        color: "#f59e0b",
        sections: [
            {
                heading: "What It Does",
                text: "Converts photos of your handwritten math work into clean, typed digital text. Great for when your writing is hard to read or you need to share work digitally."
            },
            {
                heading: "How To Use",
                steps: [
                    "Tap the upload zone or drag a photo/scan of your handwritten work",
                    "Wait a few seconds while AI reads your handwriting",
                    "Review the cleaned text side-by-side with your original",
                    "To fix a mistake: highlight the text you want changed, then type or speak a correction in the toolbar that appears",
                    "Or edit freely in the text box without selecting — the mic inserts spoken text at your cursor",
                    "Copy the text to your clipboard or export as a two-column PDF (image + cleaned text)"
                ]
            },
            {
                heading: "Tips",
                steps: [
                    "Works best with clear photos in good lighting",
                    "Supports photos (JPG, PNG, HEIC) and scanned PDFs up to 20 MB",
                    "Crossed-out work appears with strikethrough so you can see changes",
                    "Diagrams are described in [brackets]",
                    "Highlight any text to use the AI 'Fix selection' toolbar for targeted corrections"
                ]
            }
        ]
    },
    solver: {
        title: "Solve Step-by-Step",
        icon: <Calculator size={28} />,
        color: "var(--accent-primary)",
        sections: [
            {
                heading: "What It Does",
                text: "A digital math workspace where you solve problems one step at a time. You tell it what to do, and the AI handles the writing and arithmetic."
            },
            {
                heading: "Getting Started",
                steps: [
                    "Type or speak a problem (e.g. \"2x + 5 = 15\")",
                    "Upload a photo of problems (up to 20 MB) to load them in batch",
                    "Describe a topic (e.g. \"algebra word problems\") to generate practice problems"
                ]
            },
            {
                heading: "Solving",
                steps: [
                    "Type commands like \"subtract 5\" or \"divide by 2\" in the command bar",
                    "Use voice input — say \"take the square root of both sides\" or \"factor the equation\"",
                    "Open the Operations panel for clickable math operations",
                    "Use Undo (↺) to go back a step, Redo (↻) to restore it"
                ]
            },
            {
                heading: "Features",
                steps: [
                    "Multi-problem sessions: load many problems and navigate between them",
                    "AI Math Tutor: tap 'Tutor' in the header to ask questions or get progressive hints",
                    "Visual Settings: adjust font, spacing, and background to your needs",
                    "Reference Shelf: look up formulas while you work",
                    "Session Reports: download a PDF of all your work when you finish"
                ]
            }
        ]
    },
    grid: {
        title: "Grid Paper",
        icon: <Grid3X3 size={28} />,
        color: "#10b981",
        sections: [
            {
                heading: "What It Does",
                text: "Generates printable grid or dot paper sized for A4 or A3. You can also upload a set of problems to create gridded worksheets with work space."
            },
            {
                heading: "Blank Grid Paper",
                steps: [
                    "Choose paper size (A4 or A3)",
                    "Pick grid style: boxes (lines) or dots",
                    "Select cell size: small (5mm), medium (8mm), or large (12mm)",
                    "Set how many pages you want",
                    "Click \"Generate Grid Paper\" to download the PDF"
                ]
            },
            {
                heading: "Worksheet Maker",
                steps: [
                    "Upload a photo or document with problems on it",
                    "AI extracts each problem automatically",
                    "Edit the problem list if needed (add, remove, reword)",
                    "Click \"Generate Worksheet\" to get one problem per page with grid space below for working"
                ]
            }
        ]
    }
};

const AboutModal = ({ onClose }) => {
    const [activeGuide, setActiveGuide] = useState(null);

    if (activeGuide) {
        const guide = MODE_GUIDES[activeGuide];
        return (
            <div className="about-modal-overlay">
                <div className="about-modal">
                    <button className="close-icon" onClick={onClose}>
                        <X size={24} />
                    </button>

                    <button className="guide-back-btn" onClick={() => setActiveGuide(null)}>
                        <ArrowLeft size={16} /> Back
                    </button>

                    <div className="about-header">
                        <div className="logo-icon-large" style={{ color: guide.color }}>
                            {guide.icon}
                        </div>
                        <h2>{guide.title}</h2>
                    </div>

                    <div className="about-content">
                        {guide.sections.map((section, i) => (
                            <section key={i}>
                                <h3>{section.heading}</h3>
                                {section.text && <p>{section.text}</p>}
                                {section.steps && (
                                    <ol className="guide-steps">
                                        {section.steps.map((step, j) => (
                                            <li key={j}>{step}</li>
                                        ))}
                                    </ol>
                                )}
                            </section>
                        ))}
                    </div>

                    <button className="primary-btn full-width" onClick={() => setActiveGuide(null)}>
                        Back to About
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="about-modal-overlay">
            <div className="about-modal">
                <button className="close-icon" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="about-header">
                    <div className="logo-icon-large">
                        <img src="/favicon.png" alt="DysgraphiMath" style={{ width: 48, height: 48, borderRadius: 12 }} />
                    </div>
                    <h2>About DysgraphiMath</h2>
                    <p className="beta-badge">Perpetual Beta</p>
                </div>

                <div className="about-content">
                    <section>
                        <h3>Why DysgraphiMath?</h3>
                        <p>
                            DysgraphiMath separates <strong>mathematical thinking</strong> from <strong>motor demand</strong>.
                            For students with dysgraphia, the physical act of writing can be the biggest barrier to showing what they know.
                        </p>
                    </section>

                    <section>
                        <h3>Three Modes</h3>
                        <p style={{ marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-tertiary)' }}>
                            Tap a mode for its full user guide.
                        </p>
                        <div className="mode-guide-links">
                            {Object.entries(MODE_GUIDES).map(([key, guide]) => (
                                <button
                                    key={key}
                                    className="mode-guide-link"
                                    onClick={() => setActiveGuide(key)}
                                    style={{ '--mode-color': guide.color }}
                                >
                                    <span className="mode-guide-icon" style={{ color: guide.color }}>
                                        {guide.icon}
                                    </span>
                                    <span className="mode-guide-label">{guide.title}</span>
                                </button>
                            ))}
                        </div>
                    </section>

                    <section>
                        <h3>Privacy & Data</h3>
                        <p className="privacy-note">
                            <strong>Your work stays yours.</strong> All processing happens in your browser session. We do not store your math problems or personal data on any server.
                        </p>
                    </section>

                    <section>
                        <h3>Beta Notice</h3>
                        <p>
                            DysgraphiMath is in <strong>perpetual beta</strong>. Features may change and bugs are expected.
                            If you find an issue or have an idea, please reach out.
                        </p>
                        <div className="about-links">
                            <a href="https://davidknuffke.com/contact" target="_blank" rel="noopener noreferrer" className="about-link-btn">
                                Bug Reports & Feedback <ExternalLink size={12} />
                            </a>
                            <a href="https://ko-fi.com/davidknuffke" target="_blank" rel="noopener noreferrer" className="about-link-btn kofi">
                                <Coffee size={14} /> Support on Ko-fi
                            </a>
                        </div>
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
