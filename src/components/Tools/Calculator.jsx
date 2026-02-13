import React, { useState } from 'react';
import styles from './Calculator.module.css';

const Calculator = ({ onSendToGrid }) => {
    const [display, setDisplay] = useState('0');
    const [equation, setEquation] = useState('');

    const handlePress = (val) => {
        if (display === '0' && !isNaN(val)) {
            setDisplay(val);
        } else {
            setDisplay(display + val);
        }
    };

    const handleOperator = (op) => {
        setEquation(display + ' ' + op + ' ');
        setDisplay('0');
    };

    const calculate = () => {
        try {
            // eslint-disable-next-line no-eval
            const result = eval(equation + display);
            setDisplay(String(result));
            setEquation('');
        } catch (e) {
            setDisplay('Error');
        }
    };

    const clear = () => {
        setDisplay('0');
        setEquation('');
    };

    const handleSendToGrid = () => {
        if (onSendToGrid) {
            onSendToGrid(display);
        }
    };

    return (
        <div className={styles.calculator}>
            <div className={styles.display}>{display}</div>
            <div className={styles.keypad}>
                <button onClick={clear} className={styles.clear}>C</button>
                <button onClick={() => handleOperator('/')}>/</button>
                <button onClick={() => handleOperator('*')}>×</button>
                <button onClick={() => handleOperator('-')}>-</button>

                <button onClick={() => handlePress('7')}>7</button>
                <button onClick={() => handlePress('8')}>8</button>
                <button onClick={() => handlePress('9')}>9</button>
                <button onClick={() => handleOperator('+')} className={styles.plus}>+</button>

                <button onClick={() => handlePress('4')}>4</button>
                <button onClick={() => handlePress('5')}>5</button>
                <button onClick={() => handlePress('6')}>6</button>
                <button onClick={() => handlePress('.')}>.</button>

                <button onClick={() => handlePress('1')}>1</button>
                <button onClick={() => handlePress('2')}>2</button>
                <button onClick={() => handlePress('3')}>3</button>
                <button onClick={calculate} className={styles.equals}>=</button>

                <button onClick={() => handlePress('0')} className={styles.zero}>0</button>
                <button onClick={handleSendToGrid} className={styles.send} title="Send to Grid">To Grid ➡</button>
            </div>
        </div>
    );
};

export default Calculator;
