import React from 'react';
import './ProblemDisplay.css';
import VisualDisplay from '../VisualDisplay/VisualDisplay';
import { colorizeEquation } from '../../utils/colorCoder';

const OPERATION_LABELS = {
    solve: 'Solve:',
    simplify: 'Simplify:',
    evaluate: 'Evaluate:',
    determine: 'Determine:',
    factor: 'Factor:',
    prove: 'Prove:',
};

const ProblemDisplay = ({ problem, currentEquation }) => {
    const displayEq = currentEquation || problem.initialEquation;
    const operationLabel = OPERATION_LABELS[problem.operationType] || 'Current Problem:';
    const isWordProblem = problem.type === 'word' || (problem.problemText && problem.problemText.length > 60);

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

    // Render visual content from problem stem (images, diagrams, tables)
    const renderStemVisuals = () => {
        if (!problem.visualContent) return null;
        return (
            <div className="problem-stem-visuals">
                {problem.visualContent.map((item, idx) => {
                    if (item.type === 'image') {
                        return (
                            <div key={idx} className="stem-visual-item">
                                <img src={item.src} alt={item.alt || 'Problem visual'} className="stem-image" />
                                {item.caption && <span className="stem-caption">{item.caption}</span>}
                            </div>
                        );
                    }
                    if (item.type === 'table') {
                        return (
                            <div key={idx} className="stem-visual-item">
                                <table className="stem-table">
                                    {item.headers && (
                                        <thead>
                                            <tr>{item.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
                                        </thead>
                                    )}
                                    <tbody>
                                        {item.rows.map((row, ri) => (
                                            <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
                                        ))}
                                    </tbody>
                                </table>
                                {item.caption && <span className="stem-caption">{item.caption}</span>}
                            </div>
                        );
                    }
                    if (item.type === 'diagram') {
                        return (
                            <div key={idx} className="stem-visual-item stem-diagram">
                                <div className="stem-diagram-desc">{item.description}</div>
                            </div>
                        );
                    }
                    return null;
                })}
            </div>
        );
    };

    return (
        <div className="problem-display">
            <div className="problem-header">
                <span className="problem-label">{operationLabel}</span>
                <span className="problem-meta">
                    {problem.topic} {problem.difficulty ? `\u2022 ${problem.difficulty}` : ''}
                </span>
            </div>
            {problem.problemText && (
                <div className={`problem-instruction ${isWordProblem ? 'word-problem-text' : ''}`}>
                    {problem.problemText.split('\n').map((line, i) => (
                        <React.Fragment key={i}>
                            {line}
                            {i < problem.problemText.split('\n').length - 1 && <br />}
                        </React.Fragment>
                    ))}
                </div>
            )}

            {renderStemVisuals()}

            {problem.type === "visual" ? (
                <VisualDisplay problem={problem} />
            ) : displayEq === '?' ? (
                <div className="problem-equation problem-equation-prompt">
                    Set up your initial equation below
                </div>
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
