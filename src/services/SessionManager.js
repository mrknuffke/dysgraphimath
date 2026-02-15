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

export const generateSessionPDF = (studentName, problems = [], results = {}) => {
    const doc = new jsPDF();
    const name = studentName || "Student";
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
    // Convert map to array if needed, or iterate
    const problemList = Array.isArray(problems) ? problems : [];

    problemList.forEach((problem, index) => {
        // Check page break
        if (y > 250) {
            doc.addPage();
            y = 20;
        }

        const result = results[problem.id];
        const steps = result?.history || [];
        const isCorrect = result?.status === 'completed';
        const finalEquation = result?.currentState?.equation || result?.currentState || "";

        // Problem Header
        doc.setFontSize(14);
        doc.setTextColor(0, 0, 0);
        doc.text(`Problem ${index + 1}: ${problem.topic || "Math Problem"}`, 20, y);

        // Difficulty/Subtopic
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text(`${problem.subtopic || problem.id} • ${problem.type || ""}`, 20, y + 5);

        // Status Badge
        doc.setFontSize(10);
        if (isCorrect) {
            doc.setTextColor(0, 128, 0);
            doc.text("[ Solved ]", 150, y);
        } else {
            doc.setTextColor(180, 50, 50);
            doc.text("[ In Progress/Skipped ]", 150, y);
        }
        y += 12;

        // Problem Text/Equation
        if (problem.initialEquation) {
            doc.setFontSize(11);
            doc.setTextColor(60, 60, 60);
            const eqText = typeof problem.initialEquation === 'object'
                ? JSON.stringify(problem.initialEquation)
                : problem.initialEquation;
            doc.text(`Start: ${eqText}`, 20, y);
            y += 8;
        }

        // Work/Steps
        if (steps.length > 0) {
            doc.setFontSize(10);
            doc.setTextColor(0, 0, 0);
            doc.text("Steps Taken:", 20, y);
            y += 5;

            steps.forEach((step, sIdx) => {
                if (y > 270) { doc.addPage(); y = 20; }
                doc.setTextColor(80, 80, 80);

                // Handle new step structure: { command, stateAfter, explanation, ... }
                const cmd = step.command || "Action";
                const resultEq = step.stateAfter?.equation || step.stateAfter || "";
                const reason = step.explanation || "";

                // Format: 1. Command -> Result (Reason)
                const line1 = `${sIdx + 1}. ${cmd}`;
                doc.setFont("helvetica", "bold");
                doc.text(line1, 25, y);

                doc.setFont("helvetica", "normal");
                const line2 = `   → ${typeof resultEq === 'object' ? JSON.stringify(resultEq) : resultEq}`;
                doc.text(line2, 25, y + 4);

                if (reason) {
                    doc.setFont("helvetica", "italic");
                    doc.setFontSize(9);
                    doc.text(`   "${reason}"`, 25, y + 8);
                    doc.setFontSize(10);
                    doc.setFont("helvetica", "normal");
                    y += 12;
                } else {
                    y += 8;
                }
            });
        } else {
            doc.setFontSize(10);
            doc.setTextColor(150, 150, 150);
            doc.text("No steps recorded.", 20, y);
            y += 8;
        }

        y += 5;
        doc.setDrawColor(200, 200, 200);
        doc.line(20, y, 190, y);
        y += 10;
    });

    // Summary Footer
    if (y > 250) { doc.addPage(); y = 20; }
    // Calculate total correct
    const correctCount = problemList.filter(p => results[p.id]?.status === 'completed').length;

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Problems: ${problemList.length}`, 20, y + 10);
    doc.text(`Correct: ${correctCount} / ${problemList.length}`, 20, y + 16);

    doc.save(`math-work-${name.replace(/\s+/g, '_')}-${Date.now()}.pdf`);
};
