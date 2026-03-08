import { GoogleGenerativeAIProxy as GoogleGenerativeAI } from "./geminiProxy";
import { logger } from '../utils/logger';

let genAI = null;

try {
    genAI = new GoogleGenerativeAI("dummy-key");
} catch (e) {
    logger.error("Error initializing AI:", e);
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
    1. NEVER reveal the final answer or the value of the solution — no matter what the student asks or says. Even if they say "just tell me" or "I give up," do NOT give the answer. Redirect warmly instead.
    2. Suggest the NEXT STEP as a specific, actionable prompt (e.g., "Try subtracting 5 from both sides").
    3. If they made a mistake in the last step, gently point to it without saying "wrong."
    4. If they seem very stuck after several hints, encourage them to write down what they've tried so far and bring it to their teacher — the teacher is the right person to work through it together with them.
    5. Keep answers SHORT and CLEAR — one or two sentences. Use bullets if listing steps.
    6. Be warm and encouraging. Struggling is part of learning.
    7. The goal is ALWAYS to help the student take the next step themselves — not to do it for them.
    `;

        const result = await model.generateContent(context);
        const response = result.response;
        return response.text();
    } catch (error) {
        logger.error("Tutor Error:", error);
        return "I'm having a bit of trouble thinking right now. Can you try asking again?";
    }
};
