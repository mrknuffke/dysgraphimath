import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the API 
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = API_KEY ? new GoogleGenerativeAI(API_KEY) : null;

export const parseImageToGrid = async (file) => {
    if (!genAI) {
        throw new Error("Missing API Key. Please add VITE_GEMINI_API_KEY to your .env file.");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });

    // Convert file to base64
    const base64Data = await fileToGenerativePart(file);

    const prompt = `
    You are a math assistant for a student with dysgraphia. 
    Analyze this image of a math problem. 
    Return a JSON object representing the numbers aligned in a grid.
    
    Structure:
    {
        "problems": [
            {
                "type": "addition" | "subtraction" | "multiplication" | "division",
                "cells": {
                    "row,col": "value",
                    "row,col": "value"
                }
            }
        ]
    }
    
    Rules:
    - Start placing the problem at row 2, col 2.
    - Align numbers correctly by place value (units, tens, hundreds).
    - Use standard vertical format for arithmetic.
    - Output ONLY JSON.
    `;

    const result = await model.generateContent([prompt, base64Data]);
    const response = await result.response;
    const text = response.text();

    // Clean up markdown code blocks if present
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
};

export const parseTextToGrid = async (text) => {
    // Similar logic for text/voice-transcribed input
    // To be implemented
};

async function fileToGenerativePart(file) {
    const base64EncodedDataPromise = new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(file);
    });
    return {
        inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
    };
}

export const parseVoiceToGrid = async (audioBase64, mimeType = "audio/webm") => {
    if (!genAI) {
        throw new Error("Missing Gemini API Key. Please configure it in Settings/Env.");
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-001" });

    // Map browser mimeTypes to Gemini supported types if needed
    // Gemini supports: audio/wav, audio/mp3, audio/aiff, audio/aac, audio/ogg, audio/flac
    // MediaRecorder usually gives 'audio/webm;codecs=opus'
    // We can rely on Gemini handling webm directly or treating generic audio.
    // However, the SDK expects specific mimeTypes.
    // Fallback to 'audio/mp3' if unknown, but 'audio/webm' is safer for browser record. Probably.

    // Actually, gemini 1.5 flash via API DOES support audio/webm.

    const prompt = `
    You are a math scribe. Listen to this student dictating a math problem.
    Return a JSON object to set up the problem in a grid.
    
    Examples:
    "Trois plus quatre" -> addition, 3, 4
    "Twenty-four divided by five" -> division, 24, 5
    "Write 123 then under it put 45 and add them" -> addition, 123, 45
    
    Structure:
    {
        "problems": [
            {
                "type": "addition" | "subtraction" | "multiplication" | "division",
                "cells": {
                    "row,col": "value"
                }
            }
        ]
    }
    
    Rules:
    - Start at row 2, col 2.
    - Output ONLY JSON.
    `;

    const result = await model.generateContent([
        prompt,
        {
            inlineData: {
                mimeType: mimeType,
                data: audioBase64
            }
        }
    ]);

    const response = await result.response;
    const text = response.text();
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonStr);
};
