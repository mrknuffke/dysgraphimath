import React from 'react';
import { ChevronLeft, ChevronRight, Volume2, ChartLine, NotebookPen } from 'lucide-react';
import './ProblemDisplay.css';
import VisualDisplay from '../VisualDisplay/VisualDisplay';
import KatexEquation from '../EquationDisplay/KatexEquation';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const OPERATION_LABELS = {
    solve: 'Solve:',
    simplify: 'Simplify:',
    evaluate: 'Evaluate:',
    determine: 'Determine:',
    factor: 'Factor:',
    prove: 'Prove:',
};

/** The strip above the page: what to do, and moving between problems. */
const ProblemDisplay = ({
    problem, showEquation, position, total, onPrev, onNext, onSpeak, graphView, onToggleGraph, visualSettings,
}) => {
    const displayEq = problem.initialEquation;
    const isWordProblem = problem.type === 'word' || (problem.problemText && problem.problemText.length > 60);
    const heading = (!isWordProblem && problem.problemText) || OPERATION_LABELS[problem.operationType] || 'Current Problem:';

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
                            <KatexEquation equation={eq} highlight={visualSettings?.syntaxHighlighting} />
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
                    if (item.type === 'scatterplot') {
                        return (
                            <div key={idx} className="stem-visual-item" style={{ width: '100%', maxWidth: '500px' }}>
                                <div style={{ height: '300px', width: '100%' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                            <CartesianGrid />
                                            <XAxis
                                                type="number"
                                                dataKey="x"
                                                name={item.xLabel}
                                                label={{ value: item.xLabel, position: 'bottom', offset: 0 }}
                                            />
                                            <YAxis
                                                type="number"
                                                dataKey="y"
                                                name={item.yLabel}
                                                label={{ value: item.yLabel, angle: -90, position: 'insideLeft' }}
                                            />
                                            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                            <Scatter name="Data" data={item.data} fill="#7c3aed" />
                                        </ScatterChart>
                                    </ResponsiveContainer>
                                </div>
                                {item.caption && <span className="stem-caption">{item.caption}</span>}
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
                <span className="problem-label">{heading}</span>
                {isWordProblem && (
                    <button type="button" className="strip-btn" onClick={onSpeak} title="Read aloud" aria-label="Read aloud"><Volume2 size={20} /></button>
                )}
                {graphView !== null && (
                    <button type="button" className="strip-btn" onClick={onToggleGraph}>
                        {graphView ? <><NotebookPen size={18} /> Back to my work</> : <><ChartLine size={18} /> Graph</>}
                    </button>
                )}
                {total > 1 && (
                    <div className="problem-nav">
                        <button type="button" className="strip-btn" onClick={onPrev} disabled={position === 1} title="Previous Problem" aria-label="Previous Problem"><ChevronLeft size={22} /></button>
                        <span>{position} of {total}</span>
                        <button type="button" className="strip-btn" onClick={onNext} disabled={position === total} title="Next Problem" aria-label="Next Problem"><ChevronRight size={22} /></button>
                    </div>
                )}
            </div>
            {isWordProblem && <div className="problem-instruction">{problem.problemText}</div>}

            {renderStemVisuals()}

            {problem.type === "visual" ? (
                <VisualDisplay problem={problem} />
            ) : showEquation && displayEq !== '?' && (
                <div className="problem-equation">
                    {problem.type === 'system_equation' || (typeof displayEq === 'object' && displayEq.equations)
                        ? renderSystem(displayEq)
                        : (displayEq ? <KatexEquation equation={String(displayEq)} highlight={visualSettings?.syntaxHighlighting} /> : "Loading...")
                    }
                </div>
            )}
        </div>
    );
};

export default ProblemDisplay;
