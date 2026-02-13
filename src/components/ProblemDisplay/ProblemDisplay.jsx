import React from 'react';
import './ProblemDisplay.css'; // We'll create this CSS file next

const ProblemDisplay = ({ problem }) => {
    return (
        <div className="problem-display">
            <div className="problem-header">
                <span className="problem-label">Current Problem:</span>
                <span className="problem-meta">
                    {problem.topic} • {problem.difficulty} level
                </span>
            </div>
            <div className="problem-equation">{problem.problemText}</div>
        </div>
    );
};

export default ProblemDisplay;
