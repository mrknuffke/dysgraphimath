import { GoogleGenerativeAIProxy as GoogleGenerativeAI } from "./geminiProxy";

// API key is handled server-side via /api/gemini proxy
const genAI = new GoogleGenerativeAI("proxy");
// DO NOT CHANGE: gemini-2.0-flash is required. 1.5-flash is deprecated/404s.
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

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

    Problem variety guidelines:
    - For algebra topics: mix equations to solve, expressions to simplify, and word problems
    - For word problems: create a realistic narrative scenario (shopping, cooking, travel, sports, building) that naturally leads to the math. Put the FULL narrative in "problemText". Keep the word problem concise and focused -- 1-2 sentences, not an elaborate story.
    - IMPORTANT for word problems: Do NOT pre-solve or set up the equation for the student. Set "initialEquation" to "?" so the student must formulate the equation themselves as their first step. The student needs to read the problem and decide what equation to write.
    - For non-word problems (pure equations, expressions): Set "initialEquation" to the actual equation or expression.
    - For geometry: include measurement, area, perimeter, angle problems with context
    - Vary the operation asked: "solve", "simplify", "evaluate", "determine", or "factor" -- not always "solve for x"
    - Include the operation framing in problemText (e.g. "Simplify the expression:", "Determine the value of:", "A store sells...")
    - For exponent topics (Grade 8, 8.EE.A.1): generate problems using: product rule (a^m × a^n), quotient rule (a^m / a^n), power of a power ((a^m)^n), zero exponent (a^0 = 1), negative exponents (a^-n = 1/a^n), rational bases ((1/2)^3), combining bases ((2·3)^n). Set operationType "simplify" or "evaluate". Express answers as a single power or fraction.
    - For scientific notation topics (Grade 8, 8.EE.A.3/A.4): generate problems for: converting standard ↔ scientific notation (a × 10^n where 1 ≤ a < 10), multiplying/dividing numbers in scientific notation, or adding/subtracting numbers in scientific notation. Include real-world context (distances, populations, storage sizes) when appropriate. Express answers in proper scientific notation.

    Return a STRICT JSON object with no markdown formatting. The object must have these keys:
    {
      "problemText": "The clear, student-facing question (for word problems, include the full narrative -- keep it concise)",
      "initialEquation": "Equation or expression for non-word problems. Use '?' for word problems (student sets up equation)",
      "type": "equation" | "word" | "visual",
      "operationType": "solve" | "simplify" | "evaluate" | "determine" | "factor",
      "visualContent": [],
      "visualData": { "points": [], "lines": [], "shapes": [] },
      "solutionData": [{ "x": 0, "y": 0 }],
      "solution": "The correct answer value (number or string)",
      "solutionType": "number" | "text",
      "hints": ["Hint 1", "Hint 2"]
    }

    For "visualContent": include tables, diagrams, or descriptions when they aid understanding.
    - Table format: { "type": "table", "headers": ["x", "y"], "rows": [["1", "3"], ["2", "5"]], "caption": "..." }
    - Diagram format: { "type": "diagram", "description": "Detailed description of the figure, shape, graph, or diagram" }
    - Include visualContent for: geometry problems (diagram of shape), data/statistics problems (table of values), function problems (table of x/y pairs), word problems with spatial context (diagram of scenario).
    - Omit or use [] for pure algebra where no visual aids are needed.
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
            difficulty: "adaptive",
            operationType: problem.operationType || "solve"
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
            operationType: "solve",
            problemText: "Plot a point at (4, 4).",
            initialEquation: "Plot Point",
            topic: topic || "Geometry",
            subtopic: "Practice Problem",
            difficulty: "intro",
            hints: ["Use the Point tool", "Click on (4,4)"],
            visualData: { points: [], lines: [], shapes: [] },
            solutionData: [{ x: 4, y: 4 }]
        };
    }

    return {
        id: `fallback-${Date.now()}`,
        type: "equation",
        operationType: "solve",
        topic: topic || "Algebra",
        subtopic: "Practice Problem",
        problemText: `Solve for x:`,
        initialEquation: "2x + 10 = 20",
        solution: 5,
        solutionType: "number",
        hints: ["Subtract 10 from both sides", "Divide both sides by 2"]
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
      "problemType": "linear_equation" | "quadratic_equation" | "system_equation" | "expression_simplification" | "word_problem" | "evaluation" | "geometric_proof" | "other",
      "operationType": "solve" | "simplify" | "evaluate" | "determine" | "factor",
      "initialState": {
        "equation": "The starting equation or expression string",
        "equations": ["eq1", "eq2"], // REQUIRED if type is "system_equation"
        "fullText": "..." // The complete problem text for word problems
      },
      "displayConfig": {
         "mode": "algebraic_steps",
         "showGraph": boolean
      },
      "metadata": {
         "variable": "x",
         "topic": "best guess topic",
         "difficulty": "estimated difficulty"
      }
    }

    Rules:
    - Standardize the equation format (use * for multiplication, / for division).
    - If it's a system, set "problemType": "system_equation" and use "equations" array in initialState.
    - If input has multiple equations (separated by comma, newline, or implication), treat as system.
    - If input is a word problem or story problem, set "problemType": "word_problem", put the full text in "fullText", and extract the equation into "equation".
    - If input asks to simplify an expression (no = sign, or says "simplify"), set "problemType": "expression_simplification" and "operationType": "simplify".
    - If input asks to evaluate, determine, or find a value, set the appropriate "operationType".
    - If input is just an equation like "x+5=10", assume "linear_equation" with "operationType": "solve".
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
    4. If the problem is a simplification (no = sign), track the expression as it simplifies step by step. Set "isSolved" when fully simplified.
    5. If the problem is an evaluation, show substitution and arithmetic steps.
    6. For word problems, the state may contain "fullText" -- operate on the "equation" field while preserving "fullText".
    8. The "equation" field may not contain an = sign for simplification problems. This is valid.
    9. If the command is invalid or ambiguous or mathematically impossible, return "isValid": false.
    10. OUTPUT STRICT MATH ONLY in the "equation" field. No markdown, no bold, no latex delimiters.
    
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

    const prompt = `You are a handwriting-to-text converter for a student with dysgraphia (a condition affecting handwriting legibility).
Analyze this image of handwritten student work and produce a clean, readable digital version.

Rules:
1. PRESERVE EVERYTHING. Capture every equation, note, label, number, word, annotation, and mark on the page. When in doubt, include it rather than omit it.
2. Maintain the logical layout and structure. Use line breaks and spacing to mirror the original organization.
3. For math equations, use clean standard notation (e.g., 2x + 5 = 15). Interpret messy symbols generously:
   - A mark that could be + or t in a math context is likely +
   - Ambiguous digits (6 vs 0, 1 vs 7, 5 vs S) should be resolved by mathematical context
   - Superscripts that look like small numbers next to variables are likely exponents
4. For mixed content (text paragraphs alongside equations, word problems with math), preserve both. Do not strip out prose to keep only math.
5. For diagrams, drawings, graphs, or visual elements, describe them in [brackets] with as much detail as visible (e.g., [Right triangle with legs labeled 3 and 4, hypotenuse labeled c, right angle marked at bottom-left]).
6. For crossed-out or erased work, include it with ~~strikethrough~~ notation so the student can see what they changed.
7. Fix obvious spelling errors in written notes but preserve the student's own words, phrasing, and voice.
8. If there are numbered problems, keep the numbering intact.
9. For tables or organized data, use aligned spacing or simple ASCII table formatting.
10. Use plain text only - no markdown headers, no bold, no bullet formatting beyond what the student wrote.
11. Be maximally generous in interpretation - messy handwriting is expected. Make your best guess for every mark rather than omitting anything.
12. If a word or symbol is truly unreadable, write [unclear] rather than skipping it.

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

/**
 * Applies a student's correction instruction to a selected portion of cleanup text.
 * Only the selected range is modified; the rest of the document is preserved.
 *
 * @param {string} fullText       - The complete current cleaned text
 * @param {string} selectedText   - The highlighted substring the student wants to fix
 * @param {string} instruction    - The student's correction (typed or transcribed)
 * @returns {Promise<{ correctedSelection: string }>}
 */
export const applyCleanupCorrection = async (fullText, selectedText, instruction) => {
    if (!model) throw new Error('Gemini not initialized.');

    const prompt = `A student is reviewing their OCR-cleaned handwritten work and wants to correct a specific section.

Full document (for context only — do NOT modify it):
"""
${fullText}
"""

Selected text to correct:
"""
${selectedText}
"""

Student's correction instruction: "${instruction}"

Apply the correction to the selected text ONLY. Return ONLY the corrected replacement for the selected portion — no extra commentary, no explanation, no surrounding text from the document.`;

    try {
        const result = await model.generateContent(prompt);
        const correctedSelection = result.response.text().trim();
        return { correctedSelection };
    } catch (error) {
        console.error('Cleanup correction error:', error);
        throw new Error('Could not apply correction. Please try again.');
    }
};
