import React, { useState, useEffect, useRef } from 'react';
import styles from './Calculator.module.css';
import { evaluate } from 'mathjs';

const Calculator = ({ onSendToGrid }) => {
    const [display, setDisplay] = useState('0');
    // History: Array of { eq: string, res: string }
    const [history, setHistory] = useState([]);
    const historyRef = useRef(null);

    // Auto-scroll history
    useEffect(() => {
        if (historyRef.current) {
            historyRef.current.scrollTop = historyRef.current.scrollHeight;
        }
    }, [history]);

    const handlePress = (val) => {
        if (display === '0' && !isNaN(val)) {
            setDisplay(val);
        } else if (display === 'Error') {
            setDisplay(val);
        } else {
            setDisplay(display + val);
        }
    };

    const handleOperator = (op) => {
        // Prevent double operators if possible, or just let user type?
        // Let's just append for flexibility in scientific mode, users know math.
        // But maybe replace last if operator?
        if (display === 'Error') {
            setDisplay(op);
            return;
        }
        setDisplay(display + op);
    };

    const calculate = () => {
        try {
            // Use mathjs evaluate
            // Replace visual operators with math operators if needed (e.g. × -> *)
            const expression = display.replace(/×/g, '*').replace(/÷/g, '/');
            const result = evaluate(expression);
            const resultStr = String(result);

            setHistory(prev => [...prev, { eq: display, res: resultStr }]);
            setDisplay(resultStr);
        } catch (e) {
            setDisplay('Error');
        }
    };

    const clear = () => {
        setDisplay('0');
    };

    const clearAll = () => {
        setDisplay('0');
        setHistory([]);
    };

    const handleSendToGrid = () => {
        if (onSendToGrid) {
            onSendToGrid(display);
        }
    };

    return (
        <div className={styles.calculator}>
            <div className={styles.history} ref={historyRef}>
                {history.map((item, index) => (
                    <div key={index} className={styles.historyItem}>
                        <div className={styles.historyEq}>{item.eq} =</div>
                        <div className={styles.historyRes}>{item.res}</div>
                    </div>
                ))}
            </div>
            <div className={styles.display}>{display}</div>

            <div className={styles.scientificKeypad}>
                {/* Scientific Row 1 */}
                <button onClick={() => handleOperator('sin(')}>sin</button>
                <button onClick={() => handleOperator('cos(')}>cos</button>
                <button onClick={() => handleOperator('tan(')}>tan</button>
                <button onClick={() => handleOperator('sqrt(')}>√</button>

                {/* Scientific Row 2 */}
                <button onClick={() => handleOperator('(')}>(</button>
                <button onClick={() => handleOperator(')')}>)</button>
                <button onClick={() => handleOperator('^')}>^</button>
                <button onClick={() => handleOperator('pi')}>π</button>
            </div>

            <div className={styles.keypad}>
                <button onClick={clear} className={styles.clear}>C</button>
                <button onClick={clearAll} className={styles.clearAll} title="Clear History">AC</button>
                <button onClick={() => handleOperator('/')}>÷</button>
                <button onClick={() => handleOperator('*')}>×</button>

                <button onClick={() => handlePress('7')}>7</button>
                <button onClick={() => handlePress('8')}>8</button>
                <button onClick={() => handlePress('9')}>9</button>
                <button onClick={() => handleOperator('-')} className={styles.operator}>-</button>

                <button onClick={() => handlePress('4')}>4</button>
                <button onClick={() => handlePress('5')}>5</button>
                <button onClick={() => handlePress('6')}>6</button>
                <button onClick={() => handleOperator('+')} className={styles.plus}>+</button>

                <button onClick={() => handlePress('1')}>1</button>
                <button onClick={() => handlePress('2')}>2</button>
                <button onClick={() => handlePress('3')}>3</button>
                <button onClick={calculate} className={styles.equals}>=</button>

                <button onClick={() => handlePress('0')} className={styles.zero}>0</button>
                <button onClick={() => handlePress('.')}>.</button>
                <button onClick={handleSendToGrid} className={styles.send} title="Send to Grid">To Grid ➡</button>
            </div>
        </div>
    );
};

export default Calculator;
