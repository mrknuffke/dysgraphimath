import React from 'react';
import { Mic, Square, Settings, FileDown, Volume2, RotateCcw, RefreshCw } from 'lucide-react';
import './ControlPanel.css';

const ControlPanel = ({
    onVoiceStep,
    onUndo,
    onReset,
    onShowOperations,
    onExportPDF,
    isRecording,
    isSolved,
    canUndo,
    onReadAloud // New
}) => {
    return (
        <div className="control-panel">
            <div className="primary-controls">
                <button
                    className={`voice-button ${isRecording ? 'recording' : ''}`}
                    onClick={onVoiceStep}
                    disabled={isSolved}
                    title={isRecording ? "Click to stop" : "Click to speak"}
                >
                    <span className="icon">{isRecording ? <Square size={18} /> : <Mic size={18} />}</span>
                    <span className="label">
                        {isRecording ? "Stop & Solve" : "Speak Next Step"}
                    </span>
                </button>

                <button
                    className="operations-button"
                    onClick={onShowOperations}
                    disabled={isSolved}
                >
                    <span className="icon"><Settings size={18} /></span>
                    <span className="label">Choose Operation</span>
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
            </div>
        </div>
    );
};

export default ControlPanel;
