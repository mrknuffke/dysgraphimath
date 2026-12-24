import React, { useState } from 'react';
import { Printer, FileDown, X } from 'lucide-react';
import './ExportOptionsModal.css';

/**
 * Asks for a name and title before work leaves the app. Every mode passes `onDownload`.
 * Solve also passes `onPrint`, `onStartOver` and `problemCount`, which add printing and an explanation box.
 */
const ExportOptionsModal = ({ onPrint, onDownload, onStartOver, onClose, studentName = '', problemCount }) => {
    const [name, setName] = useState(studentName);
    const [topic, setTopic] = useState('');
    const [explanation, setExplanation] = useState('');
    const options = { studentName: name.trim(), topic: topic.trim(), explanation: explanation.trim() };

    const startOver = () => {
        if (confirm('Clear this work and start a new session? Print or download it first if you need it.')) onStartOver();
    };

    return (
        <div
            className="export-options-overlay"
            onClick={(e) => e.target === e.currentTarget && onClose()}
            onKeyDown={(e) => e.key === 'Escape' && onClose()}
        >
            <form className="export-options-modal" onSubmit={(e) => { e.preventDefault(); (onPrint ?? onDownload)(options); }}>
                <button type="button" className="export-close-btn" onClick={onClose} title="Close" aria-label="Close">
                    <X size={18} />
                </button>
                <div className="export-options-header">
                    {onPrint ? <Printer size={24} /> : <FileDown size={24} />}
                    <h3>{onPrint ? `Print ${problemCount} ${problemCount === 1 ? 'problem' : 'problems'}` : 'Save as PDF'}</h3>
                </div>
                <div className="export-options-fields">
                    <label className="export-field">
                        <span>Name</span>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
                    </label>
                    <label className="export-field">
                        <span>Title (optional)</span>
                        <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Chapter 5: Fractions" autoFocus />
                    </label>
                    {onPrint && (
                        <label className="export-field">
                            <span>Explain your thinking (optional)</span>
                            <textarea rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
                        </label>
                    )}
                </div>
                <div className="export-options-actions">
                    {onPrint && (
                        <button type="button" className="export-cancel-btn" onClick={() => onDownload(options)}>
                            <FileDown size={16} /> Download report
                        </button>
                    )}
                    <button type="submit" className="export-confirm-btn">
                        {onPrint ? <><Printer size={16} /> Print or save PDF</> : <><FileDown size={16} /> Save PDF</>}
                    </button>
                </div>
                {onStartOver && <button type="button" className="export-start-over" onClick={startOver}>Start a new session</button>}
            </form>
        </div>
    );
};

export default ExportOptionsModal;
