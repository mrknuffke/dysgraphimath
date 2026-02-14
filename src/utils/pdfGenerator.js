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

/**
 * Generates a cumulative PDF for the entire session.
 * @param {Array} problems - Array of { problem, steps, finalEquation } objects.
 * @param {string} studentName - Name of the student (optional).
 */
export const generateSessionPDF = (problems, studentName) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;

    // Session Header
    doc.setFontSize(22);
    doc.setTextColor(51, 154, 240); // Accent blue
    doc.text("DysgraphiMath Session Report", pageWidth / 2, yPos, { align: "center" });
    yPos += 15;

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

    doc.save(`DysgraphiMath_Session_${studentName ? studentName.replace(/\s+/g, '_') : 'Report'}_${Date.now()}.pdf`);
};

