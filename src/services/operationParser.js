import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export async function parseVoiceCommand(audioBlob, currentEquation) {
    if (!genAI) {
        return {
            operation: null,
            value: null,
            isValid: false,
            reason: "Gemini API Key is missing. Check your .env file."
        };
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" }); // Using 2.0-flash as per recent updates

    const prompt = `You are parsing a student's voice command for solving this equation: ${currentEquation}

The student will say what operation to perform. Parse their intent into JSON ONLY.

Return format:
{
  "operation": "add_both_sides" | "subtract_both_sides" | "multiply_both_sides" | "divide_both_sides" | "distribute" | "combine_like_terms" | "simplify",
  "value": number or null,
  "isValid": true or false,
  "reason": "why this step works" or "why this won't work"
}

Valid operations depend on the current equation:
- For "3x + 7 = 22": subtract_both_sides is valid with value 7
- For "3x = 15": divide_both_sides is valid with value 3
- For "2(x + 3) = 10": distribute is valid

Common student phrasings:
- "subtract seven from both sides" → subtract_both_sides, value: 7
- "take away 7" → subtract_both_sides, value: 7
- "divide by three" → divide_both_sides, value: 3
- "distribute the two" → distribute
- "combine the x terms" → combine_like_terms

If student says something invalid or unclear, set isValid to false and explain why.`;

    try {
        const audioData = await blobToBase64(audioBlob);

        const result = await model.generateContent([
            { text: prompt },
            {
                inlineData: {
                    mimeType: 'audio/webm',
                    data: audioData
                }
            }
        ]);

        const response = await result.response;
        const text = response.text();

        // Extract JSON from response (Gemini sometimes adds markdown)
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            return {
                operation: null,
                value: null,
                isValid: false,
                reason: "Could not parse voice command. Is it a math operation?"
            };
        }

        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("Error parsing voice command:", error);
        return {
            operation: null,
            value: null,
            isValid: false,
            reason: "Error communicating with AI service."
        };
    }
}

function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                const base64 = reader.result.split(',')[1];
                resolve(base64);
            } else {
                reject(new Error("Failed to convert blob to base64"));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}
