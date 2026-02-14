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
    
    The student will say what operation to perform. Parse their intent into JSON.
    
    IMPORTANT: You must output a valid operation if the math is valid.
    DO NOT judge whether the step is "efficient" or the "best" way to solve it. 
    If the student wants to subtract 7, and it is mathematically possible to subtract 7 from both sides, DO IT.
    Even if it doesn't isolate the variable, if it is a valid transformation, allow it.
    
    Return format:
    {
      "operation": "add_both_sides" | "subtract_both_sides" | "multiply_both_sides" | "divide_both_sides" | "distribute" | "combine_like_terms" | "simplify" | "solve" | "replace_term",
      "value": number or string or { "target": string, "replacement": string } (for replace_term),
      "isValid": true or false,
      "reason": "explanation"
    }
    
    Examples:
    - Equation "x + 7 = 15", User says "Subtract 6":
      -> {"operation": "subtract_both_sides", "value": 6, "isValid": true} 
    - Equation "3x = 15", User says "Divide by 5":
      -> {"operation": "divide_both_sides", "value": 5, "isValid": true}
    - Equation "2x = 10", User says "The answer is 5":
      -> {"operation": "solve", "value": 5, "isValid": true}
    - Equation "2x + 5 = 10", User says "Change the 5 to a 3":
      -> {"operation": "replace_term", "value": {"target": "5", "replacement": "3"}, "isValid": true}
    
    Only set isValid to false if the command is gibberish, not math-related, or completely impossible.`;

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

export async function transcribeCommand(audioBlob) {
    if (!genAI) return "Error: No API Key";

    // Use 2.0-flash model for speed
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `Transcribe the math command or equation from this audio. 
    Return ONLY the text of what was said. Do not interpret or solve.
    Example: "Divide by 5" -> "Divide by 5"
    Example: "2x + 5 equals 10" -> "2x + 5 = 10"
    Example: "Subtract 3x" -> "Subtract 3x"`;

    try {
        const audioData = await blobToBase64(audioBlob);
        const result = await model.generateContent([
            { text: prompt },
            { inlineData: { mimeType: 'audio/webm', data: audioData } }
        ]);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        console.error("Transcription error:", error);
        return "";
    }
}
