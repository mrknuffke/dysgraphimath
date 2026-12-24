import React, { useState } from 'react';
import { Printer, FileDown, X } from 'lucide-react';
import './ExportOptionsModal.css';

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
            <form className="export-options-modal" onSubmit={(e) => { e.preventDefault(); onPrint(options); }}>
                <button type="button" className="export-close-btn" onClick={onClose} title="Close" aria-label="Close">
                    <X size={18} />
                </button>
                <div className="export-options-header">
                    <Printer size={24} />
                    <h3>Print {problemCount} {problemCount === 1 ? 'problem' : 'problems'}</h3>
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
                    <label className="export-field">
                        <span>Explain your thinking (optional)</span>
                        <textarea rows={2} value={explanation} onChange={(e) => setExplanation(e.target.value)} />
                    </label>
                </div>
                <div className="export-options-actions">
                    <button type="button" className="export-cancel-btn" onClick={() => onDownload(options)}>
                        <FileDown size={16} /> Download report
                    </button>
                    <button type="submit" className="export-confirm-btn">
                        <Printer size={16} /> Print or save PDF
                    </button>
                </div>
                <button type="button" className="export-start-over" onClick={startOver}>Start a new session</button>
            </form>
        </div>
    );
};

export default ExportOptionsModal;
