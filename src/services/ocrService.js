import { GoogleGenerativeAIProxy as GoogleGenerativeAI } from "./geminiProxy";
import { logger } from '../utils/logger';

// API Key handled server-side
const genAI = new GoogleGenerativeAI("dummy-key");

/**
 * Extracts a mathematical equation from an image or PDF using Gemini Vision.
 * @param {string} fileBase64 - The base64 text of the file (clean, without data prefix).
 * @param {string} mimeType - The mime type of the file (image/png, image/jpeg, application/pdf).
 * @returns {Promise<string>} - The extracted equation as a string.
 */
export const extractEquation = async (fileBase64, mimeType = "image/png") => {
    if (!genAI) throw new Error("Missing API Key");

    // Clean base64 just in case, though caller should handle it
    const cleanBase64 = fileBase64.replace(/^data:.+;base64,/, "");

    // Use 2.0-flash as per operationParser.js which is known to work
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
    Analyze this file and extract mathematical content.
    Rules:
    1. Return ALL distinct mathematical equations or problems found in the image.
    2. Separate each equation/problem with a newline character.
    3. Format equations for standard math parsers (use "*" for multiplication, "/" for division).
    4. For word problems: extract the FULL word problem text, not just the equation. Preserve the narrative context.
    5. For instructions like "simplify", "evaluate", "determine", "factor" -- include that instruction with the expression.
    6. Correct any obvious OCR/handwriting errors (l -> 1, O -> 0).
    7. Do not include numbering (like "1.", "a)") or other non-mathematical text.
    8. If a problem contains both a word problem description AND an equation, output the complete text on a single line.
    9. Be generous with interpretation of messy handwriting -- resolve ambiguous symbols by mathematical context.
    `;

    const filePart = {
        inlineData: {
            data: cleanBase64,
            mimeType: mimeType,
        },
    };

    try {
        const result = await model.generateContent([prompt, filePart]);
        const response = result.response;
        const text = response.text().trim();
        return text;
    } catch (error) {
        logger.error("OCR Error:", error);
        throw new Error("Failed to extract equation from file.");
    }
};

// Deprecated alias for backward compatibility until refactored
export const extractEquationFromImage = (base64) => extractEquation(base64, "image/png");
