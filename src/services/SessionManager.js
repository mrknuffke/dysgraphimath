import { jsPDF } from "jspdf";

// Internal state for the session
let sessionData = {
    startTime: new Date(),
    studentName: "",
    completedProblems: []
};

export const startSession = (studentName = "") => {
    sessionData = {
        startTime: new Date(),
        studentName: studentName,
        completedProblems: []
    };
};

export const addCompletedProblem = (problem, steps, finalAnswer, isCorrect, explanation = "") => {
    sessionData.completedProblems.push({
        problem,
        steps: [...steps], // Copy steps
        finalAnswer,
        isCorrect,
        explanation,
        timestamp: new Date()
    });
};

export const getSessionData = () => sessionData;

export const generateSessionPDF = (studentName) => {
    const doc = new jsPDF();
    const name = studentName || sessionData.studentName || "Student";
    const dateStr = new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString();

    // -- Header --
    doc.setFontSize(22);
    doc.setTextColor(40, 40, 40);
    doc.text("DysgraphiMath Report", 20, 20);

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Student: ${name}`, 20, 30);
    doc.text(`Date: ${dateStr}`, 150, 30);

    doc.setLineWidth(0.5);
    doc.line(20, 35, 190, 35);

    let y = 45;

    // -- Problems --
    sessionData.completedProblems.forEach((item, index) => {
        // Check page break
        if (y > 250) {
            doc.addPage();
            y = 20;
        }

        const { problem, steps, finalAnswer, isCorrect, explanation } = item;

        // Problem Header
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text(`Problem ${index + 1}: ${problem.subtopic || "Math Problem"}`, 20, y);

        // Status Badge
        doc.setFontSize(10);
        if (isCorrect) {
            doc.setTextColor(0, 128, 0);
            doc.text("[ Correct ]", 150, y);
        } else {
            doc.setTextColor(180, 50, 50); // Reddish
            doc.text("[ Attempted ]", 150, y);
        }
        y += 8;

        // Problem Text
        doc.setFontSize(11);
        doc.setTextColor(60, 60, 60);
        const splitTitle = doc.splitTextToSize(problem.problemText, 170);
        doc.text(splitTitle, 20, y);
        y += splitTitle.length * 5 + 5;

        // Work/Steps
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        doc.text("Steps:", 20, y);
        y += 5;

        steps.forEach(step => {
            if (y > 270) { doc.addPage(); y = 20; }
            doc.setTextColor(80, 80, 80);
            // step.text for text, or format equation
            const stepText = step.latex || step.text || step;
            doc.text(`• ${stepText}`, 25, y);
            y += 5;
        });

        // Explanation
        if (explanation) {
            y += 2;
            if (y > 270) { doc.addPage(); y = 20; }
            doc.setFont("helvetica", "italic");
            doc.text(`Thinking: "${explanation}"`, 25, y);
            doc.setFont("helvetica", "normal");
            y += 6;
        }

        y += 5;
        doc.setDrawColor(200, 200, 200);
        doc.line(20, y, 190, y);
        y += 10;
    });

    // Summary Footer
    if (y > 250) { doc.addPage(); y = 20; }
    const correctCount = sessionData.completedProblems.filter(p => p.isCorrect).length;
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Problems: ${sessionData.completedProblems.length}`, 20, y + 10);
    doc.text(`Correct: ${correctCount}`, 20, y + 16);

    doc.save(`math-work-${name.replace(/\s+/g, '_')}-${Date.now()}.pdf`);
};
