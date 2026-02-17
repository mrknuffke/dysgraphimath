import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export async function parseVoiceCommand(audioBlob, currentEquation) {
    if (!genAI) {
        return {
            operation: null,
            value: null,
            isValid: false,
            reason: "Gemini API Key is missing. Check your .env file.",
            transcript: ""
        };
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `You are parsing a student's voice command for solving this equation: ${currentEquation}
    
    The student will say what operation to perform. Parse their intent into JSON.
    
    IMPORTANT RULES:
    1. You must output a valid operation if the math is valid.
    2. DO NOT judge whether the step is "efficient" or the "best" way to solve it. 
    3. If the student wants to subtract 7, and it is mathematically possible to subtract 7 from both sides, DO IT.
    4. Even if it doesn't isolate the variable, if it is a valid transformation, allow it.
    5. NUMBER WORDS must be converted to digits: "one"=1, "two"=2, "three"=3, "four"=4, "five"=5, "six"=6, "seven"=7, "eight"=8, "nine"=9, "ten"=10, etc.
    6. "both sides" is a phrase meaning BOTH sides of the equation — it is NOT a number or value. Do NOT confuse "two" with "both".
    7. "One times X" means multiplication by 1. "once" means multiplication by 1.
    8. "to the X" or "to the power of X" means exponentiation (^).
    
    Return format:
    {
      "operation": "add_both_sides" | "subtract_both_sides" | "multiply_both_sides" | "divide_both_sides" | "distribute" | "combine_like_terms" | "simplify" | "solve" | "replace_term",
      "value": number or string or { "target": string, "replacement": string } (for replace_term),
      "isValid": true or false,
      "reason": "explanation",
      "transcript": "Exact words spoken by the student"
    }
    
    Examples:
    - "Subtract 6" -> {"operation": "subtract_both_sides", "value": 6, "isValid": true} 
    - "Divide by 5" -> {"operation": "divide_both_sides", "value": 5, "isValid": true}
    - "Divide both sides by two" -> {"operation": "divide_both_sides", "value": 2, "isValid": true}
    - "Subtract three from both sides" -> {"operation": "subtract_both_sides", "value": 3, "isValid": true}
    - "Multiply by four" -> {"operation": "multiply_both_sides", "value": 4, "isValid": true}
    - "The answer is 5" -> {"operation": "solve", "value": 5, "isValid": true}
    - "Change the 5 to a 3" -> {"operation": "replace_term", "value": {"target": "5", "replacement": "3"}, "isValid": true}
    
    Only set isValid to false if the command is gibberish, not math-related, or completely impossible.`;

    try {
        const audioData = await blobToBase64(audioBlob);

        // Add timeout to prevent indefinite hang
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Voice processing timed out")), 15000)
        );

        const apiPromise = model.generateContent([
            { text: prompt },
            {
                inlineData: {
                    mimeType: 'audio/webm',
                    data: audioData
                }
            }
        ]);

        const result = await Promise.race([apiPromise, timeoutPromise]);

        const response = await result.response;
        const text = response.text();

        // Extract JSON from response (Gemini sometimes adds markdown)
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            return {
                operation: null,
                value: null,
                isValid: false,
                reason: "Could not parse voice command. Is it a math operation?",
                transcript: ""
            };
        }

        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("Error parsing voice command:", error);
        return {
            operation: null,
            value: null,
            isValid: false,
            reason: error.message === "Voice processing timed out"
                ? "Processing took too long. Please try again."
                : "Error communicating with AI service.",
            transcript: ""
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
