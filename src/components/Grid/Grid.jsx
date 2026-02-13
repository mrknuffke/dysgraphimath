import React, { useState, useEffect, useRef } from 'react';
import styles from './Grid.module.css';
import { generateAdditionProblem } from '../../utils/mathTemplates';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const DEFAULT_ROWS = 20;
const DEFAULT_COLS = 20;

const Grid = ({ incomingData, externalInput, onGridChange }) => {
    // Grid state: Map of "row,col" -> value
    const [gridData, setGridData] = useState({});
    const [cellStyles, setCellStyles] = useState({}); // Map of "row,col" -> { backgroundColor: string }
    const [activeCell, setActiveCell] = useState({ row: 0, col: 0 }); // Track active cell
    const [inputValue, setInputValue] = useState(''); // State for the global input box
    const [doubleSpacing, setDoubleSpacing] = useState(false); // Toggle for spacing

    // Handle external input (e.g. from Calculator)
    useEffect(() => {
        if (externalInput !== null) {
            const key = getCellKey(activeCell.row, activeCell.col);
            setGridData(prev => ({
                ...prev,
                [key]: externalInput
            }));
            // Optionally move to next cell?
        }
    }, [externalInput]);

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
    const mainInputRef = useRef(null); // Ref for global input

    // Focus active cell when it changes
    useEffect(() => {
        const key = getCellKey(activeCell.row, activeCell.col);
        if (cellRefs.current[key]) {
            cellRefs.current[key].focus();
        }
    }, [activeCell]);

    const handleGlobalInputKeyDown = (e) => {
        if (e.key === 'Enter') {
            // Smart Parsing: Group numbers/letters (2x, 12.5), separate operators
            // Regex matches: Alphanumeric+dots OR operators
            const tokens = inputValue.match(/([a-zA-Z0-9.]+|[+\-*/=()])/g) || [];

            const updates = {};
            let currentRow = activeCell.row;
            let currentCol = activeCell.col;

            tokens.forEach((token, index) => {
                if (currentCol < DEFAULT_COLS) {
                    updates[getCellKey(currentRow, currentCol)] = token;

                    // Move right
                    currentCol++;

                    // Double spacing: skip an extra cell
                    if (doubleSpacing) {
                        currentCol++;
                    }
                }
            });

            setGridData(prev => ({ ...prev, ...updates }));
            setInputValue(''); // Clear input

            // Move active cell to end of insertion
            setActiveCell({ row: currentRow, col: Math.min(DEFAULT_COLS - 1, currentCol) });
        }
    };

    const applyColor = (color) => {
        const key = getCellKey(activeCell.row, activeCell.col);
        setCellStyles(prev => ({
            ...prev,
            [key]: { ...prev[key], backgroundColor: color }
        }));
        setSelectedColor(color); // Update selected color for UI
        // Keep focus
        if (cellRefs.current[key]) cellRefs.current[key].focus();
    };

    const insertTenFrame = () => {
        // Create 2x5 grid starting at active cell
        const styles = {};
        for (let r = 0; r < 2; r++) {
            for (let c = 0; c < 5; c++) {
                const targetRow = activeCell.row + r;
                const targetCol = activeCell.col + c;
                if (targetRow < DEFAULT_ROWS && targetCol < DEFAULT_COLS) {
                    styles[getCellKey(targetRow, targetCol)] = {
                        backgroundColor: '#f8f9fa', // Light grey
                        border: '2px solid #333' // Thicker border
                    };
                }
            }
        }
        setCellStyles(prev => ({ ...prev, ...styles }));
    };

    const exportToPDF = async (blank = false) => {
        if (blank) {
            // Vector-based generation for perfect A4 printing
            const doc = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pageWidth = 210;
            const pageHeight = 297;
            const margin = 15;

            const contentWidth = pageWidth - (margin * 2);
            const contentHeight = pageHeight - (margin * 2);

            // Calculate cell size
            const cols = 20; // Standardize for A4
            const cellSize = contentWidth / cols;
            const rows = Math.floor(contentHeight / cellSize);

            // Draw Grid
            // We need to iterate cells to draw backgrounds too
            for (let r = 0; r < DEFAULT_ROWS; r++) {
                for (let c = 0; c < DEFAULT_COLS; c++) {
                    const x = margin + (c * cellSize);
                    const y = margin + (r * cellSize);
                    const key = getCellKey(r, c);
                    const style = cellStyles[key];

                    // Draw background if exists
                    if (style && style.backgroundColor) {
                        // Convert hex to rgb for jsPDF? jsPDF works with hex if passed correctly
                        doc.setFillColor(style.backgroundColor);
                        doc.rect(x, y, cellSize, cellSize, 'F');
                    }
                }
            }

            // Draw Lines over backgrounds
            doc.setLineWidth(0.1);
            doc.setDrawColor(200, 200, 200); // Light grey lines

            // Vertical lines
            for (let i = 0; i <= cols; i++) {
                const x = margin + (i * cellSize);
                doc.line(x, margin, x, margin + (rows * cellSize));
            }

            // Horizontal lines
            for (let i = 0; i <= rows; i++) {
                const y = margin + (i * cellSize);
                doc.line(margin, y, margin + (cols * cellSize), y);
            }

            // Outer Border (Black)
            doc.setLineWidth(0.5);
            doc.setDrawColor(0, 0, 0);
            doc.rect(margin, margin, cols * cellSize, rows * cellSize);

            // Header/Title (Optional)
            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text("DysgraphiMath Grid", margin, margin - 5);

            doc.save("blank-math-grid.pdf");
            return;
        }

        // Existing logic for Content Export (Screencap)
        if (!gridRef.current) return;
        try {
            const canvas = await html2canvas(gridRef.current);
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'landscape' });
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

        // Allow arrow navigation even if text is present, unless modifier key is held? 
        // Or specific condition. 
        // User wants "Standard spreadsheet-like behavior".
        // If editing (cursor inside), usually arrows move cursor. 
        // But for single-digit math cells, arrows should move cell.
        // Let's assume cells are mostly single char. If so, always move.
        // If multi-char, check boundaries.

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
                if (e.target.selectionStart === 0) { // If at start, move left
                    newCol = Math.max(0, col - 1);
                    moved = true;
                }
                break;
            case 'ArrowRight':
                if (e.target.selectionStart === e.target.value.length) { // If at end, move right
                    newCol = Math.min(DEFAULT_COLS - 1, col + 1);
                    moved = true;
                }
                break;
            case 'Enter':
                // Smart Parsing for direct cell input
                const currentVal = e.target.value;
                const tokens = currentVal.match(/([a-zA-Z0-9.]+|[+\-*/=()])/g) || [];

                if (tokens.length > 1) {
                    // Distribute tokens
                    const updates = {};
                    let currentRow = row;
                    let currentCol = col;

                    tokens.forEach((token) => {
                        if (currentCol < DEFAULT_COLS) {
                            updates[getCellKey(currentRow, currentCol)] = token;
                            currentCol++;
                            if (doubleSpacing) currentCol++;
                        }
                    });

                    setGridData(prev => ({ ...prev, ...updates }));

                    // Move to cell after insertion
                    newRow = row; // Stay on same row usually? Or move down? 
                    // User probably wants to move right after distribution? 
                    // Or standard Enter moves down.
                    // If we just distributed horizontally, moving down feels right for "next step".
                    // But let's stick to standard behavior (Down) but AFTER distribution.
                    // Actually, if we distributed, the cursor should probably update to the start of the next line 
                    // or just below the first cell.
                    newRow = Math.min(DEFAULT_ROWS - 1, row + 1);
                    moved = true;
                } else {
                    // Single token or empty: standard spreadsheet behavior (move down)
                    newRow = Math.min(DEFAULT_ROWS - 1, row + 1);
                    moved = true;
                }
                break;
            // Backspace/Delete functionality?
            default:
                return;
        }

        if (moved) {
            e.preventDefault(); // Prevent default cursor move if we change cell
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
                const style = cellStyles[key] || {};

                cells.push(
                    <input
                        key={key}
                        className={styles.cell}
                        value={val}
                        style={style}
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
                <div className={styles.inputBar}>
                    <input
                        ref={mainInputRef}
                        className={styles.mainInput}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleGlobalInputKeyDown}
                        placeholder="Type math here (e.g. 12 + 24)... Press Enter to insert"
                    />
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {/* Color Picker */}
                    <div style={{ display: 'flex', gap: '2px', alignItems: 'center', borderRight: '1px solid #ddd', paddingRight: '10px' }}>
                        {['#ffcccc', '#cce5ff', '#d4edda', '#fff3cd', 'white'].map(color => (
                            <button
                                key={color}
                                onClick={() => applyColor(color)}
                                style={{
                                    backgroundColor: color,
                                    width: '20px',
                                    height: '20px',
                                    padding: 0,
                                    border: '1px solid #ccc',
                                    borderRadius: '50%',
                                    cursor: 'pointer'
                                }}
                                title="Set Cell Color"
                            />
                        ))}
                    </div>

                    <button onClick={insertTenFrame} style={{ backgroundColor: '#6610f2' }}>Ten Frame</button>

                    <div style={{ width: '1px', background: '#ddd' }}></div>

                    <button onClick={() => setGridData(generateAdditionProblem(123, 45))}>
                        Load Example
                    </button>
                    <label style={{ display: 'flex', alignItems: 'center', fontSize: '0.9rem', gap: '5px', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={doubleSpacing}
                            onChange={(e) => setDoubleSpacing(e.target.checked)}
                        />
                        Double Space
                    </label>
                    <button onClick={() => { setGridData({}); setCellStyles({}); }}>Clear</button>
                    <button onClick={() => exportToPDF(false)} style={{ backgroundColor: '#28a745' }}>Save PDF</button>
                    <button onClick={() => exportToPDF(true)} style={{ backgroundColor: '#6c757d' }}>Print Blank</button>
                </div>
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
