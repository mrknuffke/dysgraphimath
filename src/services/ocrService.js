import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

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
    Analyze this file and extract the main mathematical equation presented.
    
    Rules:
    1. Return ONLY the equation. No other text, no "Here is the equation", no markdown formatting like ** or \`\`.
    2. Format it for a standard math parser (e.g., use "*" for multiplication, "/" for division).
    3. If there are multiple lines, combine them logically or just take the main equation.
    4. If it's a word problem, extract the core equation if possible, or return the text of the problem.
    5. Correct any obvious OCR errors related to math (e.g., "l" instead of "1", "O" instead of "0").
    6. If it's a PDF with multiple problems, extract the FIRST one found.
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
        console.error("OCR Error:", error);
        throw new Error("Failed to extract equation from file.");
    }
};

// Deprecated alias for backward compatibility until refactored
export const extractEquationFromImage = (base64) => extractEquation(base64, "image/png");
