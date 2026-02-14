import { GoogleGenerativeAI } from "@google/generative-ai";

// Access API key from Vite environment variables
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;
let model = null;

if (API_KEY) {
    try {
        genAI = new GoogleGenerativeAI(API_KEY);
        // Use flash model for speed/cost
        model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    } catch (error) {
        console.error("Failed to initialize Gemini Client:", error);
    }
} else {
    console.warn("VITE_GEMINI_API_KEY is missing in environment variables.");
}

export const generateMathProblem = async (topic, gradeLevel = "8th Grade") => {
    // If no API key or init failed, return fallback immediately
    if (!model) {
        console.warn("Gemini model not initialized. Using fallback.");
        return getFallbackProblem(topic);
    }

    // Improve prompt engineering to trigger visual mode
    const isVisualRequest = topic.toLowerCase().includes('visual') || topic.toLowerCase().includes('geometry') || topic.toLowerCase().includes('shape');

    const prompt = `
    Generate a single, unique ${gradeLevel} math problem about "${topic}".
    
    ${isVisualRequest ? 'IMPORTANT: Set "type": "visual". Calculate the answer coordinates and put them in "solutionData" array (e.g. [{x:0, y:0}]).' : ''}

    Return a STRICT JSON object with no markdown formatting. The object must have these keys:
    {
      "problemText": "The clear, student-facing question string",
      "initialEquation": "Equation or concept title to display",
      "type": "equation" | "word" | "visual",
      "visualData": { "points": [], "lines": [], "shapes": [] },
      "solutionData": [{ "x": 0, "y": 0 }], // Array of correct points for visual problems
      "solution": "The correct answer value (number or string)",
      "solutionType": "number" | "text",
      "hints": ["Hint 1", "Hint 2"]
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up potential markdown code blocks (```json ... ```)
        const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();

        const problem = JSON.parse(cleanedText);

        // Add an ID and metadata
        return {
            ...problem,
            id: `gen-${Date.now()}`,
            topic: topic,
            subtopic: "AI Generated",
            difficulty: "adaptive"
        };

    } catch (error) {
        console.error("Gemini Gen Error:", error);
        return getFallbackProblem(topic);
    }
};

const getFallbackProblem = (topic) => {
    const isVisual = topic.toLowerCase().includes('visual') || topic.toLowerCase().includes('geometry');

    if (isVisual) {
        return {
            id: `fallback-vis-${Date.now()}`,
            type: "visual",
            problemText: "AI is offline. Here is a sample: Plot a point at (4, 4).",
            initialEquation: "Plot Point",
            topic: topic || "Geometry",
            difficulty: "intro",
            hints: ["Use the Point tool", "Click on (4,4)"],
            visualData: { points: [], lines: [], shapes: [] },
            solutionData: [{ x: 4, y: 4 }]
        };
    }

    return {
        id: `fallback-${Date.now()}`,
        type: "equation",
        problemText: `Could not connect to AI. Solve for x: 2x + 10 = 20`,
        initialEquation: "2x + 10 = 20",
        solution: 5,
        solutionType: "number",
        hints: ["Subtract 10", "Divide by 2"]
    };
};
