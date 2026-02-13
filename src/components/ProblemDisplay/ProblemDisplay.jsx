import React, { useState } from 'react';
import styles from './ProblemDisplay.module.css';

const ProblemDisplay = ({ problemImage, problemText, onClose }) => {
    if (!problemImage && !problemText) return null;

    return (
        <div className={styles.problemDisplay}>
            <div className={styles.header}>
                <h4>Current Problem</h4>
                <button onClick={onClose} className={styles.closeBtn}>×</button>
            </div>
            <div className={styles.content}>
                {problemImage && (
                    <div className={styles.imageContainer}>
                        <img src={problemImage} alt="Math Problem" className={styles.problemImage} />
                    </div>
                )}
                {problemText && (
                    <div className={styles.textContainer}>
                        <p>{problemText}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProblemDisplay;
