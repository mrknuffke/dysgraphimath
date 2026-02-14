import React from 'react';
import { Mic, Square, Settings, FileDown, Volume2, RotateCcw, RefreshCw, Check, PenTool, Lightbulb, HelpCircle } from 'lucide-react';
import './ControlPanel.css';

const ControlPanel = ({
    onVoiceStep,
    onUndo,
    onReset,
    onShowOperations,
    onExportPDF,
    isRecording,
    isProcessing,
    canUndo,
    onReadAloud,
    onShowSolve,
    onShowDraw,
    isSolved,
    onHint,
    onCoach
}) => {
    return (
        <div className="control-panel">
            <div className="primary-controls">
                <button
                    className={`voice-button ${isRecording ? 'recording' : ''}`}
                    onClick={onVoiceStep}
                    disabled={isProcessing}
                    title={isRecording ? "Click to stop" : "Click to speak"}
                >
                    <div className="icon">
                        {isProcessing ? <RefreshCw className="spin" /> : <Mic />}
                    </div>
                    <span>{isRecording ? "Stop" : "Speak Step"}</span>
                </button>

                <button
                    className="operations-button"
                    onClick={onShowOperations}
                >
                    <div className="icon"><Settings /></div>
                    <span>Operations</span>
                </button>

                <button className="draw-button" onClick={onShowDraw}>
                    <div className="icon"><PenTool /></div>
                    <span>Draw Step</span>
                </button>

                <button
                    className="solve-button"
                    onClick={onShowSolve}
                >
                    <div className="icon"><Check /></div>
                    <span>Solve</span>
                </button>
            </div>

            <div className="secondary-controls">
                <button className="secondary-btn" onClick={onUndo} disabled={!canUndo}>
                    <RotateCcw size={14} /> Undo
                </button>
                <button className="secondary-btn" onClick={onReset}>
                    <RefreshCw size={14} /> Start Over
                </button>
                <button className="secondary-btn action" onClick={onExportPDF} disabled={!isSolved}>
                    <FileDown size={14} /> Save PDF
                </button>
            </div>

            <div className="secondary-controls">
                <button className="secondary-btn" onClick={onReadAloud} title="Read Aloud">
                    <Volume2 size={14} /> Read
                </button>
                <button className="secondary-btn" onClick={onHint} title="Get a hint">
                    <Lightbulb size={14} /> Hint
                </button>
                <button className="secondary-btn coach" onClick={onCoach} title="Get coaching help">
                    <HelpCircle size={14} /> I'm Stuck
                </button>
            </div>
        </div>
    );
};

export default ControlPanel;
