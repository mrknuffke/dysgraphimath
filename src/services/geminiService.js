import { GoogleGenerativeAI } from "@google/generative-ai";

// Access API key from Vite environment variables
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;
let model = null;

if (API_KEY) {
    try {
        genAI = new GoogleGenerativeAI(API_KEY);
        // Use flash model for speed/cost
        // DO NOT CHANGE: gemini-2.0-flash is required. 1.5-flash is deprecated/404s.
        model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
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

/**
 * Coaching Mode: walks the student through the next step without giving the answer.
 * @param {Object} problem - The current problem object
 * @param {Array} steps - Array of {equation, description} representing student work so far
 * @param {string} currentEquation - The equation state before the student got stuck
 * @returns {Promise<string>} Coaching guidance text
 */
export const coachStudent = async (problem, steps, currentEquation) => {
    if (!model) {
        return getFallbackCoaching(problem);
    }

    const stepsText = steps.length > 0
        ? steps.map((s, i) => `Step ${i + 1}: ${s.equation} (${s.description})`).join('\n')
        : 'No steps taken yet.';

    const prompt = `You are a warm, encouraging math coach helping a student who is stuck.

PROBLEM: "${problem.problemText}"
STARTING EQUATION: ${problem.initialEquation}
STUDENT'S WORK SO FAR:
${stepsText}
CURRENT STATE: ${currentEquation}

INSTRUCTIONS:
- Do NOT give the answer directly.
- Identify what the logical next step should be.
- Give a gentle, specific hint about what to try next.
- Use encouraging language ("Nice work so far!", "You're on the right track!")
- If they haven't started, suggest the first step.
- If their work has an error, gently point to where it diverged without saying "wrong."
- Keep your response to 2-3 sentences maximum.
- Use plain text, no markdown formatting.`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text().trim();
    } catch (error) {
        console.error("Coaching Error:", error);
        return getFallbackCoaching(problem);
    }
};

const getFallbackCoaching = (problem) => {
    const hints = problem.hints || [];
    if (hints.length > 0) {
        return `💡 Here's a thought: ${hints[0]}. Try that and see where it leads!`;
    }
    return "Take another look at the equation. What operation could help isolate what you're solving for?";
};


// ==========================================
// V2 API Methods
// ==========================================

/**
 * Classifies a math problem from text or image description to set up the initial state.
 * @param {string} input - The problem text or description
 * @param {string} [imageContext] - Optional base64 image data or description
 * @returns {Promise<Object>} Structured problem state
 */
export const classifyProblem = async (input, imageContext = null) => {
    if (!model) {
        console.warn("Gemini Not Initialized - Returning Fallback Classification");
        return {
            problemType: "linear_equation",
            initialState: { equation: input },
            displayConfig: { mode: "algebraic_steps" },
            metadata: { variable: "x", topic: "Manual Entry" }
        };
    }

    const prompt = `
    Analyze this math problem input and return a STRUCTURED JSON object for a stepwise math solver.
    
    INPUT: "${input}"
    ${imageContext ? `IMAGE CONTEXT: ${imageContext}` : ''}

    REQUIRED JSON FORMAT:
    {
      "problemType": "linear_equation" | "system_equation" | "expression_simplification" | "geometric_proof" | "other",
      "initialState": {
        "equation": "The starting equation string (e.g. '2x + 5 = 15')",
        "equations": ["eq1", "eq2"] // REQUIRED if type is "system_equation"
        // Add other fields relevant to the type
      },
      "displayConfig": {
         "mode": "algebraic_steps", // default
         "showGraph": boolean
      },
      "metadata": {
         "variable": "x", // detected variable (or array ["x", "y"] for systems)
         "topic": "best guess topic",
         "difficulty": "estimated difficulty"
      }
    }
    
    Rules:
    - Standardize the equation format (use * for multiplication, / for division).
    - If it's a system, set "problemType": "system_equation" and use "equations" array in initialState.
    - If input has multiple equations (separated by comma, newline, or implication), treat as system.
    - If input is just an equation like "x+5=10", assume "linear_equation".
    - If invalid or non-math, return { "error": "Not a math problem" }.
    `;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const json = text.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(json);
    } catch (e) {
        console.error("Classification Error:", e);
        // Fallback for linear equation
        return {
            problemType: "linear_equation",
            initialState: { equation: input },
            displayConfig: { mode: "algebraic_steps" },
            metadata: { variable: "x", topic: "Manual Entry" }
        };
    }
};

/**
 * Executes a single math step based on a command.
 * @param {Object} currentState - The current problem state (e.g. { equation: "2x = 10" })
 * @param {string} command - The user's command (e.g. "divide by 2")
 * @param {string} problemType - The problem type
 * @returns {Promise<Object>} The result of the step
 */
export const executeMathStep = async (currentState, command, problemType) => {
    if (!model) {
        console.warn("Gemini Not Initialized - Cannot execute step via AI");
        // We could implement a rule-based fallback inside here too, or relying on pure React logic
        return {
            newState: currentState,
            explanation: "AI Offline",
            isValid: false
        };
    }

    const stateStr = JSON.stringify(currentState);

    const prompt = `
    You are a math engine. Execute the USER COMMAND on the CURRENT STATE and return the NEW STATE.
    
    PROBLEM TYPE: ${problemType}
    CURRENT STATE: ${stateStr}
    USER COMMAND: "${command}"
    
    Rules:
    1. Perform the mathematical operation accurately.
    2. Simplify the result where appropriate for a single step.
    3. If the command is "solve", provide the final worked solution state.
    4. If the command is invalid or ambiguous or mathematically impossible, return "isValid": false.
    
    RETURN JSON:
    {
      "newState": { ...same structure as current state... },
      "explanation": "Brief description of what happened (e.g. 'Divided both sides by 2')",
      "isValid": boolean,
      "isSolved": boolean
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Log raw response for debugging - disabled for prod
        // console.log("Gemini Raw Response:", text);

        const json = text.replace(/```json/g, "").replace(/```/g, "").trim();

        try {
            return JSON.parse(json);
        } catch (jsonError) {
            console.error("JSON Parse Error:", jsonError, "Raw:", text);
            return {
                newState: currentState,
                explanation: "AI response was not valid JSON. Please try again.",
                isValid: false
            };
        }
    } catch (e) {
        console.error("Execution Error (API/Network):", e);
        return {
            newState: currentState,
            explanation: "Connection or API error. Please try again.",
            isValid: false
        };
    }
};

/**
 * Cleans up a handwritten page image into formatted digital text.
 * Unlike extractEquation (which pulls out individual equations for solving),
 * this preserves the full layout: notes, diagrams, labels, work shown.
 *
 * @param {string} base64Data - Clean base64 image data (no data: prefix)
 * @param {string} mimeType - The MIME type (image/png, image/jpeg, application/pdf)
 * @returns {Promise<string>} The cleaned-up text representation of the page
 */
export const cleanupHandwriting = async (base64Data, mimeType = 'image/png') => {
    if (!model) throw new Error('Gemini not initialized. Check your API key.');

    const prompt = `You are a handwriting-to-text converter for a student with dysgraphia.
Analyze this image of handwritten student work and produce a clean, readable digital version.

Rules:
1. Preserve the FULL content of the page - every equation, note, label, diagram description, and annotation.
2. Maintain the logical layout and structure. Use line breaks and spacing to mirror the original organization.
3. For math equations, use clean standard notation (e.g., 2x + 5 = 15, not handwriting artifacts).
4. For diagrams or drawings, describe them in [brackets] (e.g., [Right triangle with sides labeled 3, 4, 5]).
5. For crossed-out or erased work, include it with ~~strikethrough~~ notation so the student can see what they changed.
6. Fix obvious spelling errors in written notes but preserve the student's own words and phrasing.
7. If there are numbered problems, keep the numbering.
8. Use plain text only - no markdown headers, no bold, no bullet formatting beyond what the student wrote.
9. Be generous in interpretation - if something is ambiguous, make your best guess rather than omitting it.

Output ONLY the cleaned text. No preamble, no explanation, no commentary.`;

    const filePart = {
        inlineData: {
            data: base64Data,
            mimeType: mimeType,
        },
    };

    try {
        const result = await model.generateContent([prompt, filePart]);
        const response = result.response;
        return response.text().trim();
    } catch (error) {
        console.error('Cleanup Error:', error);
        throw new Error('Failed to clean up handwriting. Please try again.');
    }
};
