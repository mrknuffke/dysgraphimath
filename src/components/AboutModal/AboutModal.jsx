import React, { useState } from 'react';
import { X, Heart, ExternalLink, Coffee, FileText, Calculator, Grid3X3, ArrowLeft, MessageCircle, HelpCircle } from 'lucide-react';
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
                    "Highlight any text to use the AI 'Fix selection' toolbar for targeted corrections",
                    "Tap 'Calc' in the header to use the built-in Desmos scientific or graphing calculators",
                    "Save multiple cleanup pages using the 'Save to Batch' feature to compile them into a single PDF"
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
                text: "A digital math notebook. Write your own next line, or name a step like \"subtract 5\" and let the app write it. Lines that don't follow from the one above get marked so you can check them."
            },
            {
                heading: "Getting Started",
                steps: [
                    "Type or speak a problem (e.g. \"2x + 5 = 15\")",
                    "Paste several problems, one per line, to load them all",
                    "Upload a photo of problems (up to 20 MB) to load them in batch",
                    "Describe a topic (e.g. \"algebra word problems\") to generate practice problems"
                ]
            },
            {
                heading: "Solving",
                steps: [
                    "Type your own next line, like \"2x = 10\". It goes on the page exactly as you wrote it",
                    "Or name a step, like \"subtract 5\" or \"divide by 2\"",
                    "A line marked \"Check this line\" doesn't match the one above it. Tap the line to fix it",
                    "Use voice input — say \"take the square root of both sides\" or \"factor the equation\"",
                    "Open the Operations panel for clickable math operations",
                    "Use Undo (↺) to go back a step, Redo (↻) to restore it"
                ]
            },
            {
                heading: "Features",
                steps: [
                    "Beautiful Math Notation: Formulas render with proper mathematical typesetting",
                    "Multi-problem sessions: load many problems and navigate between them",
                    "AI Math Tutor: tap 'Tutor' in the header to ask questions or get progressive hints — it will never give you the answer, but will guide you to it",
                    "Built-in Calculator: tap 'Calc' in the header to use Desmos scientific or graphing calculators alongside your work",
                    "Visual Settings: adjust font, spacing, and background to your needs",
                    "PDF Customization: customize font family and print colors inside Settings for a personalized printed session report",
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
                    "Upload additional photos or files to append more problems to your active worksheet",
                    "Click \"Generate Worksheet\" to get one problem per page with grid space below for working",
                    "Personalize paper fonts and print colors via Settings to customize worksheets and grids"
                ]
            }
        ]
    },
    thinkout: {
        title: "Think Out Loud",
        icon: <MessageCircle size={28} />,
        color: "#7c3aed",
        sections: [
            {
                heading: "What It Does",
                text: "A voice scratchpad for your brain. Speak your reasoning, your guesses, what you've tried, or what you're stuck on — and we'll capture and organize it for you."
            },
            {
                heading: "How To Use",
                steps: [
                    "Tap 'Get Started' and optionally type the problem you're working on",
                    "Tap 'Start Recording' and speak freely — whatever is in your head",
                    "Tap 'Stop & Organize' when you're done",
                    "Review the cleaned-up, organized version of what you said",
                    "Edit the text if you want to add or fix anything",
                    "Tap 'Next Problem' to start another problem while keeping your work in tabs",
                    "Copy to clipboard or save as a TXT or PDF file to share with your teacher"
                ]
            },
            {
                heading: "Tips",
                steps: [
                    "You don't have to say anything perfect — just talk through what you're thinking",
                    "Great for explaining your reasoning to a teacher even when you're stuck",
                    "Try narrating each step you take while solving — it can help you catch mistakes",
                    "The AI organizes your words but does NOT solve the problem for you",
                    "Need to calculate something? Tap 'Calc' in the header to open the Desmos calculator panel"
                ]
            }
        ]
    }
};

const DYSGRAPHIA_INFO = {
    title: "What Is Dysgraphia?",
    sections: [
        {
            heading: "The Short Version",
            text: "Dysgraphia is a learning difference that makes the physical act of writing difficult. It's not about intelligence — it's about the connection between the brain and the hand."
        },
        {
            heading: "How It Shows Up in Math",
            steps: [
                "Difficulty lining up numbers in columns (leading to arithmetic errors)",
                "Writing slowly, causing students to lose track of their thinking",
                "Trouble reading back their own handwriting",
                "Mixing up symbols like + and ×, or miswriting digits under pressure",
                "Spending so much energy on the writing that reasoning suffers"
            ]
        },
        {
            heading: "Common Misconceptions",
            steps: [
                "\"They're just being lazy\" — Writing is genuinely harder and more effortful for them",
                "\"It's a vision problem\" — Dysgraphia is a neurological difference, not a visual one",
                "\"They'll grow out of it\" — It's lifelong, but strategies and tools make a huge difference",
                "\"It means they're bad at math\" — Many students with dysgraphia are excellent mathematical thinkers"
            ]
        },
        {
            heading: "How DysgraphiMath Helps",
            steps: [
                "Clean Up My Work: removes the barrier of illegible handwriting from sharing or reviewing work",
                "Solve Step-by-Step: replaces pencil-and-paper arithmetic with voice and text input",
                "Grid Paper: provides optimized paper to help with column alignment",
                "Think Out Loud: lets students externalize their reasoning without writing a single word"
            ]
        },
        {
            heading: "Learn More",
            links: [
                { label: "International Dyslexia Association: Dysgraphia Fact Sheet", url: "https://dyslexiaida.org/understanding-dysgraphia/" },
                { label: "Wikipedia: Dysgraphia", url: "https://en.wikipedia.org/wiki/Dysgraphia" },
                { label: "NCLD: Specific Learning Disabilities", url: "https://ncld.org/understand-the-issues/specific-learning-disabilities/" }
            ]
        }
    ]
};

const AboutModal = ({ onClose, initialShowDysgraphia = false }) => {
    const [activeGuide, setActiveGuide] = useState(null);
    const [showDysgraphia, setShowDysgraphia] = useState(initialShowDysgraphia);

    // --- Dysgraphia Info View ---
    if (showDysgraphia) {
        return (
            <div className="about-modal-overlay">
                <div className="about-modal">
                    <button className="close-icon" onClick={onClose}>
                        <X size={24} />
                    </button>

                    <button className="guide-back-btn" onClick={() => setShowDysgraphia(false)}>
                        <ArrowLeft size={16} /> Back
                    </button>

                    <div className="about-header">
                        <div className="logo-icon-large" style={{ color: '#7c3aed' }}>
                            <HelpCircle size={28} />
                        </div>
                        <h2>{DYSGRAPHIA_INFO.title}</h2>
                    </div>

                    <div className="about-content">
                        {DYSGRAPHIA_INFO.sections.map((section, i) => (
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
                                {section.links && (
                                    <ul className="guide-steps" style={{ listStyle: 'none', paddingLeft: 0 }}>
                                        {section.links.map((link, j) => (
                                            <li key={j}>
                                                <a href={link.url} target="_blank" rel="noopener noreferrer" className="about-resource-link">
                                                    {link.label} <ExternalLink size={11} />
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        ))}
                    </div>

                    <button className="primary-btn full-width" onClick={() => setShowDysgraphia(false)}>
                        Back to About
                    </button>
                </div>
            </div>
        );
    }

    // --- Mode Guide View ---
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

    // --- Main About View ---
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
                        <button className="about-dysgraphia-link" onClick={() => setShowDysgraphia(true)}>
                            <HelpCircle size={14} /> What is dysgraphia?
                        </button>
                    </section>

                    <section>
                        <h3>Four Modes</h3>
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
                        <h3>Privacy &amp; Data</h3>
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
                                Bug Reports &amp; Feedback <ExternalLink size={12} />
                            </a>
                            <a href="https://ko-fi.com/davidknuffke" target="_blank" rel="noopener noreferrer" className="about-link-btn kofi">
                                <Coffee size={14} /> Support on Ko-fi
                            </a>
                        </div>
                    </section>

                    <section className="credits">
                        <p>Created by <a href="https://davidknuffke.com" target="_blank" rel="noopener noreferrer" className="credit-link">David Knuffke <ExternalLink size={12} /></a></p>
                        <p className="sub-credit">
                          Get the source code on <a href="https://github.com/mrknuffke/dysgraphimath" target="_blank" rel="noopener noreferrer" className="credit-link">GitHub</a>.
                        </p>
                        <p className="sub-credit">
                          Licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer" className="credit-link">CC BY-NC-SA 4.0</a>.
                        </p>
                        <p className="sub-credit" style={{ marginTop: 8 }}>
                          Built with <Heart size={12} fill="#e03131" color="#e03131" className="heart-icon" /> for accessible education.
                        </p>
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
