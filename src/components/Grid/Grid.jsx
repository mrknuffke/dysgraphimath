import React, { useState, useEffect, useRef } from 'react';
import styles from './Grid.module.css';
import { generateAdditionProblem } from '../../utils/mathTemplates';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const DEFAULT_ROWS = 20;
const DEFAULT_COLS = 20;

const Grid = ({ incomingData, onGridChange }) => {
    // Grid state: Map of "row,col" -> value
    const [gridData, setGridData] = useState({});

    // Notify parent of changes
    useEffect(() => {
        if (onGridChange) {
            onGridChange(gridData);
        }
    }, [gridData, onGridChange]);

    useEffect(() => {
        if (incomingData && Object.keys(incomingData).length > 0) {
            setGridData(prev => ({ ...prev, ...incomingData }));
        }
    }, [incomingData]);

    // Focus management
    const cellRefs = useRef({});
    const gridRef = useRef(null);

    const exportToPDF = async () => {
        if (!gridRef.current) return;

        try {
            const canvas = await html2canvas(gridRef.current);
            const imgData = canvas.toDataURL('image/png');

            const pdf = new jsPDF({
                orientation: 'landscape',
            });

            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save("math-work.pdf");
        } catch (err) {
            console.error("Export failed", err);
        }
    };

    const getCellKey = (row, col) => `${row},${col}`;

    const handleKeyDown = (e, row, col) => {
        // Navigation keys
        let newRow = row;
        let newCol = col;
        let moved = false;

        switch (e.key) {
            case 'ArrowUp':
                newRow = Math.max(0, row - 1);
                moved = true;
                break;
            case 'ArrowDown':
                newRow = Math.min(DEFAULT_ROWS - 1, row + 1);
                moved = true;
                break;
            case 'ArrowLeft':
                // Check if cursor is at start of input
                if (e.target.selectionStart === 0 && e.target.selectionEnd === 0) {
                    newCol = Math.max(0, col - 1);
                    moved = true;
                }
                break;
            case 'ArrowRight':
                // Check if cursor is at end of input
                if (e.target.selectionStart === e.target.value.length) {
                    newCol = Math.min(DEFAULT_COLS - 1, col + 1);
                    moved = true;
                }
                break;
            case 'Enter':
                newRow = Math.min(DEFAULT_ROWS - 1, row + 1);
                moved = true;
                break;
            default:
                return;
        }

        if (moved) {
            e.preventDefault();
            setActiveCell({ row: newRow, col: newCol });
        }
    };

    const handleChange = (e, row, col) => {
        const val = e.target.value;
        // Allow numbers, some operators, and decimals. 
        // We can be permissive here and validate later or strict now.
        // For now, allow anything but maybe styling changes based on content.
        setGridData(prev => ({
            ...prev,
            [getCellKey(row, col)]: val
        }));
    };

    const renderCells = () => {
        const cells = [];
        for (let r = 0; r < DEFAULT_ROWS; r++) {
            for (let c = 0; c < DEFAULT_COLS; c++) {
                const key = getCellKey(r, c);
                const val = gridData[key] || '';

                cells.push(
                    <input
                        key={key}
                        className={styles.cell}
                        value={val}
                        onChange={(e) => handleChange(e, r, c)}
                        onKeyDown={(e) => handleKeyDown(e, r, c)}
                        ref={el => cellRefs.current[key] = el}
                        placeholder=""
                        autoComplete="off"
                    />
                );
            }
        }
        return cells;
    };

    return (
        <div className={styles.container}>
            <div className={styles.toolbar}>
                <button onClick={() => setGridData(generateAdditionProblem(123, 45))}>
                    Load 123 + 45
                </button>
                <button onClick={() => setGridData({})}>Clear</button>
                <button onClick={exportToPDF} style={{ backgroundColor: '#28a745' }}>Export PDF</button>
            </div>
            <div
                className={styles.gridContainer}
                ref={gridRef}
                style={{
                    '--cols': DEFAULT_COLS,
                    '--rows': DEFAULT_ROWS
                }}
            >
                {renderCells()}
            </div>
        </div>
    );
};

export default Grid;
