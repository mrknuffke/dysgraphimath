import React from 'react';
import { X, BookOpen, ChevronRight } from 'lucide-react';
import './ReferencePanel.css';
import { getReferencesForProblem } from '../../data/referenceData';

const ReferencePanel = ({ isOpen, onClose, problem }) => {
    const data = getReferencesForProblem(problem);

    return (
        <div className={`reference-panel ${isOpen ? 'open' : ''}`}>
            <div className="ref-header">
                <h3><BookOpen size={20} /> Reference Shelf</h3>
                <button onClick={onClose} className="ref-close"><X size={20} /></button>
            </div>

            <div className="ref-content">
                <div className="ref-topic-badge">{data.title}</div>

                <div className="ref-list">
                    {data.content.map((item, idx) => (
                        <div key={idx} className="ref-card">
                            <div className="ref-label">{item.label}</div>
                            <div className="ref-value math-font">{item.value}</div>
                        </div>
                    ))}
                </div>

                <div className="ref-tips">
                    <h4><ChevronRight size={16} /> Helpful Tips</h4>
                    <ul className="tips-list">
                        <li>Break the problem into smaller steps.</li>
                        <li>Check your negative signs!</li>
                        <li>Read the question one more time.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ReferencePanel;
