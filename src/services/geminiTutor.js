import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
let genAI = null;

try {
    if (API_KEY) {
        genAI = new GoogleGenerativeAI(API_KEY);
    } else {
        console.warn("VITE_GEMINI_API_KEY is missing. Tutor disabled.");
    }
} catch (e) {
    console.error("Error initializing AI:", e);
}

export const getTutorResponse = async (problem, steps, currentEquation, userMessage) => {
    if (!genAI) return "I'm sorry, my brain connection is missing (API Key).";

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Use stable model

        // Construct Context
        const context = `
    You are a friendly, patient, and encouraging AI Math Tutor for "DysgraphiMath".
    Your student has dysgraphia/dyslexia, so keep answers SHORT, CLEAR, and easy to read.
    avoid huge blocks of text. Use bullet points if needed.

    CURRENT PROBLEM:
    - Topic: ${problem.topic} / ${problem.subtopic}
    - Goal: ${problem.problemText}
    - Starting Equation: ${problem.initialEquation}
    - Target Solution: ${problem.solution}

    WHAT THE STUDENT HAS DONE SO FAR:
    ${steps.length > 0 ? steps.map((s, i) => `${i + 1}. ${s.description} -> ${s.equation}`).join("\n") : "No steps taken yet."}

    CURRENT STATE:
    - Current Equation: ${currentEquation}

    USER QUESTION: "${userMessage}"

    INSTRUCTIONS:
    1. Answer the user's question directly but do NOT give away the final answer unless they are completely stuck and ask for it.
    2. Suggest the NEXT STEP if they are stuck (e.g., "Try subtracting 5 from both sides").
    3. If they made a mistake in the last step, gently point it out.
    4. Be encouraging!
    `;

        const result = await model.generateContent(context);
        const response = result.response;
        return response.text();
    } catch (error) {
        console.error("Tutor Error:", error);
        return "I'm having a bit of trouble thinking right now. Can you try asking again?";
    }
};
