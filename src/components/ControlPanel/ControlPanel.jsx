import React from 'react';
import './ControlPanel.css';

const ControlPanel = ({
    onVoiceStep,
    onUndo,
    onReset,
    onShowOperations,
    onExportPDF,
    isRecording,
    isSolved,
    canUndo
}) => {
    return (
        <div className="control-panel">
            <div className="primary-controls">
                <button
                    className={`voice-button ${isRecording ? 'recording' : ''}`}
                    onClick={onVoiceStep}
                    disabled={isRecording || isSolved}
                    title="Voice commands coming soon" // Temporary until Voice is implemented
                >
                    <span className="icon">🎤</span>
                    <span className="label">
                        {isRecording ? "Listening..." : "Speak Next Step"}
                    </span>
                </button>

                <button
                    className="operations-button"
                    onClick={onShowOperations}
                    disabled={isSolved}
                >
                    <span className="icon">⚙️</span>
                    <span className="label">Choose Operation</span>
                </button>
            </div>

            <div className="secondary-controls">
                <button className="secondary-btn" onClick={onUndo} disabled={!canUndo}>
                    ↶ Undo
                </button>
                <button className="secondary-btn" onClick={onReset}>
                    🔄 Start Over
                </button>
                <button className="secondary-btn action" onClick={onExportPDF} disabled={!isSolved}>
                    📄 Save PDF
                </button>
            </div>
        </div>
    );
};

export default ControlPanel;
