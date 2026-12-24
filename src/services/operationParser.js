import { GoogleGenerativeAIProxy as GoogleGenerativeAI } from "./geminiProxy";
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
    const model = genAI.getGenerativeModel();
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
