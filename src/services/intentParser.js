import { GoogleGenerativeAI } from "@google/generative-ai";
import { imCurriculum } from "./problemGenerator";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
let genAI;
let model;

try {
    if (API_KEY) {
        genAI = new GoogleGenerativeAI(API_KEY);
        model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    } else {
        console.warn("VITE_GEMINI_API_KEY is missing. Magic Start disabled.");
    }
} catch (e) {
    console.error("Error initializing AI:", e);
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
        1. Identify the likely Grade/Course (e.g., "7th grade" -> "Grade 7", "algebra" -> "Algebra 1").
        2. Identify the specific topic or skill.
        25. Match it to a "Subtopic" in the curriculum.
        26. Return a JSON object with: { "course": "...", "unit": "...", "subtopic": "..." }
        27. If the request is ambiguous, pick the best fit (e.g. "equations" -> Algebra 1 Linear Equations).
        28. If the request is about "Creating my own" or "Inputting a problem", OR if it contains an explicit equation (e.g., "Solve 2x+5=10"), return { "action": "custom", "equation": "..." }.
        29. If an equation is present, put it in the "equation" field.
        
        Return ONLY valid JSON. Do not include markdown formatting.
        `;

        const result = await model.generateContent(prompt);
        const response = result.response;
        const text = response.text();

        // Clean markdown if present
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();

        return JSON.parse(jsonStr);

    } catch (error) {
        console.error("Error parsing intent:", error);
        return null;
    }
}

export async function transcribeAudio(audioBlob) {
    if (!model) return { error: "AI Model not initialized" };

    try {
        const audioData = await blobToBase64(audioBlob);
        const mimeType = audioBlob.type || 'audio/webm';
        console.log("Transcribing audio with mimeType:", mimeType);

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
        console.error("Transcription error:", error);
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
