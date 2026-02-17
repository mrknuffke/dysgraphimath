import React, { useState } from 'react';
import { X, BookOpen, ChevronRight } from 'lucide-react';
import './ReferencePanel.css';
import { getReferencesForProblem } from '../../data/referenceData';

const ReferencePanel = ({ isOpen, onClose, problem }) => {
    const [activeTab, setActiveTab] = useState('multiplication'); // multiplication, formulas, conversions, input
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
                <button
                    className={`ref-tab ${activeTab === 'input' ? 'active' : ''}`}
                    onClick={() => setActiveTab('input')}
                >
                    Input Guide
                </button>
            </div>
            {activeTab === 'input' && (
                <div className="ref-content input-guide">
                    <h3>Typing Math</h3>
                    <div className="input-examples">
                        <div className="input-row">
                            <span className="input-label">Exponents</span>
                            <code className="input-code">x^2</code>
                            <span className="input-result">x²</span>
                        </div>
                        <div className="input-row">
                            <span className="input-label">Multi-digit Exponents</span>
                            <code className="input-code">2^28</code>
                            <span className="input-result">2²⁸</span>
                        </div>
                        <div className="input-row">
                            <span className="input-label">Fractions</span>
                            <code className="input-code">1/2</code>
                            <span className="input-result">½</span>
                        </div>
                        <div className="input-row">
                            <span className="input-label">Grouping</span>
                            <code className="input-code">1/(2^28)</code>
                            <span className="input-result">Group terms</span>
                        </div>
                        <div className="input-row">
                            <span className="input-label">Multiplication</span>
                            <code className="input-code">*</code> or <code className="input-code">times</code>
                            <span className="input-result">×</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ReferencePanel;
