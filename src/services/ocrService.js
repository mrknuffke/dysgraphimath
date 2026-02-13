import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

/**
 * Extracts a mathematical equation from an image using Gemini Vision.
 * @param {string} imageBase64 - The base64 text of the image (without data:image/png;base64, prefix if possible, or handle it).
 * @returns {Promise<string>} - The extracted equation as a string.
 */
export const extractEquationFromImage = async (imageBase64) => {
    if (!genAI) throw new Error("Missing API Key");

    // Clean base64 string if it contains metadata
    const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
    Analyze this image and extract the mathematical equation presented.
    
    Rules:
    1. Return ONLY the equation. No other text, no "Here is the equation", no markdown formatting like ** or \`\`.
    2. Format it for a standard math parser (e.g., use "*" for multiplication, "/" for division).
    3. If there are multiple lines, combine them logically or just take the main equation.
    4. If it's a word problem, extract the core equation if possible, or return the text of the problem.
    5. Correct any obvious OCR errors related to math (e.g., "l" instead of "1", "O" instead of "0").
    `;

    const imagePart = {
        inlineData: {
            data: cleanBase64,
            mimeType: "image/png", // Assuming PNG or JPEG, Gemini is flexible but mimeType helps. logic to detect or default to jpeg/png.
        },
    };

    try {
        const result = await model.generateContent([prompt, imagePart]);
        const response = result.response;
        const text = response.text().trim();
        return text;
    } catch (error) {
        console.error("OCR Error:", error);
        throw new Error("Failed to extract equation from image.");
    }
};
