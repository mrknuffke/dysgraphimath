import { GoogleGenerativeAIProxy as GoogleGenerativeAI } from "./geminiProxy";
import { logger } from '../utils/logger';

const genAI = new GoogleGenerativeAI("proxy");

/**
 * Takes a raw voice transcript of a student's thinking and:
 * - Cleans up the language
 * - Identifies the problem they are working on (if stated)
 * - Organizes any math logically (steps, equations, reasoning)
 * - Preserves the student's original reasoning and voice
 *
 * @param {string} rawTranscript - The raw voice-to-text transcript
 * @param {string} problemContext - Optional: the problem the student said they were working on
 * @returns {Promise<string>} The organized, cleaned transcript
 */
export const organizeThinkOutLoud = async (rawTranscript, problemContext = "") => {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are a supportive assistant for a student with dysgraphia who has just spoken their mathematical thinking out loud.

Your job is to ORGANIZE and CLEAN UP their spoken thoughts — NOT to solve the problem for them or add steps they didn't mention.

${problemContext ? `PROBLEM CONTEXT (stated by the student): "${problemContext}"` : ""}

RAW TRANSCRIPT (exactly what the student said):
"${rawTranscript}"

INSTRUCTIONS:
1. Fix filler words, repeated phrases, and speech artifacts (um, uh, like, you know).
2. Preserve ALL of the student's reasoning and ideas — do not add or remove mathematical steps.
3. If they mention equations or math expressions, write them in clean standard math notation (e.g., 2x + 5 = 15, x^2, sqrt(9)).
4. If there are distinct thoughts or steps, organize them into a short numbered or bulleted list.
5. If they stated a problem at the start, echo it clearly at the top as "Problem: ..."
6. Keep their voice and reasoning intact — this is THEIR thinking, just cleaned up.
7. Do NOT solve the problem. Do NOT add steps or hints they didn't mention.
8. Use plain text only. No markdown headers or bold. Short sentences are fine.
9. Keep it concise — match the length of what they said.
10. ABSOLUTELY NO conversational filler from you. Do not say "Here is what you said," "Here is your reasoning," etc. Start immediately with the organized text.

Output ONLY the cleaned, organized text. No preamble or commentary.`;

    try {
        const result = await model.generateContent(prompt);
        return result.response.text().trim();
    } catch (error) {
        logger.error("Think Out Loud organize error:", error);
        // Fall back to the raw transcript if AI fails
        return rawTranscript;
    }
};
