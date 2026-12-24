import jsPDF from 'jspdf';
import { openDyslexicRegular, openDyslexicBold } from './openDyslexicBase64';

/**
 * Registers custom fonts (OpenDyslexic Regular and Bold) to a jsPDF instance.
 * 
 * @param {jsPDF} doc The jsPDF instance
 */
export const registerPDFCustomFonts = (doc) => {
    try {
        // Add OpenDyslexic Regular
        doc.addFileToVFS('OpenDyslexic.ttf', openDyslexicRegular);
        doc.addFont('OpenDyslexic.ttf', 'opendyslexic', 'normal');
        
        // Add OpenDyslexic Bold
        doc.addFileToVFS('OpenDyslexic-Bold.ttf', openDyslexicBold);
        doc.addFont('OpenDyslexic-Bold.ttf', 'opendyslexic', 'bold');
    } catch (e) {
        // Ignore if registration fails
    }
};

/**
 * Reads customized PDF configurations from localStorage,
 * mapping selected options to standard jsPDF fonts and RGB colors.
 * 
 * @returns {Object} { pdfFontFamily, themeRGB }
 */
const getPDFCustomSettings = () => {
    let settings = { pdfFontFamily: 'helvetica', pdfThemeColor: 'blue' };
    try {
        const stored = localStorage.getItem('visualSettings');
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.pdfFontFamily) settings.pdfFontFamily = parsed.pdfFontFamily;
            if (parsed.pdfThemeColor) settings.pdfThemeColor = parsed.pdfThemeColor;
        }
    } catch (e) {
        // Fallback silently in non-browser environments if any
    }

    const colorMap = {
        blue: { r: 51, g: 154, b: 240 },
        green: { r: 64, g: 192, b: 87 },
        slate: { r: 73, g: 80, b: 87 },
        black: { r: 0, g: 0, b: 0 }
    };

    settings.themeRGB = colorMap[settings.pdfThemeColor] || colorMap.blue;
    return settings;
};

/** Draws an image as large as fits in the box, without stretching it. */
const addFittedImage = (doc, dataUrl, x, y, maxW, maxH) => {
    const { width, height } = doc.getImageProperties(dataUrl);
    const scale = Math.min(maxW / width, maxH / height);
    doc.addImage(dataUrl, x, y, width * scale, height * scale, undefined, 'FAST');
};

export const generateCleanupPDF = (cleanedText, studentName = '', topic = '', imageDataUrl = null) => {
    const { pdfFontFamily, themeRGB } = getPDFCustomSettings();

    // Landscape A4 gives two comfortable columns
    const doc = new jsPDF({ orientation: 'landscape' });
    registerPDFCustomFonts(doc);
    const pageW = doc.internal.pageSize.getWidth();  // 297mm
    const pageH = doc.internal.pageSize.getHeight(); // 210mm
    const margin = 12;
    const colGap = 8;

    // ── Header ────────────────────────────────────────────────────────────────
    let headerY = margin;
    doc.setFontSize(16);
    doc.setFont(pdfFontFamily, 'bold');
    doc.setTextColor(themeRGB.r, themeRGB.g, themeRGB.b);
    doc.text('DysgraphiMath – Work Cleanup', pageW / 2, headerY, { align: 'center' });
    headerY += 7;

    if (topic) {
        doc.setFontSize(11);
        doc.setFont(pdfFontFamily, 'normal');
        doc.setTextColor(80);
        doc.text(topic, pageW / 2, headerY, { align: 'center' });
        headerY += 5;
    }

    const metaParts = [];
    if (studentName) metaParts.push(`Student: ${studentName}`);
    metaParts.push(`Date: ${new Date().toLocaleDateString()}`);
    doc.setFontSize(9);
    doc.setFont(pdfFontFamily, 'normal');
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
            addFittedImage(doc, imageDataUrl, margin, headerY, imgColW, contentH);
        } catch (e) {
            // If image fails, just leave the column blank with a label
            doc.setFontSize(9);
            doc.setFont(pdfFontFamily, 'normal');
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
        doc.setFont(pdfFontFamily, 'normal');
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
            doc.setFont(pdfFontFamily, 'normal');
            doc.text(line, txtColX, yPos);
            yPos += lineH;
        });
    } else {
        // No image — full-width text only
        doc.setFontSize(11);
        doc.setTextColor(0);
        doc.setFont(pdfFontFamily, 'normal');
        const lineH = 6;
        const splitText = doc.splitTextToSize(cleanedText, pageW - margin * 2);
        let yPos = headerY;
        splitText.forEach((line) => {
            if (yPos + lineH > pageH - margin - 8) {
                doc.addPage({ orientation: 'landscape' });
                yPos = margin;
            }
            doc.setFont(pdfFontFamily, 'normal');
            doc.text(line, margin, yPos);
            yPos += lineH;
        });
    }

    // Footer
    doc.setFontSize(8);
    doc.setFont(pdfFontFamily, 'normal');
    doc.setTextColor(170);
    doc.text('Generated by DysgraphiMath', pageW / 2, pageH - 5, { align: 'center' });

    const namePart = studentName ? studentName.replace(/\s+/g, '_') + '_' : '';
    const topicPart = topic ? topic.replace(/\s+/g, '_') + '_' : '';
    doc.save(`DysgraphiMath_Cleanup_${namePart}${topicPart}${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const generateCleanupBatchPDF = (pages, studentName = '', topic = '') => {
    if (!pages || pages.length === 0) return;
    const { pdfFontFamily, themeRGB } = getPDFCustomSettings();

    // Landscape A4 gives two comfortable columns
    const doc = new jsPDF({ orientation: 'landscape' });
    registerPDFCustomFonts(doc);
    const pageW = doc.internal.pageSize.getWidth();  // 297mm
    const pageH = doc.internal.pageSize.getHeight(); // 210mm
    const margin = 12;
    const colGap = 8;

    pages.forEach((page, index) => {
        if (index > 0) doc.addPage({ orientation: 'landscape' });

        const { cleanedText, imageDataUrl } = page;

        // ── Header ────────────────────────────────────────────────────────────────
        let headerY = margin;
        doc.setFontSize(16);
        doc.setFont(pdfFontFamily, 'bold');
        doc.setTextColor(themeRGB.r, themeRGB.g, themeRGB.b);
        doc.text(`DysgraphiMath – Work Cleanup (Page ${index + 1} of ${pages.length})`, pageW / 2, headerY, { align: 'center' });
        headerY += 7;

        if (topic) {
            doc.setFontSize(11);
            doc.setFont(pdfFontFamily, 'normal');
            doc.setTextColor(80);
            doc.text(topic, pageW / 2, headerY, { align: 'center' });
            headerY += 5;
        }

        const metaParts = [];
        if (studentName) metaParts.push(`Student: ${studentName}`);
        metaParts.push(`Date: ${new Date().toLocaleDateString()}`);
        doc.setFontSize(9);
        doc.setFont(pdfFontFamily, 'normal');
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
                addFittedImage(doc, imageDataUrl, margin, headerY, imgColW, contentH);
            } catch (e) {
                // If image fails, just leave the column blank with a label
                doc.setFontSize(9);
                doc.setFont(pdfFontFamily, 'normal');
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
            doc.setFont(pdfFontFamily, 'normal');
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
                doc.setFont(pdfFontFamily, 'normal');
                doc.text(line, txtColX, yPos);
                yPos += lineH;
            });
        } else {
            // No image — full-width text only
            doc.setFontSize(11);
            doc.setTextColor(0);
            doc.setFont(pdfFontFamily, 'normal');
            const lineH = 6;
            const splitText = doc.splitTextToSize(cleanedText, pageW - margin * 2);
            let yPos = headerY;
            splitText.forEach((line) => {
                if (yPos + lineH > pageH - margin - 8) {
                    doc.addPage({ orientation: 'landscape' });
                    yPos = margin;
                }
                doc.setFont(pdfFontFamily, 'normal');
                doc.text(line, margin, yPos);
                yPos += lineH;
            });
        }

        // Footer
        doc.setFontSize(8);
        doc.setFont(pdfFontFamily, 'normal');
        doc.setTextColor(170);
        doc.text('Generated by DysgraphiMath', pageW / 2, pageH - 5, { align: 'center' });
    });

    const namePart = studentName ? studentName.replace(/\s+/g, '_') + '_' : '';
    const topicPart = topic ? topic.replace(/\s+/g, '_') + '_' : '';
    doc.save(`DysgraphiMath_Cleanup_Batch_${namePart}${topicPart}${new Date().toISOString().slice(0, 10)}.pdf`);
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
    const { pdfFontFamily, themeRGB } = getPDFCustomSettings();
    const paper = PAPER_SIZES[paperSize];
    const format = paperSize === 'a3' ? 'a3' : 'a4';
    const doc = new jsPDF({ format });
    registerPDFCustomFonts(doc);

    for (let p = 0; p < pages; p++) {
        if (p > 0) doc.addPage(format);

        let headerY = 12;
        if (studentName || topic) {
            doc.setFontSize(10);
            doc.setFont(pdfFontFamily, 'normal');
            doc.setTextColor(themeRGB.r, themeRGB.g, themeRGB.b);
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
    const { pdfFontFamily, themeRGB } = getPDFCustomSettings();
    const paper = PAPER_SIZES[paperSize];
    const format = paperSize === 'a3' ? 'a3' : 'a4';
    const doc = new jsPDF({ format });
    registerPDFCustomFonts(doc);
    const pageWidth = paper.width;

    problems.forEach((problemText, index) => {
        if (index > 0) doc.addPage(format);

        let yPos = 12;

        // Header row: name, topic, and date
        if (studentName || topic) {
            doc.setFontSize(10);
            doc.setFont(pdfFontFamily, 'normal');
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
        doc.setTextColor(themeRGB.r, themeRGB.g, themeRGB.b);
        doc.setFont(pdfFontFamily, 'bold');
        doc.text(`Problem ${index + 1}`, 10, yPos);
        yPos += 8;

        doc.setFont(pdfFontFamily, 'normal');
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
