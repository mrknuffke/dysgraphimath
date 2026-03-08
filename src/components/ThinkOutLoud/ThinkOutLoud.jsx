import React, { useState, useRef } from 'react';
import { Mic, Square, Copy, RefreshCw, Download, Check, ArrowLeft, Loader, Plus, FileText } from 'lucide-react';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { organizeThinkOutLoud } from '../../services/geminiThinkOutLoud';
import { useToast } from '../../context/ToastContext';
import jsPDF from 'jspdf';
import './ThinkOutLoud.css';
import { logger } from '../../utils/logger';

const PHASES = {
    IDLE: 'idle',
    PROBLEM: 'problem',    // prompt for problem context
    RECORDING: 'recording',
    PROCESSING: 'processing',
    DONE: 'done',
};

const createEmptyProblem = () => ({
    id: Date.now().toString() + Math.random().toString(),
    phase: PHASES.IDLE,
    problemContext: '',
    rawTranscript: '',
    organizedText: '',
    editedText: '',
    isEditing: false
});

const ThinkOutLoud = ({ studentName, isOnline }) => {
    const [problems, setProblems] = useState([createEmptyProblem()]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [copied, setCopied] = useState(false);

    const { startRecording, stopRecording } = useAudioRecorder();
    const toast = useToast();
    const problemInputRef = useRef(null);

    const activeProblem = problems[activeIndex] || problems[0];

    const updateActive = (updates) => {
        setProblems(prev => {
            const next = [...prev];
            next[activeIndex] = { ...next[activeIndex], ...updates };
            return next;
        });
    };

    const phase = activeProblem.phase;
    const problemContext = activeProblem.problemContext;
    const rawTranscript = activeProblem.rawTranscript;
    const organizedText = activeProblem.organizedText;
    const editedText = activeProblem.editedText;
    const isEditing = activeProblem.isEditing;

    const handleStartFlow = () => {
        updateActive({ phase: PHASES.PROBLEM });
        setTimeout(() => problemInputRef.current?.focus(), 100);
    };

    const handleBeginRecording = async () => {
        updateActive({ phase: PHASES.RECORDING });
        await startRecording();
    };

    const handleStopRecording = async () => {
        updateActive({ phase: PHASES.PROCESSING });
        const blob = await stopRecording();

        if (!blob || blob.size === 0) {
            toast.error('No audio recorded. Please try again.');
            updateActive({ phase: organizedText ? PHASES.DONE : PHASES.IDLE });
            return;
        }

        try {
            const { transcribeAudio, isAIReady } = await import('../../services/intentParser');

            if (!isAIReady() || !isOnline) {
                toast.warning('AI unavailable — showing raw transcript only.');
                const unavailMsg = '(Audio captured but transcription unavailable)';
                updateActive({
                    rawTranscript: rawTranscript ? rawTranscript + '\n\n' + unavailMsg : unavailMsg,
                    organizedText: organizedText ? organizedText + '\n\n' + unavailMsg : unavailMsg,
                    editedText: editedText ? editedText + '\n\n' + unavailMsg : unavailMsg,
                    phase: PHASES.DONE
                });
                return;
            }

            const { text: raw } = await transcribeAudio(blob);

            if (!raw || raw.trim().length === 0) {
                toast.warning('No speech detected. Try again.');
                updateActive({ phase: organizedText ? PHASES.DONE : PHASES.IDLE });
                return;
            }

            const newRaw = rawTranscript ? rawTranscript + '\n\n' + raw : raw;
            updateActive({ rawTranscript: newRaw });

            const organized = await organizeThinkOutLoud(raw, problemContext);
            const newOrg = organizedText ? organizedText + '\n\n' + organized : organized;
            updateActive({
                organizedText: newOrg,
                editedText: newOrg,
                phase: PHASES.DONE
            });
        } catch (err) {
            logger.error('Think Out Loud error:', err);
            toast.error('Something went wrong. Please try again.');
            updateActive({ phase: organizedText ? PHASES.DONE : PHASES.IDLE });
        }
    };

    const handleCopy = async () => {
        const textToCopy = isEditing ? editedText : organizedText;
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        toast.success('Copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    const generateExportContent = () => {
        const header = studentName ? `${studentName} — Think Out Loud\n` : 'Think Out Loud\n';
        const date = new Date().toLocaleDateString();
        let content = `${header}Date: ${date}\n\n`;

        problems.forEach((p, index) => {
            if (!p.organizedText && !p.editedText) return;
            if (problems.length > 1) content += `--- Problem ${index + 1} ---\n`;
            if (p.problemContext) {
                content += `Problem: ${p.problemContext}\n`;
            }
            content += `\n${p.isEditing ? p.editedText : p.organizedText}\n\n`;
        });

        return content.trim();
    };

    const handleExportTxt = () => {
        const content = generateExportContent();
        if (!content) return toast.warning("Nothing to export yet.");

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `think-out-loud-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Saved as text file!');
    };

    const handleExportPdf = () => {
        const content = generateExportContent();
        if (!content) return toast.warning("Nothing to export yet.");

        const doc = new jsPDF();
        const pageHeight = doc.internal.pageSize.height;
        let y = 15;
        const margin = 15;
        const maxLineWidth = 180;

        doc.setFontSize(12);
        const lines = doc.splitTextToSize(content, maxLineWidth);

        lines.forEach(line => {
            if (y > pageHeight - margin) {
                doc.addPage();
                y = 15;
            }
            doc.text(line, margin, y);
            y += 6;
        });

        doc.save(`think-out-loud-${Date.now()}.pdf`);
        toast.success('Saved as PDF!');
    };

    const handleStartOver = () => {
        if (problems.length > 1 || organizedText || rawTranscript) {
            if (!confirm("Are you sure you want to start over? This will clear all problems in this session.")) {
                return;
            }
        }
        setProblems([createEmptyProblem()]);
        setActiveIndex(0);
        setCopied(false);
    };

    const handleAddNewProblem = () => {
        if (activeProblem.organizedText || activeProblem.rawTranscript) {
            const newProb = createEmptyProblem();
            newProb.phase = PHASES.PROBLEM;
            setProblems(prev => [...prev, newProb]);
            setActiveIndex(problems.length);
        } else {
            updateActive({ phase: PHASES.PROBLEM });
        }
    };

    return (
        <div className="tol-container">
            {problems.length > 1 && (
                <div className="tol-problem-tabs">
                    {problems.map((p, i) => (
                        <button
                            key={p.id}
                            className={`tol-tab-btn ${i === activeIndex ? 'active' : ''}`}
                            onClick={() => setActiveIndex(i)}
                        >
                            Problem {i + 1}
                        </button>
                    ))}
                    <button className="tol-tab-btn new-prob-btn" onClick={handleAddNewProblem} title="Add New Problem">
                        <Plus size={16} />
                    </button>
                </div>
            )}

            {/* IDLE */}
            {phase === PHASES.IDLE && (
                <div className="tol-idle">
                    <div className="tol-idle-icon">
                        <Mic size={48} />
                    </div>
                    <h2>Think Out Loud</h2>
                    <p className="tol-idle-desc">
                        Speak whatever is in your head — your reasoning, your guesses, what you
                        tried, what you&apos;re stuck on. We&apos;ll capture it and clean it up for you.
                    </p>
                    <button className="primary-btn tol-start-btn" onClick={handleStartFlow}>
                        <Mic size={18} /> Get Started
                    </button>
                </div>
            )}

            {/* ACCUMULATED TRANSCRIPT VISIBLE DURING RECORDING / PROBLEM PROMPT */}
            {organizedText && (phase === PHASES.PROBLEM || phase === PHASES.RECORDING) && (
                <div className="tol-accumulated-transcript">
                    <h3>Previous Work</h3>
                    <div className="tol-transcript-box small">
                        {organizedText.split('\n').map((line, i) => (
                            <p key={i}>{line}</p>
                        ))}
                    </div>
                </div>
            )}

            {/* PROBLEM CONTEXT */}
            {phase === PHASES.PROBLEM && (
                <div className="tol-problem-prompt">
                    <h2>What problem are you working on?</h2>
                    <p>Type or say the problem (optional — you can skip this).</p>
                    <input
                        ref={problemInputRef}
                        className="tol-problem-input"
                        type="text"
                        value={problemContext}
                        onChange={(e) => updateActive({ problemContext: e.target.value })}
                        placeholder="e.g. 2x + 5 = 15 or word problem about distance..."
                        onKeyDown={(e) => e.key === 'Enter' && handleBeginRecording()}
                    />
                    <div className="tol-problem-actions">
                        <button className="secondary-btn" onClick={() => updateActive({ phase: organizedText ? PHASES.DONE : PHASES.IDLE })}>
                            <ArrowLeft size={16} /> Back
                        </button>
                        <button className="secondary-btn" onClick={handleBeginRecording}>
                            Skip
                        </button>
                        <button className="primary-btn" onClick={handleBeginRecording}>
                            <Mic size={16} /> Start Recording
                        </button>
                    </div>
                </div>
            )}

            {/* RECORDING */}
            {phase === PHASES.RECORDING && (
                <div className="tol-recording">
                    <div className="tol-mic-pulse">
                        <Mic size={40} />
                    </div>
                    <h2>Listening…</h2>
                    <p>Speak freely. Say what&apos;s in your head.</p>
                    {problemContext && (
                        <p className="tol-recording-context">Problem: <em>{problemContext}</em></p>
                    )}
                    <button className="tol-stop-btn" onClick={handleStopRecording}>
                        <Square size={18} /> Stop &amp; Organize
                    </button>
                </div>
            )}

            {/* PROCESSING */}
            {phase === PHASES.PROCESSING && (
                <div className="tol-processing">
                    <Loader size={40} className="tol-spinner" />
                    <h2>Organizing your thoughts…</h2>
                    <p>Just a moment — cleaning up what you said.</p>
                </div>
            )}

            {/* DONE */}
            {phase === PHASES.DONE && (
                <div className="tol-done">
                    {problemContext && (
                        <p className="tol-done-context">Problem: <em>{problemContext}</em></p>
                    )}

                    {isEditing ? (
                        <textarea
                            className="tol-edit-area"
                            value={editedText}
                            onChange={(e) => updateActive({ editedText: e.target.value })}
                            rows={10}
                            autoFocus
                        />
                    ) : (
                        <div className="tol-transcript-box">
                            {organizedText.split('\n').map((line, i) => (
                                <p key={i}>{line}</p>
                            ))}
                        </div>
                    )}

                    <div className="tol-done-actions">
                        {isEditing ? (
                            <>
                                <button className="secondary-btn" onClick={() => updateActive({ isEditing: false })}>Cancel</button>
                                <button className="primary-btn" onClick={() => updateActive({ organizedText: editedText, isEditing: false })}>Save</button>
                            </>
                        ) : (
                            <>
                                <button className="primary-btn" onClick={handleBeginRecording}>
                                    <Mic size={16} /> Add More
                                </button>
                                <button className="primary-btn" onClick={handleAddNewProblem}>
                                    <Plus size={16} /> Next Problem
                                </button>
                                <button className="secondary-btn" onClick={() => updateActive({ editedText: organizedText, isEditing: true })}>
                                    Edit
                                </button>
                                <button className="secondary-btn" onClick={handleCopy}>
                                    {copied ? <Check size={16} /> : <Copy size={16} />}
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                                <button className="secondary-btn" onClick={handleExportTxt} title="Save as TXT">
                                    <Download size={16} /> TXT
                                </button>
                                <button className="secondary-btn" onClick={handleExportPdf} title="Save as PDF">
                                    <FileText size={16} /> PDF
                                </button>
                                <button className="secondary-btn start-over-btn" onClick={handleStartOver} style={{ borderColor: '#ef4444', color: '#ef4444' }}>
                                    <RefreshCw size={16} /> Start Over
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThinkOutLoud;
