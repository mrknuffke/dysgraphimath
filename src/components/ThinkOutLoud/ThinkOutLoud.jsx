import React, { useState, useRef } from 'react';
import { Mic, Square, Copy, RefreshCw, Download, Check, ArrowLeft, Loader } from 'lucide-react';
import { useAudioRecorder } from '../../utils/useAudioRecorder';
import { organizeThinkOutLoud } from '../../services/geminiThinkOutLoud';
import { useToast } from '../../context/ToastContext';
import './ThinkOutLoud.css';

const PHASES = {
    IDLE: 'idle',
    PROBLEM: 'problem',    // prompt for problem context
    RECORDING: 'recording',
    PROCESSING: 'processing',
    DONE: 'done',
};

const ThinkOutLoud = ({ studentName, isOnline }) => {
    const [phase, setPhase] = useState(PHASES.IDLE);
    const [problemContext, setProblemContext] = useState('');
    const [_rawTranscript, setRawTranscript] = useState('');
    const [organizedText, setOrganizedText] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editedText, setEditedText] = useState('');
    const [copied, setCopied] = useState(false);

    const { startRecording, stopRecording } = useAudioRecorder();
    const toast = useToast();
    const problemInputRef = useRef(null);

    const handleStartFlow = () => {
        setPhase(PHASES.PROBLEM);
        setTimeout(() => problemInputRef.current?.focus(), 100);
    };

    const handleBeginRecording = async () => {
        setPhase(PHASES.RECORDING);
        await startRecording();
    };

    const handleStopRecording = async () => {
        setPhase(PHASES.PROCESSING);
        const blob = await stopRecording();

        if (!blob || blob.size === 0) {
            toast.error('No audio recorded. Please try again.');
            setPhase(organizedText ? PHASES.DONE : PHASES.IDLE);
            return;
        }

        try {
            const { transcribeAudio, isAIReady } = await import('../../services/intentParser');

            if (!isAIReady() || !isOnline) {
                toast.warning('AI unavailable — showing raw transcript only.');
                const unavailMsg = '(Audio captured but transcription unavailable)';
                setRawTranscript(prev => prev ? prev + '\n\n' + unavailMsg : unavailMsg);
                setOrganizedText(prev => prev ? prev + '\n\n' + unavailMsg : unavailMsg);
                setEditedText(prev => prev ? prev + '\n\n' + unavailMsg : unavailMsg);
                setPhase(PHASES.DONE);
                return;
            }

            const { text: raw } = await transcribeAudio(blob);

            if (!raw || raw.trim().length === 0) {
                toast.warning('No speech detected. Try again.');
                setPhase(organizedText ? PHASES.DONE : PHASES.IDLE);
                return;
            }

            setRawTranscript(prev => prev ? prev + '\n\n' + raw : raw);

            const organized = await organizeThinkOutLoud(raw, problemContext);
            setOrganizedText(prev => prev ? prev + '\n\n' + organized : organized);
            setEditedText(prev => prev ? prev + '\n\n' + organized : organized);
            setPhase(PHASES.DONE);
        } catch (err) {
            console.error('Think Out Loud error:', err);
            toast.error('Something went wrong. Please try again.');
            setPhase(organizedText ? PHASES.DONE : PHASES.IDLE);
        }
    };

    const handleCopy = async () => {
        const textToCopy = isEditing ? editedText : organizedText;
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        toast.success('Copied to clipboard!');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleExport = () => {
        const textToExport = isEditing ? editedText : organizedText;
        const header = studentName ? `${studentName} — Think Out Loud\n` : 'Think Out Loud\n';
        const problemLine = problemContext ? `Problem: ${problemContext}\n` : '';
        const date = new Date().toLocaleDateString();
        const content = `${header}${problemLine}Date: ${date}\n\n${textToExport}`;

        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `think-out-loud-${Date.now()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('Saved as text file!');
    };

    const handleStartOver = () => {
        setPhase(PHASES.IDLE);
        setProblemContext('');
        setRawTranscript('');
        setOrganizedText('');
        setEditedText('');
        setIsEditing(false);
        setCopied(false);
    };

    const handleSaveEdit = () => {
        setOrganizedText(editedText);
        setIsEditing(false);
    };

    return (
        <div className="tol-container">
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
                        onChange={(e) => setProblemContext(e.target.value)}
                        placeholder="e.g. 2x + 5 = 15 or word problem about distance..."
                        onKeyDown={(e) => e.key === 'Enter' && handleBeginRecording()}
                    />
                    <div className="tol-problem-actions">
                        <button className="secondary-btn" onClick={() => setPhase(PHASES.IDLE)}>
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
                    <h2>Here&apos;s what you said</h2>
                    {problemContext && (
                        <p className="tol-done-context">Problem: <em>{problemContext}</em></p>
                    )}

                    {isEditing ? (
                        <textarea
                            className="tol-edit-area"
                            value={editedText}
                            onChange={(e) => setEditedText(e.target.value)}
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
                                <button className="secondary-btn" onClick={() => setIsEditing(false)}>Cancel</button>
                                <button className="primary-btn" onClick={handleSaveEdit}>Save</button>
                            </>
                        ) : (
                            <>
                                <button className="primary-btn" onClick={handleBeginRecording}>
                                    <Mic size={16} /> Add More
                                </button>
                                <button className="secondary-btn" onClick={() => { setEditedText(organizedText); setIsEditing(true); }}>
                                    Edit
                                </button>
                                <button className="secondary-btn" onClick={handleCopy}>
                                    {copied ? <Check size={16} /> : <Copy size={16} />}
                                    {copied ? 'Copied!' : 'Copy'}
                                </button>
                                <button className="secondary-btn" onClick={handleExport}>
                                    <Download size={16} /> Save
                                </button>
                                <button className="secondary-btn" onClick={handleStartOver}>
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
