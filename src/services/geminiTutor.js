import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export const getTutorResponse = async (chatHistory, gridContext, userMessage) => {
    if (!genAI) throw new Error("Missing API Key");

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });

    const contextPrompt = `
    You are a friendly, patient math tutor for a student with dysgraphia.
    The student is working in a digital grid notebook.
    
    Current Grid Content (JSON):
    ${JSON.stringify(gridContext)}
    
    Your Goal:
    - Help the student understand the math.
    - DO NOT just give the answer immediately. Guide them.
    - Keep responses short and encouraging.
    - If they ask to check their work, look at the Grid Content.
    `;

    // Convert history format if needed, for now assuming simple array
    // gemini-1.5-flash expects 'role' and 'parts'

    const chat = model.startChat({
        history: [
            {
                role: "user",
                parts: [{ text: contextPrompt }],
            },
            {
                role: "model",
                parts: [{ text: "Understood. I am ready to help you with your math!" }],
            },
            ...chatHistory
        ],
    });

    const result = await chat.sendMessage(userMessage);
    const response = await result.response;
    return response.text();
};
