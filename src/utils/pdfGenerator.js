import jsPDF from 'jspdf';


/**
 * Generates a PDF of the current problem and its solution steps.
 * @param {Object} problem - The problem object.
 * @param {Array} steps - Array of steps taken.
 * @param {string} finalEquation - The final result.
 */
export const generateSolutionPDF = (problem, steps, finalEquation) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(51, 154, 240); // Accent blue
    doc.text("DysgraphiMath Solution", pageWidth / 2, yPos, { align: "center" });
    yPos += 15;

    // Problem Details
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Topic: ${problem.topic} / ${problem.subtopic}`, 20, yPos);
    yPos += 10;
    doc.setFontSize(14);
    doc.text(`Problem: ${problem.problemText}`, 20, yPos);
    yPos += 10;

    // Initial Equation
    doc.setFont("courier", "bold");
    doc.setFontSize(16);
    doc.text(`Initial: ${problem.initialEquation}`, 20, yPos);
    yPos += 20;

    // Steps
    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.text("Steps Taken:", 20, yPos);
    yPos += 10;

    steps.forEach((step, index) => {
        // Check for page break
        if (yPos > 270) {
            doc.addPage();
            yPos = 20;
        }

        doc.setFontSize(12);
        doc.setTextColor(100);
        doc.text(`${index + 1}. ${step.description}`, 20, yPos);
        yPos += 7;

        doc.setFont("courier", "bold");
        doc.setTextColor(0);
        doc.setFontSize(14);
        doc.text(`   ${step.equation}`, 25, yPos);
        yPos += 15;
    });

    // Final Result
    yPos += 5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(64, 192, 87); // Success green
    doc.text(`Final Answer: ${finalEquation}`, 20, yPos);

    // Footer
    const today = new Date().toLocaleDateString();
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(`Generated on ${today} by DysgraphiMath`, pageWidth / 2, 285, { align: "center" });

    doc.save(`DysgraphiMath_Solution_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * Generates a printable blank grid PDF.
 */
export const generateBlankGridPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(18);
    doc.text("Math Work Grid", pageWidth / 2, 15, { align: "center" });

    // Draw Grid
    const startX = 20;
    const startY = 30;
    const boxSize = 10;
    const rows = 22;
    const cols = 15;

    doc.setDrawColor(200); // Light gray
    doc.setLineWidth(0.1);

    for (let i = 0; i <= rows; i++) {
        doc.line(startX, startY + (i * boxSize), startX + (cols * boxSize), startY + (i * boxSize));
    }

    for (let j = 0; j <= cols; j++) {
        doc.line(startX + (j * boxSize), startY, startX + (j * boxSize), startY + (rows * boxSize));
    }

    doc.save("dysgraphimath_blank_grid.pdf");
};

/**
 * Generates a cumulative PDF for the entire session.
 * @param {Array} problems - Array of { problem, steps, finalEquation } objects.
 * @param {string} studentName - Name of the student (optional).
 */
export const generateSessionPDF = (problems, studentName, topic = '') => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;

    // Session Header
    doc.setFontSize(22);
    doc.setTextColor(51, 154, 240); // Accent blue
    doc.text("DysgraphiMath Session Report", pageWidth / 2, yPos, { align: "center" });
    yPos += 10;

    if (topic) {
        doc.setFontSize(13);
        doc.setTextColor(80);
        doc.text(topic, pageWidth / 2, yPos, { align: 'center' });
        yPos += 8;
    }
    yPos += 2;

    if (studentName) {
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.text(`Student: ${studentName}`, 20, yPos);
        yPos += 10;
    }

    const today = new Date().toLocaleString();
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Date: ${today}`, 20, yPos);
    yPos += 20;

    doc.setDrawColor(200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 10;

    // Iterate through all problems
    problems.forEach((item, index) => {
        const { problem, steps, finalEquation, explanation } = item;

        // Check space for header
        if (yPos > 250) {
            doc.addPage();
            yPos = 20;
        }

        // Problem Header
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(`Problem ${index + 1}: ${problem.subtopic || problem.topic}`, 20, yPos);
        yPos += 10;

        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        doc.text(problem.problemText, 20, yPos);
        yPos += 8;

        doc.setFont("courier", "bold");
        doc.text(`Start: ${problem.initialEquation}`, 20, yPos);
        yPos += 12;

        // Steps
        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        doc.setTextColor(60);

        steps.forEach((step, stepIndex) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(`${stepIndex + 1}. ${step.description}`, 25, yPos);
            yPos += 6;

            doc.setFont("courier", "bold");
            doc.text(`   ${step.equation}`, 30, yPos);
            doc.setFont("helvetica", "normal");
            yPos += 8;
        });

        // Final Answer
        if (yPos > 270) {
            doc.addPage();
            yPos = 20;
        }
        yPos += 5;
        doc.setFont("helvetica", "bold");
        doc.setTextColor(64, 192, 87); // Success green
        doc.text(`Result: ${finalEquation}`, 20, yPos);

        yPos += 15;

        // Render Explanation if present
        if (explanation) {
            if (yPos > 260) {
                doc.addPage();
                yPos = 20;
            }
            doc.setFont("helvetica", "italic");
            doc.setTextColor(50);
            doc.setFontSize(11);
            doc.text("Student Explanation:", 20, yPos);
            yPos += 6;

            doc.setFont("helvetica", "normal");
            doc.setTextColor(0);
            const splitText = doc.splitTextToSize(explanation, pageWidth - 40);
            doc.text(splitText, 25, yPos);
            yPos += (splitText.length * 6) + 10;
        }

        // Separator logic
        doc.setDrawColor(220);
        doc.setLineWidth(0.5);
        if (yPos < 260) {
            doc.line(20, yPos, pageWidth - 20, yPos);
            yPos += 15;
        } else {
            doc.addPage();
            yPos = 20;
        }
        doc.setTextColor(0); // Reset color
    });

    // Footer
    const footerText = `Total Problems Solved: ${problems.length}`;
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(footerText, pageWidth / 2, 285, { align: "center" });

    const namePart = studentName ? studentName.replace(/\s+/g, '_') : 'Report';
    const topicPart = topic ? '_' + topic.replace(/\s+/g, '_') : '';
    doc.save(`DysgraphiMath_Session_${namePart}${topicPart}_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * Generates a PDF of cleaned-up student work.
 * @param {string} cleanedText - The cleaned digital text
 * @param {string} studentName - Student name (optional)
 */
export const generateCleanupPDF = (cleanedText, studentName = '', topic = '', imageDataUrl = null) => {
    // Landscape A4 gives two comfortable columns
    const doc = new jsPDF({ orientation: 'landscape' });
    const pageW = doc.internal.pageSize.getWidth();  // 297mm
    const pageH = doc.internal.pageSize.getHeight(); // 210mm
    const margin = 12;
    const colGap = 8;

    // ── Header ────────────────────────────────────────────────────────────────
    let headerY = margin;
    doc.setFontSize(16);
    doc.setTextColor(51, 154, 240);
    doc.text('DysgraphiMath – Work Cleanup', pageW / 2, headerY, { align: 'center' });
    headerY += 7;

    if (topic) {
        doc.setFontSize(11);
        doc.setTextColor(80);
        doc.text(topic, pageW / 2, headerY, { align: 'center' });
        headerY += 5;
    }

    const metaParts = [];
    if (studentName) metaParts.push(`Student: ${studentName}`);
    metaParts.push(`Date: ${new Date().toLocaleDateString()}`);
    doc.setFontSize(9);
    doc.setTextColor(130);
    doc.text(metaParts.join('   |   '), pageW / 2, headerY, { align: 'center' });
    headerY += 5;

    // Divider
    doc.setDrawColor(200);
    doc.setLineWidth(0.4);
    doc.line(margin, headerY, pageW - margin, headerY);
    headerY += 4;

    // ── Column layout ─────────────────────────────────────────────────────────
    const contentH = pageH - headerY - margin - 8; // leave footer room

    if (imageDataUrl) {
        // Two columns: image left (45%), text right (55%)
        const imgColW = (pageW - margin * 2 - colGap) * 0.45;
        const txtColX = margin + imgColW + colGap;
        const txtColW = pageW - txtColX - margin;

        // Left: image
        try {
            doc.addImage(imageDataUrl, margin, headerY, imgColW, contentH, undefined, 'FAST');
        } catch (e) {
            // If image fails, just leave the column blank with a label
            doc.setFontSize(9);
            doc.setTextColor(180);
            doc.text('[Original image not available]', margin + imgColW / 2, headerY + contentH / 2, { align: 'center' });
        }

        // Column separator
        doc.setDrawColor(220);
        doc.setLineWidth(0.3);
        doc.line(margin + imgColW + colGap / 2, headerY, margin + imgColW + colGap / 2, headerY + contentH);

        // Right: cleaned text
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.setFont('helvetica', 'normal');
        const lineH = 5.5;
        const splitText = doc.splitTextToSize(cleanedText, txtColW);
        let yPos = headerY;
        splitText.forEach((line) => {
            if (yPos + lineH > headerY + contentH) {
                doc.addPage({ orientation: 'landscape' });
                // Repeat column header line on new page
                doc.setDrawColor(200);
                doc.setLineWidth(0.3);
                doc.line(margin + imgColW + colGap / 2, margin, margin + imgColW + colGap / 2, pageH - margin - 8);
                yPos = margin;
            }
            doc.text(line, txtColX, yPos);
            yPos += lineH;
        });
    } else {
        // No image — full-width text only
        doc.setFontSize(11);
        doc.setTextColor(0);
        doc.setFont('helvetica', 'normal');
        const lineH = 6;
        const splitText = doc.splitTextToSize(cleanedText, pageW - margin * 2);
        let yPos = headerY;
        splitText.forEach((line) => {
            if (yPos + lineH > pageH - margin - 8) {
                doc.addPage({ orientation: 'landscape' });
                yPos = margin;
            }
            doc.text(line, margin, yPos);
            yPos += lineH;
        });
    }

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(170);
    doc.text('Generated by DysgraphiMath', pageW / 2, pageH - 5, { align: 'center' });

    const namePart = studentName ? studentName.replace(/\s+/g, '_') + '_' : '';
    const topicPart = topic ? topic.replace(/\s+/g, '_') + '_' : '';
    doc.save(`DysgraphiMath_Cleanup_${namePart}${topicPart}${new Date().toISOString().slice(0, 10)}.pdf`);
};


// Paper dimensions in mm (jsPDF uses mm by default)
const PAPER_SIZES = {
    a4: { width: 210, height: 297, label: 'A4' },
    a3: { width: 297, height: 420, label: 'A3' },
};

/**
 * Draws a grid or dot pattern on the current page of a jsPDF doc.
 * @param {jsPDF} doc
 * @param {number} startY - Y position to start the grid
 * @param {number} endY - Y position to end the grid
 * @param {string} gridStyle - 'boxes' or 'dots'
 * @param {number} cellSize - Size of each grid cell in mm
 * @param {Object} paper - Paper dimensions {width, height}
 */
function drawGrid(doc, startY, endY, gridStyle, cellSize, paper) {
    const margin = 8;
    const gridWidth = paper.width - margin * 2;
    const gridHeight = endY - startY;
    const cols = Math.floor(gridWidth / cellSize);
    const rows = Math.floor(gridHeight / cellSize);
    // Center the grid horizontally
    const offsetX = margin + (gridWidth - cols * cellSize) / 2;

    if (gridStyle === 'dots') {
        doc.setFillColor(180);
        for (let r = 0; r <= rows; r++) {
            for (let c = 0; c <= cols; c++) {
                doc.circle(offsetX + c * cellSize, startY + r * cellSize, 0.4, 'F');
            }
        }
    } else {
        // boxes (lines)
        doc.setDrawColor(200);
        doc.setLineWidth(0.15);
        for (let r = 0; r <= rows; r++) {
            doc.line(offsetX, startY + r * cellSize, offsetX + cols * cellSize, startY + r * cellSize);
        }
        for (let c = 0; c <= cols; c++) {
            doc.line(offsetX + c * cellSize, startY, offsetX + c * cellSize, startY + rows * cellSize);
        }
    }
}

/**
 * Generates blank grid/dot paper PDF.
 * @param {Object} options
 * @param {string} options.paperSize - 'a4' or 'a3'
 * @param {string} options.gridStyle - 'boxes' or 'dots'
 * @param {number} options.cellSize - Cell size in mm (default 8)
 * @param {number} options.pages - Number of pages (default 1)
 * @param {string} options.studentName - Student name (optional)
 */
export const generateGridPaperPDF = ({ paperSize = 'a4', gridStyle = 'boxes', cellSize = 8, pages = 1, studentName = '', topic = '' } = {}) => {
    const paper = PAPER_SIZES[paperSize];
    const format = paperSize === 'a3' ? 'a3' : 'a4';
    const doc = new jsPDF({ format });

    for (let p = 0; p < pages; p++) {
        if (p > 0) doc.addPage(format);

        let headerY = 12;
        if (studentName || topic) {
            doc.setFontSize(10);
            doc.setTextColor(150);
            doc.text(studentName || '', 10, headerY);
            doc.text(`Date: _______________`, paper.width - 10, headerY, { align: 'right' });
            if (topic) {
                doc.text(topic, paper.width / 2, headerY, { align: 'center' });
            }
            headerY += 6;
        }

        drawGrid(doc, headerY + 2, paper.height - 8, gridStyle, cellSize, paper);
    }

    const namePart = studentName ? studentName.replace(/\s+/g, '_') + '_' : '';
    const topicPart = topic ? topic.replace(/\s+/g, '_') + '_' : '';
    doc.save(`DysgraphiMath_Grid_${namePart}${topicPart}${paperSize.toUpperCase()}_${gridStyle}_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * Generates a worksheet PDF with extracted problems — one problem per page with grid below.
 * @param {Object} options
 * @param {Array<string>} options.problems - Array of problem text strings
 * @param {string} options.paperSize - 'a4' or 'a3'
 * @param {string} options.gridStyle - 'boxes' or 'dots'
 * @param {number} options.cellSize - Cell size in mm
 * @param {string} options.studentName - Student name (optional)
 */
export const generateWorksheetPDF = ({ problems, paperSize = 'a4', gridStyle = 'boxes', cellSize = 8, studentName = '', topic = '' } = {}) => {
    const paper = PAPER_SIZES[paperSize];
    const format = paperSize === 'a3' ? 'a3' : 'a4';
    const doc = new jsPDF({ format });
    const pageWidth = paper.width;

    problems.forEach((problemText, index) => {
        if (index > 0) doc.addPage(format);

        let yPos = 12;

        // Header row: name, topic, and date
        if (studentName || topic) {
            doc.setFontSize(10);
            doc.setTextColor(150);
            doc.text(studentName || '', 10, yPos);
            doc.text(`Date: _______________`, pageWidth - 10, yPos, { align: 'right' });
            if (topic) {
                doc.text(topic, pageWidth / 2, yPos, { align: 'center' });
            }
            yPos += 8;
        }

        // Problem number and text
        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.setFont('helvetica', 'bold');
        doc.text(`Problem ${index + 1}`, 10, yPos);
        yPos += 8;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);
        const splitProblem = doc.splitTextToSize(problemText, pageWidth - 20);
        splitProblem.forEach((line) => {
            doc.text(line, 10, yPos);
            yPos += 6;
        });

        yPos += 4;

        // Separator line
        doc.setDrawColor(200);
        doc.setLineWidth(0.3);
        doc.line(10, yPos, pageWidth - 10, yPos);
        yPos += 6;

        // Grid below
        drawGrid(doc, yPos, paper.height - 8, gridStyle, cellSize, paper);
    });

    const namePart = studentName ? studentName.replace(/\s+/g, '_') + '_' : '';
    const topicPart = topic ? topic.replace(/\s+/g, '_') + '_' : '';
    doc.save(`DysgraphiMath_Worksheet_${namePart}${topicPart}${new Date().toISOString().slice(0, 10)}.pdf`);
};

