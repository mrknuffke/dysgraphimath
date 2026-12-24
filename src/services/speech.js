import { askAI, filePart, withoutFences } from './geminiProxy';
import { UserError } from '../utils/userError';

const MAX_BYTES = 3 * 1024 * 1024; // Vercel refuses requests over 4.5 MB, and base64 adds a third

// Safari records audio/mp4, which isn't on Google's list. The same format under the name audio/m4a is.
const GOOGLE_NAMES = { 'audio/mp4': 'audio/m4a' };

const PROMPT = `Write down what the student says in this recording. They are working on math.

- Write math in symbols: "two x plus five equals fifteen" is 2x + 5 = 15, "x squared" is x^2, "x over two" is x/2, "the square root of nine" is sqrt(9), "less than or equal to" is <=.
- Keep everything else in their words. "Subtract five from both sides" is: subtract 5 from both sides.
- Write exactly what they said, even if the math is wrong. Do not correct it, simplify it, solve it or finish it.
- Leave out "um", "uh" and false starts.
- If nobody speaks, answer with the single word NOTHING.

Answer with the words only.`;

function toDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

/**
 * @param {Blob} recording
 * @returns {Promise<string>} what was said, with math in symbols
 * @throws {UserError}
 */
export async function transcribeSpeech(recording) {
    if (!recording?.size) throw new UserError("I didn't get any sound. Try again.", 'no_sound');
    if (recording.size > MAX_BYTES) throw new UserError('That recording is too long. Try a shorter one.', 'too_big');
    const part = filePart(await toDataUrl(recording));
    // "audio/webm;codecs=opus" has already lost its codecs here.
    part.inlineData.mimeType = GOOGLE_NAMES[part.inlineData.mimeType] ?? part.inlineData.mimeType;
    const text = withoutFences(await askAI([PROMPT, part]));
    if (!text || /^nothing\.?$/i.test(text)) throw new UserError("I didn't hear any words. Try again, a little closer to the device.", 'no_sound');
    return text;
}
