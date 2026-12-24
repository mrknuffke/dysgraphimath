import React, { useEffect, useRef, useState } from 'react';
import { Pencil, CopyPlus, CircleAlert, CircleCheck, ArrowRight, PlusCircle } from 'lucide-react';
import SelectableEquation from '../EquationDisplay/SelectableEquation';
import KatexEquation from '../EquationDisplay/KatexEquation';
import { splitRelation } from '../../utils/mathInput';
import './StepsDisplay.css';

// Says where to look without giving the answer away.
const CHECK_MESSAGES = {
    lost: 'Check this line. A solution from the line above is missing.',
    gained: 'Check this line. It allows a solution the line above does not.',
    different: "Check this line. It doesn't match the line above.",
};
// The student wrote these, so there's nothing to explain about them.
const OWN_LINE = new Set(['line', 'setup']);

const PlainLine = ({ equation, highlight }) => {
    const split = splitRelation(equation);
    if (!split) return <div className="line-whole"><KatexEquation equation={equation} highlight={highlight} /></div>;
    return (
        <>
            <div className="line-left"><KatexEquation equation={split.left} highlight={highlight} /></div>
            <div className="line-op"><KatexEquation equation={split.op} highlight={highlight} /></div>
            <div className="line-right"><KatexEquation equation={split.right} highlight={highlight} /></div>
        </>
    );
};

/** What the student sees after asking for their work to be checked. */
function checkSummary(steps) {
    const flagged = steps.filter(s => s.check?.status === 'mismatch').length;
    if (flagged) return `${flagged} ${flagged === 1 ? 'line needs' : 'lines need'} another look.`;
    if (steps.some(s => s.check?.status === 'unknown')) return "I didn't find a mistake, but I can't check every line here.";
    return 'Every line follows from the one above it.';
}

const StepsDisplay = ({
    startEquation, steps, isSolved, canMarkDone, editingIndex, visualSettings,
    onOperation, onEditLine, onCopyLine, onEditStep, onMarkDone, onNext, hasNext,
}) => {
    const scrollRef = useRef(null);
    const [checkedSteps, setCheckedSteps] = useState(null);
    const highlight = visualSettings?.syntaxHighlighting;

    const checkOnRequest = visualSettings?.checkMode === 'ask';
    const showChecks = !checkOnRequest || checkedSteps === steps;
    const showSolved = isSolved && showChecks;
    const flaggedCount = steps.filter(s => s.check?.status === 'mismatch').length;

    // Keep the newest line in view.
    useEffect(() => {
        const page = scrollRef.current;
        if (page) page.scrollTop = page.scrollHeight;
    }, [steps.length, showSolved]);

    const start = typeof startEquation === 'string' && startEquation !== '?' ? startEquation : null;
    const lastIndex = steps.length - 1;
    const math = (equation, isLast) => (isLast && !showSolved
        ? <SelectableEquation key={equation} equation={equation} onOperation={onOperation} highlight={highlight} />
        : <PlainLine equation={equation} highlight={highlight} />);

    return (
        <div className={`notebook bg-${visualSettings?.backgroundStyle ?? 'plain'}`} ref={scrollRef}>
            <div className="notebook-lines">
                {start && (
                    <div className="notebook-line start-line">
                        <span className="line-number" />
                        {math(start, steps.length === 0)}
                        <span className="line-note" />
                        <div className="line-tools">
                            <button type="button" onClick={() => onCopyLine(start)} title="Copy down" aria-label="Copy the problem down"><CopyPlus size={18} /></button>
                        </div>
                    </div>
                )}

                {steps.map((step, index) => {
                    const flagged = showChecks && step.check?.status === 'mismatch';
                    return (
                        <div
                            key={index}
                            className={`notebook-line step-row ${flagged ? 'flagged' : ''} ${editingIndex === index ? 'being-edited' : ''}`}
                        >
                            <span className="line-number">{index + 1}</span>
                            {math(step.equation, index === lastIndex)}
                            <span className="line-note">{OWN_LINE.has(step.operation) ? '' : step.description}</span>
                            <div className="line-tools">
                                <button type="button" onClick={() => onEditLine(index)} title="Fix this line" aria-label={`Fix line ${index + 1}`}><Pencil size={18} /></button>
                                <button type="button" onClick={() => onCopyLine(step.equation)} title="Copy down" aria-label={`Copy line ${index + 1} down`}><CopyPlus size={18} /></button>
                            </div>
                            {flagged && (
                                <div className="step-check line-under">
                                    <CircleAlert size={18} aria-hidden="true" />
                                    <span>{CHECK_MESSAGES[step.check.reason] ?? CHECK_MESSAGES.different}</span>
                                </div>
                            )}
                            {visualSettings?.showScratchSpace && (
                                <textarea
                                    className="line-scratch line-under"
                                    aria-label={`Scratch work for line ${index + 1}`}
                                    placeholder="Scratch work"
                                    rows={2}
                                    value={step.note ?? ''}
                                    onChange={e => onEditStep(index, 'note', e.target.value)}
                                />
                            )}
                        </div>
                    );
                })}

                {steps.length === 0 && (
                    <p className="notebook-hint">
                        {start
                            ? 'Write your next line below. You can also tap a term, or name a step like "subtract 5".'
                            : 'Write an equation for this problem below.'}
                    </p>
                )}

                {checkOnRequest && steps.length > 0 && (
                    <div className="notebook-footer" role="status">
                        {showChecks
                            ? <span>{checkSummary(steps)}</span>
                            : <button type="button" onClick={() => setCheckedSteps(steps)}><CircleCheck size={18} /> Check my work</button>}
                    </div>
                )}

                {canMarkDone && (
                    <div className="notebook-footer">
                        <button type="button" onClick={onMarkDone}><CircleCheck size={18} /> I&rsquo;m done with this one</button>
                    </div>
                )}

                {showSolved && (
                    <div className="solution-indicator" role="status">
                        <CircleCheck size={28} aria-hidden="true" />
                        <span className="solution-text">
                            {flaggedCount === 0 ? 'Done. Looking good!'
                                : `This answer works. ${flaggedCount === 1 ? 'One line above still needs' : 'Some lines above still need'} a look.`}
                        </span>
                        <button type="button" className="primary-btn" onClick={onNext}>
                            {hasNext ? <>Next problem <ArrowRight size={18} /></> : <><PlusCircle size={18} /> New problem</>}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StepsDisplay;
