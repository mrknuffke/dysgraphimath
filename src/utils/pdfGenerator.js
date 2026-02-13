import jsPDF from 'jspdf';
import 'jspdf-autotable'; // Ensure this is installed or handle if not, but standard jsPDF text is fine for basic solutions.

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

    doc.save(`dysgraphimath_solution_${Date.now()}.pdf`);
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
