import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Image, PenTool, Loader2, Settings, RotateCcw, RotateCw, ArrowRight, CheckCircle, FileText, Calculator } from 'lucide-react';
import './CommandBar.css';

const CommandBar = ({
    onCommand,
    onVoiceToggle,
    isRecording,
    isProcessing,
    onDraw,
    onPhoto,
    onShowOperations,
    onUndo,
    canUndo,
    onRedo,
    canRedo,
    onNext,
    onPrev,
    onMarkSolved,
    hasNext,
    hasPrev,
    isLikelySolved,
    onFinish,
    isOnline = true
}) => {
    const [input, setInput] = useState("");
    const inputRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (input.trim() && !isProcessing) {
            onCommand(input);
            setInput("");
        }
    };

    return (
        <div className="command-bar-container">
            <span className="command-bar-label">Action Bar</span>
            <form onSubmit={handleSubmit} className="command-bar">

                {/* Top Row: Input and Mic */}
                <div className="command-row-top">
                    <div className="input-wrapper">
                        <input
                            ref={inputRef}
                            type="text"
                            autoCapitalize="off"
                            autoCorrect="off"
                            spellCheck={false}
                            aria-label="Next line or step"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={isRecording ? "Listening..." : "Type your next line or a step"}
                            disabled={isProcessing || isRecording}
                            className={isRecording ? "recording-input" : ""}
                        />
                        {isProcessing && <Loader2 className="spinner input-spinner" size={24} />}
                    </div>

                    <button
                        type="button"
                        className={`icon-btn voice-btn ${isRecording ? 'recording' : ''}`}
                        onClick={onVoiceToggle}
                        title={!isOnline ? "Voice requires internet" : isRecording ? "Stop Recording" : "Voice Command"}
                        disabled={isProcessing || !isOnline}
                    >
                        <Mic size={28} />
                    </button>

                    <button type="submit" className="send-btn" disabled={!input.trim() || isProcessing || isRecording}>
                        <Send size={28} />
                    </button>
                </div>

                {/* Bottom Row: Actions */}
                <div className="command-row-bottom">
                    <button type="button" className="icon-btn" onClick={onShowOperations} title="Operations Panel" disabled={isProcessing}>
                        <Calculator size={28} />
                    </button>

                    <div className="divider-vertical"></div>

                    {/* Navigation Actions */}
                    <div className="nav-group">
                        <button type="button" className="icon-btn" onClick={onPrev} title="Previous Problem" disabled={!hasPrev || isProcessing}>
                            <div style={{ transform: 'rotate(180deg)', display: 'flex' }}><ArrowRight size={28} /></div>
                        </button>

                        <button
                            type="button"
                            className={`icon-btn completion-btn ${isLikelySolved ? 'likely-solved' : ''}`}
                            onClick={onMarkSolved}
                            title="Mark as Solved (Manually)"
                            disabled={isProcessing}
                        >
                            <CheckCircle size={28} />
                        </button>

                        <button type="button" className="icon-btn" onClick={onNext} title="Next Problem" disabled={!hasNext || isProcessing}>
                            <ArrowRight size={28} />
                        </button>
                    </div>

                    <div className="divider-vertical"></div>

                    <button type="button" className="icon-btn finish-btn" onClick={onFinish} title="Finish Session & PDF" disabled={isProcessing}>
                        <FileText size={28} />
                    </button>

                    <div className="divider-vertical"></div>

                    <button type="button" className="icon-btn" onClick={onPhoto} title={!isOnline ? "Image upload requires internet" : "Upload Image"} disabled={isProcessing || !isOnline}>
                        <Image size={28} />
                    </button>
                    <button type="button" className="icon-btn" onClick={onDraw} title={!isOnline ? "Drawing requires internet" : "Draw Step"} disabled={isProcessing || !isOnline}>
                        <PenTool size={28} />
                    </button>
                    <button type="button" className="icon-btn" onClick={onUndo} title="Undo" disabled={!canUndo || isProcessing}>
                        <RotateCcw size={28} />
                    </button>
                    <button type="button" className="icon-btn" onClick={onRedo} title="Redo" disabled={!canRedo || isProcessing}>
                        <RotateCw size={28} />
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CommandBar;
