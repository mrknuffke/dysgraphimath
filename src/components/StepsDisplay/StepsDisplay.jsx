import React, { useEffect, useRef } from 'react';
import './StepsDisplay.css';

const StepsDisplay = ({ steps, currentEquation, isSolved }) => {
    const bottomRef = useRef(null);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [steps]);

    return (
        <div className="steps-display">
            <div className="steps-label">Your Work:</div>

            <div className="steps-container">
                {steps.length === 0 ? (
                    <div className="empty-state">
                        <p>Ready to start solving.</p>
                        <p className="empty-hint">Press "Speak Next Step" or "Choose Operation" to begin</p>
                    </div>
                ) : (
                    steps.map((step, index) => (
                        <div key={index} className="step-row fade-in">
                            <div className="step-number">{index + 1}.</div>
                            <div className="step-content">
                                <div className="step-equation">{step.equation}</div>
                                <div className="step-description">→ {step.description}</div>
                            </div>
                        </div>
                    ))
                )}

                {/* Always show the current state at the bottom if steps exist or if it's the initial state */}
                {steps.length > 0 && !isSolved && (
                    <div className="step-row current-step">
                        <div className="step-number">...</div>
                        <div className="step-content">
                            <div className="step-equation active">{currentEquation}</div>
                        </div>
                    </div>
                )}

                {isSolved && (
                    <div className="solution-indicator fade-in">
                        <span className="checkmark">✓</span>
                        <span className="solution-text">Solution found!</span>
                        <div className="final-answer">{currentEquation}</div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>
        </div>
    );
};

export default StepsDisplay;
