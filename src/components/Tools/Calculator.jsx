import React, { useState } from 'react';
import styles from './Calculator.module.css';

const Calculator = () => {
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

    return (
        <div className={styles.calculator}>
            <div className={styles.display}>{display}</div>
            <div className={styles.keypad}>
                <button className={`${styles.button} ${styles.clear}`} onClick={clear}>C</button>
                <button className={styles.button} onClick={() => handlePress('/')}>/</button>
                <button className={styles.button} onClick={() => handlePress('*')}>×</button>
                <button className={styles.button} onClick={() => handlePress('-')}>-</button>

                <button className={styles.button} onClick={() => handlePress('7')}>7</button>
                <button className={styles.button} onClick={() => handlePress('8')}>8</button>
                <button className={styles.button} onClick={() => handlePress('9')}>9</button>
                <button className={`${styles.button} ${styles.operator}`} onClick={() => handlePress('+')}>+</button>

                <button className={styles.button} onClick={() => handlePress('4')}>4</button>
                <button className={styles.button} onClick={() => handlePress('5')}>5</button>
                <button className={styles.button} onClick={() => handlePress('6')}>6</button>
                <button className={styles.button} onClick={() => handlePress('.')}>.</button>

                <button className={styles.button} onClick={() => handlePress('1')}>1</button>
                <button className={styles.button} onClick={() => handlePress('2')}>2</button>
                <button className={styles.button} onClick={() => handlePress('3')}>3</button>
                <button className={`${styles.button} ${styles.equals}`} onClick={calculate}>=</button>

                <button className={`${styles.button}`} style={{ gridColumn: 'span 2' }} onClick={() => handlePress('0')}>0</button>
            </div>
        </div>
    );
};

export default Calculator;
