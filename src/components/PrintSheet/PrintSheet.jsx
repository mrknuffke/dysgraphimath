import React from 'react';
import { createPortal } from 'react-dom';
import KatexEquation from '../EquationDisplay/KatexEquation';
import { splitRelation } from '../../utils/mathInput';
import './PrintSheet.css';

const Line = ({ equation, note }) => {
    const split = splitRelation(equation);
    return (
        <div className="ps-line">
            <span />
            {split ? (
                <>
                    <span className="ps-left"><KatexEquation equation={split.left} highlight={false} /></span>
                    <span><KatexEquation equation={split.op} highlight={false} /></span>
                    <span><KatexEquation equation={split.right} highlight={false} /></span>
                </>
            ) : <span className="ps-whole"><KatexEquation equation={equation} highlight={false} /></span>}
            <span className="ps-note">{note}</span>
        </div>
    );
};

/** The student's work, typeset to hand in. Only visible on paper. */
const PrintSheet = ({ work, name, title }) => createPortal(
    <div className="print-sheet">
        <div className="ps-head">
            <span>{name}</span>
            <strong>{title}</strong>
            <span>{new Date().toLocaleDateString()}</span>
        </div>
        {work.map(({ problem, steps, explanation }, i) => (
            <section key={problem.id ?? i} className="ps-problem">
                <div className="ps-prompt">
                    <strong>{i + 1}.</strong> {problem.problemText}
                </div>
                <div className="ps-lines">
                    {typeof problem.initialEquation === 'string' && problem.initialEquation !== '?' && <Line equation={problem.initialEquation} />}
                    {steps.map((step, n) => (
                        <Line key={n} equation={step.equation} note={['line', 'setup'].includes(step.operation) ? '' : step.description} />
                    ))}
                </div>
                {explanation && <p className="ps-explanation">{explanation}</p>}
            </section>
        ))}
    </div>,
    document.body
);

export default PrintSheet;
