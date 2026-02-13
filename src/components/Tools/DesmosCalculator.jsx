import React, { useEffect, useRef, useState } from 'react';

const DesmosCalculator = ({ onSendToGrid }) => {
    const elementRef = useRef(null);
    const calculatorRef = useRef(null);

    useEffect(() => {
        if (elementRef.current && !calculatorRef.current) {
            // Initialize Desmos
            if (window.Desmos) {
                calculatorRef.current = window.Desmos.GraphingCalculator(elementRef.current, {
                    keypad: true,
                    expressions: true,
                    settingsMenu: true,
                    zoomButtons: true
                });
            } else {
                console.error("Desmos not loaded");
            }
        }

        return () => {
            if (calculatorRef.current) {
                calculatorRef.current.destroy();
                calculatorRef.current = null;
            }
        };
    }, []);

    const handleSendToGrid = () => {
        if (calculatorRef.current && onSendToGrid) {
            // Get the selected expression or the last one with a value
            const state = calculatorRef.current.getState();
            const expressions = state.expressions.list;
            const selectedId = calculatorRef.current.selectedExpressionId;

            // Try to find selected expression first
            let targetExpr = expressions.find(e => e.id === selectedId);

            // If no selection or no value, find last evaluated expression
            if (!targetExpr || !targetExpr.latex) {
                // Just grab the last one that isn't empty?
                // Or let's try to get the evaluation of the selected one
            }

            // Getting evaluation value is a bit tricky with Desmos API directly without an observer
            // Use the Helper Expression approach or observe

            // Actually, we can use `calculator.getHelperExpression({ latex: ... })` if we want to eval
            // But getting the *displayed* result of the current line:
            // We need to use an observer or just check specific known IDs.

            // Simpler approach:
            // Capture the 'ans' ?

            // Let's try to get the value of the currently selected expression using the analysis API if available
            // Or assume the user typed "a = ..." 

            // Alternative:
            // Just ask the user to type the variable name they want to send? No that's annoying.

            // Let's try `calculator.getExpressions()` -> loop references.

            // "The value of an expression can be accessed via `calculator.HelperExpression(expression).listValue` or `.numericValue`"
            try {
                // If there is a selected expression, try to evaluate it
                if (selectedId) {
                    const expr = calculatorRef.current.expressionAnalysis[selectedId];
                    if (expr && expr.evaluation) {
                        onSendToGrid(String(expr.evaluation.value));
                        return;
                    }
                }

                // If that fails, let's just grab the last valid evaluation from the list
                const analysis = calculatorRef.current.expressionAnalysis;
                const ids = Object.keys(analysis);
                if (ids.length > 0) {
                    const lastId = ids[ids.length - 1]; // Keys might not be ordered?
                    // In list order:
                    const list = calculatorRef.current.getExpressions();
                    // Find last one with a value
                    for (let i = list.length - 1; i >= 0; i--) {
                        const item = list[i];
                        const evalData = analysis[item.id];
                        if (evalData && evalData.evaluation && evalData.evaluation.value !== undefined) {
                            onSendToGrid(String(evalData.evaluation.value));
                            return;
                        }
                    }
                }

                alert("No value found to send. Make sure you have an evaluated expression.");

            } catch (err) {
                console.error("Desmos extraction error", err);
                alert("Could not get value from Desmos.");
            }
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', height: '100%' }}>
            <div
                ref={elementRef}
                style={{ width: '100%', height: 'calc(100% - 40px)', borderRadius: '8px', overflow: 'hidden' }}
            />
            <button
                onClick={handleSendToGrid}
                style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 'bold'
                }}
            >
                Send Result to Grid ➡
            </button>
        </div>
    );
};

export default DesmosCalculator;
