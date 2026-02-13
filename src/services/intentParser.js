import { GoogleGenerativeAI } from "@google/generative-ai";
import { imCurriculum } from "./problemGenerator";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

export async function parseSessionIntent(userText) {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });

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
        3. Match it to a "Subtopic" in the curriculum.
        4. Return a JSON object with: { "course": "...", "unit": "...", "subtopic": "..." }
        5. If the request is ambiguous, pick the best fit (e.g. "equations" -> Algebra 1 Linear Equations).
        6. If the request is about "Creating my own" or "Inputting a problem", return { "action": "custom" }.
        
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
