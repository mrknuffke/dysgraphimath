import { GoogleGenerativeAIProxy as GoogleGenerativeAI } from "./geminiProxy";
import { imCurriculum } from "./problemGenerator";
import { logger } from '../utils/logger';

let genAI;
let model;

try {
    genAI = new GoogleGenerativeAI("dummy-key");
    model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
} catch (e) {
    logger.error("Error initializing AI:", e);
}

export const isAIReady = () => !!model;

export async function parseSessionIntent(userText) {
    try {
        if (!model) return null;
        // const model = genAI.getGenerativeModel({ model: "gemini-pro" }); // Removed local decl

        const curriculumJSON = JSON.stringify(imCurriculum, null, 2);

        const prompt = `
        You are an intelligent math assistant. A user will describe what they want to practice.
        Your goal is to map their request to the MOST relevant Course, Unit, and Subtopic from the available curriculum.

        Curriculum Structure:
        ${curriculumJSON}

        User Request: "${userText}"

        Instructions:
        1. Identify the likely Grade/Course. Course name mappings:
           - "IM-1", "IM1", "IM 1", "Integrated Math 1", "Integrated Math I" -> "Integrated Math I"
           - "IM-2", "IM2", "IM 2", "Integrated Math 2", "Integrated Math II" -> "Integrated Math II"
           - "7th grade", "grade 7" -> "Grade 7"
           - "algebra" -> "Algebra 1"
           - "geometry" -> "Geometry"
        2. Identify the specific topic or skill. Common topic keyword mappings:
           - "SOH-CAH-TOA", "SOHCAHTOA", "soh cah toa" -> "SOH-CAH-TOA" (trigonometry)
           - "triangle inequality" -> "Triangle Inequality"
           - "dilations", "scale factor" -> "Dilations"
           - "special right triangles", "45-45-90", "30-60-90" -> "Special Right Triangles"
           - "quadratic", "parabola" -> "Quadratic Functions" or "Quadratic Equations"
           - "complex numbers", "imaginary" -> "Complex Number Arithmetic"
        3. Match it to a "Subtopic" in the curriculum.
        4. Return a JSON object with: { "course": "...", "unit": "...", "subtopic": "..." }
        5. If the request is ambiguous, pick the best fit (e.g. "equations" -> Algebra 1 Linear Equations).
        6. IMPORTANT: Only return { "action": "custom", "equation": "..." } if the user explicitly wants to input their own problem OR provides a complete equation to solve (e.g., "Solve 2x+5=10"). DO NOT treat course prefixes like "IM-1", "IM-2" or topic keywords like "SOH-CAH-TOA" as custom problems.
        7. Common keywords that indicate curriculum requests (NOT custom problems):
           - "IM-1 [topic]", "Integrated Math I [topic]" (Grade 9: sequences, linear functions, systems, coordinate geometry, statistics, quadratics)
           - "IM-2 [topic]", "Integrated Math II [topic]" (Grade 10: triangle properties, similarity, right triangle trig, quadratics, complex numbers)
           - "Grade 8 [topic]", "Algebra 1 [topic]"
           - Topic keywords: "sequences", "transformations", "triangle inequality", "dilations", "SOH-CAH-TOA", "quadratic", "complex numbers", etc.
        8. If an equation is present in a custom problem request, put it in the "equation" field.

        Return ONLY valid JSON. Do not include markdown formatting.
        `;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        // Clean markdown if present
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();

        return JSON.parse(jsonStr);

    } catch (error) {
        logger.error("Error parsing intent:", error);
        return null;
    }
}

export async function transcribeAudio(audioBlob) {
    if (!model) return { error: "AI Model not initialized" };

    try {
        const audioData = await blobToBase64(audioBlob);
        const mimeType = audioBlob.type || 'audio/webm';
        logger.log("Transcribing audio with mimeType:", mimeType);

        const result = await model.generateContent([
            { text: "Transcribe the user's speech exactly. Return ONLY the transcribed text." },
            {
                inlineData: {
                    mimeType: mimeType,
                    data: audioData
                }
            }
        ]);
        const text = result.response.text().trim();
        return { text };
    } catch (error) {
        logger.error("Transcription error:", error);
        return { error: error.message || "Unknown transcription error" };
    }
}

function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}
