import React, { useState, useEffect, useRef } from 'react';
import { FileText, X } from 'lucide-react';
import './ExportOptionsModal.css';

const ExportOptionsModal = ({ onExport, onCancel, studentName = '', defaultTopic = '' }) => {
    const [name, setName] = useState(studentName);
    const [topic, setTopic] = useState(defaultTopic);
    const topicRef = useRef(null);

    useEffect(() => {
        // Focus topic input since name is likely pre-filled
        if (topicRef.current) {
            topicRef.current.focus();
        }
    }, []);

    const handleExport = () => {
        onExport({ studentName: name.trim(), topic: topic.trim() });
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleExport();
        if (e.key === 'Escape') onCancel();
    };

    return (
        <div className="export-options-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
            <div className="export-options-modal">
                <button className="export-close-btn" onClick={onCancel} title="Cancel">
                    <X size={18} />
                </button>
                <div className="export-options-header">
                    <FileText size={24} />
                    <h3>Export Options</h3>
                </div>
                <div className="export-options-fields">
                    <label className="export-field">
                        <span>Student Name</span>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Enter student name"
                        />
                    </label>
                    <label className="export-field">
                        <span>Topic / Title</span>
                        <input
                            ref={topicRef}
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder='e.g. "Chapter 5: Fractions"'
                        />
                    </label>
                </div>
                <div className="export-options-actions">
                    <button className="export-cancel-btn" onClick={onCancel}>Cancel</button>
                    <button className="export-confirm-btn" onClick={handleExport}>
                        <FileText size={16} />
                        Export PDF
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExportOptionsModal;
