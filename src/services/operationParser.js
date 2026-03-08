import { GoogleGenerativeAIProxy as GoogleGenerativeAI } from "./geminiProxy";
import { VALID_OPERATIONS } from "./equationSolver";
import { logger } from '../utils/logger';

const genAI = new GoogleGenerativeAI("dummy-key");

// ─── Helpers ────────────────────────────────────────────────────────────────

function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (typeof reader.result === 'string') {
                resolve(reader.result.split(',')[1]);
            } else {
                reject(new Error("Failed to convert blob to base64"));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

// ─── Client-side math speech normalization ───────────────────────────────────
//
// Applied after Stage 1 transcription as a guaranteed post-processing step.
// This means normalization does not depend on Gemini following prompt instructions.
// Idempotent: safe to apply to text that Gemini already partially normalized.

const SPOKEN_NUMBERS = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
    six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
    sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
    thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
    hundred: 100
};

function normalizeMathSpeech(text) {
    let out = text;

    // Number words → digits (common spoken numbers)
    const numPattern = new RegExp(`\\b(${Object.keys(SPOKEN_NUMBERS).join('|')})\\b`, 'gi');
    out = out.replace(numPattern, m => SPOKEN_NUMBERS[m.toLowerCase()] ?? m);

    // Math symbols — order matters (multi-word before single-word)
    out = out.replace(/\bmultiplied\s+by\b/gi, '*');
    out = out.replace(/\bdivided\s+by\b/gi, '/');
    out = out.replace(/\bto\s+the\s+power\s+of\s+(\S+)/gi, '^$1');
    out = out.replace(/\bsquare\s+root\s+of\b/gi, 'sqrt');
    // Ensure "x squared" becomes "x^2" not "x ^2", and "x cubed" becomes "x^3"
    out = out.replace(/\b([a-z])\s+squared\b/gi, '$1^2');
    out = out.replace(/\b([a-z])\s+cubed\b/gi, '$1^3');
    out = out.replace(/\bsquared\b/gi, '^2');
    out = out.replace(/\bcubed\b/gi, '^3');
    out = out.replace(/\bequals?\b/gi, '=');
    out = out.replace(/\bplus\b/gi, '+');
    out = out.replace(/\bminus\b/gi, '-');
    out = out.replace(/\btimes\b/gi, '*');

    return out.trim();
}

// ─── Stage 1: Pure transcription ─────────────────────────────────────────────
//
// Goal: convert spoken audio to text, applying math-symbol normalisation.
// Gemini handles the bulk; normalizeMathSpeech() guarantees common cases.

export async function transcribeAudio(audioBlob) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const mimeType = audioBlob.type || 'audio/webm';

    const prompt = `Transcribe the spoken audio exactly.

For mathematical speech, convert spoken words to symbolic notation where possible:
- "equals" → "="   |  "plus" → "+"   |  "minus" / "negative" → "-"
- "times" / "multiplied by" → "*"    |  "divided by" / "over" → "/"
- "squared" → "^2"   |  "cubed" → "^3"
- "to the power of N" / "to the Nth" → "^N"
- "square root of X" → "sqrt(X)"
- Number words → digits where they appear in math context

Return ONLY the transcribed text. No explanation.`;

    try {
        const audioData = await blobToBase64(audioBlob);
        const result = await model.generateContent([
            { text: prompt },
            { inlineData: { mimeType, data: audioData } }
        ]);
        const raw = result.response.text().trim();
        // Apply deterministic post-processing to catch anything Gemini missed
        const text = normalizeMathSpeech(raw);
        return { text };
    } catch (error) {
        logger.error("Transcription error:", error);
        return { error: error.message || "Unknown transcription error" };
    }
}


// ─── Stage 2: Text-only semantic intent parsing ───────────────────────────────
//
// DEPRECATED: This function is no longer used in the main app flow.
// Voice commands now use the same pipeline as text commands (handleCommand in App.jsx),
// which includes regex parsing + Gemini fallback via executeMathStep.
//
// This function constrained voice to VALID_OPERATIONS, while text could do anything.
// The new architecture unifies both input methods for consistency and flexibility.

async function parseTextIntent(text, currentEquation) {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    // Build a human-readable operations reference from the canonical map
    const operationsList = Object.entries(VALID_OPERATIONS)
        .map(([id, desc]) => `  "${id}": ${desc}`)
        .join('\n');

    const prompt = `You are parsing a student's math command for solving this equation: ${currentEquation}

Student said: "${text}"

Match their intent to the BEST operation from the list below. Use your mathematical reasoning — do not require an exact phrase match.

Valid operations:
${operationsList}

Special return rules:
- For operations that need a number (add/subtract/multiply/divide/power/root), put it in "value".
- For "solve", put the answer value in "value".
- For "replace_term", use: "value": { "target": "old", "replacement": "new" }
- For all others, "value" should be null.
- NUMBER WORDS must be converted to digits.
- Only set isValid=false if the command is completely unrelated to math or incomprehensible.

Return ONLY valid JSON:
{
  "operation": "<operation_id>",
  "value": <number | string | object | null>,
  "isValid": true | false,
  "reason": "<brief explanation>",
  "transcript": "${text}"
}`;

    const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Voice processing timed out")), 15000)
    );

    try {
        const result = await Promise.race([
            model.generateContent(prompt),
            timeoutPromise
        ]);
        const responseText = result.response.text();
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            return { operation: null, value: null, isValid: false, reason: "Could not parse response.", transcript: text };
        }
        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        logger.error("Intent parsing error:", error);
        return {
            operation: null,
            value: null,
            isValid: false,
            reason: error.message === "Voice processing timed out"
                ? "Processing took too long. Please try again."
                : "Error communicating with AI service.",
            transcript: text
        };
    }
}

// ─── Public API ───────────────────────────────────────────────────────────────
//
// DEPRECATED: parseVoiceCommand() is no longer used.
// Voice commands now transcribe audio, then pass the text directly to handleCommand()
// in App.jsx, which uses the same pipeline as typed text (regex + Gemini fallback).
//
// This eliminates the VALID_OPERATIONS bottleneck and allows voice to handle
// strategic intents like "set equal to zero" that previously failed.

// Old function kept for reference but no longer exported
async function parseVoiceCommand_DEPRECATED(audioBlob, currentEquation) {
    if (!genAI) {
        return { operation: null, value: null, isValid: false, reason: "Gemini API Key is missing.", transcript: "" };
    }

    const transcription = await transcribeAudio(audioBlob);
    if (transcription.error || !transcription.text) {
        return {
            operation: null, value: null, isValid: false,
            reason: transcription.error || "Could not transcribe audio.",
            transcript: ""
        };
    }

    return parseTextIntent(transcription.text, currentEquation);
}
