import React from 'react';
import './ProblemDisplay.css';
import VisualDisplay from '../VisualDisplay/VisualDisplay';
import { colorizeEquation } from '../../utils/colorCoder';

const ProblemDisplay = ({ problem }) => {
    return (
        <div className="problem-display">
            <div className="problem-header">
                <span className="problem-label">Current Problem:</span>
                <span className="problem-meta">
                    {problem.topic} • {problem.difficulty} level
                </span>
            </div>
            <div className="problem-instruction" style={{ textAlign: "center", fontSize: "1.2rem", color: "#666", marginBottom: "0.5rem" }}>
                {problem.problemText}
            </div>

            {problem.type === "visual" ? (
                <VisualDisplay problem={problem} />
            ) : (
                <div className="problem-equation">{colorizeEquation(problem.initialEquation)}</div>
            )}
        </div>
    );
};

export default ProblemDisplay;
