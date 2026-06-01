import { jsPDF } from "jspdf";
import { logger } from '../utils/logger';
import { registerPDFCustomFonts } from '../utils/pdfGenerator';

/**
 * Generates a compact session report PDF with a 2-column layout on A4.
 * Each problem shows its steps compactly, with problems clearly separated.
 *
 * @param {Array} sessionProblems - Array of { problem, steps, finalEquation, explanation }
 * @param {string} studentName - Student name (optional)
 * @param {string} topic - Topic name (optional)
 * @param {Object} visualSettings - Visual settings (optional)
 */
export const generateSessionPDF = (sessionProblems, studentName = "", topic = "", visualSettings = {}) => {
    if (!sessionProblems || sessionProblems.length === 0) {
        logger.warn("generateSessionPDF: No problems to include in the report.");
        return;
    }

    // Try to load settings from parameters or fall back to localStorage
    let currentSettings = { pdfFontFamily: 'helvetica', pdfThemeColor: 'blue', ...visualSettings };
    if (!visualSettings.pdfFontFamily || !visualSettings.pdfThemeColor) {
        try {
            const stored = localStorage.getItem('visualSettings');
            if (stored) {
                const parsed = JSON.parse(stored);
                currentSettings = { ...currentSettings, ...parsed };
            }
        } catch (e) {
            // Fallback silently
        }
    }

    const colorMap = {
        blue: { r: 51, g: 154, b: 240 },
        green: { r: 64, g: 192, b: 87 },
        slate: { r: 73, g: 80, b: 87 },
        black: { r: 0, g: 0, b: 0 }
    };

    const font = currentSettings.pdfFontFamily || "helvetica";
    const themeRGB = colorMap[currentSettings.pdfThemeColor || "blue"] || colorMap.blue;

    const doc = new jsPDF({ format: 'a4' });
    registerPDFCustomFonts(doc);
    const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
    const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
    const margin = 12;
    const colGap = 8;
    const colWidth = (pageWidth - margin * 2 - colGap) / 2;
    const name = studentName || "Student";
    const dateStr = new Date().toLocaleDateString();

    // Draw header on first page
    let headerHeight = 0;
    const drawHeader = () => {
        doc.setFontSize(16);
        doc.setTextColor(themeRGB.r, themeRGB.g, themeRGB.b);
        doc.setFont(font, "bold");
        doc.text("DysgraphiMath Session Report", pageWidth / 2, margin + 6, { align: "center" });

        if (topic) {
            doc.setFontSize(11);
            doc.setTextColor(80);
            doc.setFont(font, "normal");
            doc.text(topic, pageWidth / 2, margin + 13, { align: "center" });
        }

        const infoY = topic ? margin + 19 : margin + 14;
        doc.setFontSize(9);
        doc.setTextColor(100);
        doc.setFont(font, "normal");
        doc.text(`Student: ${name}`, margin, infoY);
        doc.text(`Date: ${dateStr}`, pageWidth - margin, infoY, { align: "right" });
        doc.text(`Problems: ${sessionProblems.length}`, pageWidth / 2, infoY, { align: "center" });

        doc.setDrawColor(200);
        doc.setLineWidth(0.3);
        doc.line(margin, infoY + 4, pageWidth - margin, infoY + 4);

        headerHeight = infoY + 8;
    };

    drawHeader();

    // Track current position in 2-column layout
    let col = 0; // 0 = left, 1 = right
    let yLeft = headerHeight;
    let yRight = headerHeight;

    const getX = (colIdx) => margin + colIdx * (colWidth + colGap);

    const newPage = () => {
        doc.addPage('a4');
        yLeft = margin + 4;
        yRight = margin + 4;
        col = 0;
    };

    // Render each problem compactly
    sessionProblems.forEach((item, index) => {
        const { problem, steps = [], finalEquation, explanation } = item;

        // Pick the column with more remaining space
        col = yLeft <= yRight ? 0 : 1;
        let y = col === 0 ? yLeft : yRight;

        // Check if we need a new page
        if (y + 30 > pageHeight - 15) {
            // Try other column
            const otherCol = col === 0 ? 1 : 0;
            const otherY = otherCol === 0 ? yLeft : yRight;
            if (otherY + 30 <= pageHeight - 15) {
                col = otherCol;
                y = otherY;
            } else {
                newPage();
                col = 0;
                y = yLeft;
            }
        }

        const x = getX(col);

        // Problem header box
        doc.setFillColor(245, 247, 250);
        doc.roundedRect(x, y, colWidth, 10, 2, 2, 'F');

        doc.setFontSize(9);
        doc.setFont(font, "bold");
        doc.setTextColor(themeRGB.r, themeRGB.g, themeRGB.b);
        doc.text(`#${index + 1}`, x + 3, y + 6.5);

        doc.setFontSize(8);
        doc.setTextColor(60);
        const topicText = problem.subtopic || problem.topic || "Problem";
        doc.text(topicText, x + 12, y + 6.5);

        // Status badge
        const isSolved = finalEquation && /^[a-zA-Z]\s*=\s*-?\d/.test(finalEquation.replace(/\s+/g, ' '));
        const hasWork = steps && steps.length > 0;
        if (isSolved) {
            doc.setTextColor(64, 192, 87);
            doc.setFontSize(7);
            doc.text("SOLVED", x + colWidth - 3, y + 6.5, { align: "right" });
        } else if (hasWork) {
            doc.setTextColor(245, 158, 11);
            doc.setFontSize(7);
            doc.text("IN PROGRESS", x + colWidth - 3, y + 6.5, { align: "right" });
        } else {
            doc.setTextColor(150);
            doc.setFontSize(7);
            doc.text("NOT STARTED", x + colWidth - 3, y + 6.5, { align: "right" });
        }

        y += 12;

        // Starting equation
        doc.setFont("courier", "bold");
        doc.setFontSize(9);
        doc.setTextColor(0);
        const startEq = problem.initialEquation || "";
        const startLines = doc.splitTextToSize(startEq, colWidth - 6);
        startLines.forEach(line => {
            if (y > pageHeight - 15) { newPage(); y = yLeft; }
            doc.text(line, x + 3, y);
            y += 4;
        });
        y += 1;

        // Steps - compact
        if (steps.length > 0) {
            doc.setFont(font, "normal");
            doc.setFontSize(7.5);

            steps.forEach((step, sIdx) => {
                if (y > pageHeight - 15) { newPage(); y = yLeft; }

                // Step description
                doc.setTextColor(100);
                const desc = `${sIdx + 1}. ${step.description || step.operation || "Step"}`;
                const descLines = doc.splitTextToSize(desc, colWidth - 10);
                descLines.forEach(dl => {
                    doc.text(dl, x + 5, y);
                    y += 3.2;
                });

                // Step equation
                doc.setFont("courier", "bold");
                doc.setTextColor(0);
                doc.setFontSize(8);
                const eq = step.equation || "";
                const eqLines = doc.splitTextToSize(eq, colWidth - 10);
                eqLines.forEach(el => {
                    doc.text(el, x + 7, y);
                    y += 3.5;
                });
                doc.setFont(font, "normal");
                doc.setFontSize(7.5);
                y += 0.5;

                // Scratch space box if enabled
                if (currentSettings.showScratchSpace) {
                    if (y > pageHeight - 20) { newPage(); y = yLeft; }
                    const scratchHeight = 15; // mm
                    doc.setDrawColor(200);
                    doc.setFillColor(250, 250, 250);
                    doc.rect(x + 5, y, colWidth - 10, scratchHeight, 'FD');
                    doc.setFontSize(6);
                    doc.setTextColor(150);
                    doc.text("Scratch Work:", x + 7, y + 2);
                    y += scratchHeight + 1;
                }
            });
        }

        // Final answer
        if (finalEquation) {
            if (y > pageHeight - 15) { newPage(); y = yLeft; }
            doc.setFont(font, "bold");
            doc.setFontSize(8.5);
            doc.setTextColor(64, 192, 87);
            doc.text(`Result: ${finalEquation}`, x + 3, y);
            y += 4;
        }

        // Explanation if present
        if (explanation) {
            doc.setFont(font, "italic");
            doc.setFontSize(7);
            doc.setTextColor(80);
            const expLines = doc.splitTextToSize(`"${explanation}"`, colWidth - 10);
            expLines.forEach(el => {
                if (y > pageHeight - 15) { newPage(); y = yLeft; }
                doc.text(el, x + 5, y);
                y += 3;
            });
            y += 1;
        }

        // Bottom separator
        y += 2;
        doc.setDrawColor(220);
        doc.setLineWidth(0.2);
        doc.line(x, y, x + colWidth, y);
        y += 4;

        // Update column position
        if (col === 0) yLeft = y; else yRight = y;
    });

    // Footer on last page
    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.setFont(font, "normal");
    doc.text("Generated by DysgraphiMath", pageWidth / 2, pageHeight - 5, { align: "center" });

    const topicPart = topic ? '_' + topic.replace(/\s+/g, '_') : '';
    doc.save(`DysgraphiMath_Session_${name.replace(/\s+/g, '_')}${topicPart}_${new Date().toISOString().slice(0, 10)}.pdf`);
};
