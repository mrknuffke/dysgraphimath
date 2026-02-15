import React from 'react';
import './ProblemDisplay.css';
import VisualDisplay from '../VisualDisplay/VisualDisplay';
import { colorizeEquation } from '../../utils/colorCoder';

const ProblemDisplay = ({ problem, currentEquation }) => {
    const displayEq = currentEquation || problem.initialEquation;

    // Helper to render multiple equations (System)
    const renderSystem = (eqOrSystem) => {
        let equations = [];
        if (Array.isArray(eqOrSystem)) {
            equations = eqOrSystem;
        } else if (typeof eqOrSystem === 'object' && eqOrSystem.equations) {
            equations = eqOrSystem.equations;
        } else if (typeof eqOrSystem === 'string') {
            equations = [eqOrSystem];
        }

        return (
            <div className="system-equation-wrapper">
                <div className="system-brace">{'{'}</div>
                <div className="system-lines">
                    {equations.map((eq, idx) => (
                        <div key={idx} className="system-line">
                            {colorizeEquation(eq)}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="problem-display">
            <div className="problem-header">
                <span className="problem-label">Current Problem:</span>
                <span className="problem-meta">
                    {problem.topic} • {problem.difficulty || 'Adaptive'}
                </span>
            </div>
            {problem.problemText && (
                <div className="problem-instruction">
                    {problem.problemText}
                </div>
            )}

            {problem.type === "visual" ? (
                <VisualDisplay problem={problem} />
            ) : (
                <div className="problem-equation">
                    {problem.type === 'system_equation' || (typeof displayEq === 'object' && displayEq.equations)
                        ? renderSystem(displayEq)
                        : (displayEq ? colorizeEquation(String(displayEq)) : "Loading...")
                    }
                </div>
            )}
        </div>
    );
};

export default ProblemDisplay;
