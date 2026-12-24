import { logger } from '../utils/logger';
import { UserError } from '../utils/userError';

const PASSCODE_KEY = 'familyPasscode';
const TIMEOUT_MS = 65_000;

const MESSAGES = {
    passcode_required: 'The AI needs the family passcode.',
    too_many_tries: 'Too many wrong passcodes. Wait 10 minutes, then try again.',
    not_set_up: 'The AI passcode is too short. In Vercel, make FAMILY_PASSCODE at least 8 letters or numbers or remove it, then redeploy.',
    no_key: 'The AI has no Google key. In Vercel, set GEMINI_API_KEY, then redeploy.',
    key_refused: 'Google refused the AI key. Check GEMINI_API_KEY in Vercel.',
    busy: 'The AI is busy. Wait a minute, then try again.',
    slow: 'The AI took too long. Try again.',
    too_big: 'That file is too big to send. Try a photo of just one page.',
    unreadable: "The AI couldn't open that. Try a different photo or recording.",
    blocked: "The AI wouldn't answer that one. Try again, or type it instead.",
    offline: "I can't reach the internet. Check the connection, then try again.",
    unavailable: "The AI isn't working right now. Try again later.",
};

const aiError = (code) => new UserError(MESSAGES[code] ?? MESSAGES.unavailable, code);

// ── Asking for the passcode ─────────────────────────────────────────────────

let showPrompt = null;
let pendingPrompt = null;

/** PasscodeModal registers here. `prompt(wasWrong)` resolves to what was typed, or null. */
export function setPasscodePrompt(prompt) {
    showPrompt = prompt;
}

function askForPasscode(wasWrong) {
    // Requests that fail together share one question.
    pendingPrompt ??= Promise.resolve(showPrompt?.(wasWrong) ?? null).finally(() => { pendingPrompt = null; });
    return pendingPrompt;
}

// ── Requests ────────────────────────────────────────────────────────────────

async function send(contents, passcode) {
    let response;
    try {
        response = await fetch('/api/gemini', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents, passcode }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
    } catch (error) {
        return { code: error.name === 'TimeoutError' ? 'slow' : 'offline' };
    }
    const data = await response.json().catch(() => ({}));
    if (response.ok && typeof data.text === 'string') return data;
    // Vercel answers these itself, without a code.
    if (response.status === 413) return { code: 'too_big' };
    if (response.status === 504) return { code: 'slow' };
    return { code: data.code ?? 'unavailable' };
}

/**
 * Sends text and files to Gemini through /api/gemini and returns its answer.
 * If the server wants the family passcode, asks for it and sends the same request again.
 * @param {string | Array} contents
 * @returns {Promise<string>}
 * @throws {UserError} with a message that can be shown as is
 */
export async function askAI(contents) {
    for (;;) {
        const passcode = localStorage.getItem(PASSCODE_KEY) ?? '';
        const { text, code } = await send(contents, passcode);
        if (text !== undefined) return text;

        if (code === 'passcode_required' || code === 'passcode_wrong') {
            const saved = localStorage.getItem(PASSCODE_KEY) ?? '';
            if (saved !== passcode) continue; // another request just got a new one
            const entered = await askForPasscode(code === 'passcode_wrong');
            if (!entered) throw aiError('passcode_required');
            localStorage.setItem(PASSCODE_KEY, entered);
            continue;
        }
        logger.error('AI request failed:', code);
        throw aiError(code);
    }
}

/** A file for `askAI`, from the data URL that FileReader and canvases produce. */
export function filePart(dataUrl) {
    const [, mimeType, data] = dataUrl.match(/^data:([^;,]+)[^,]*,(.*)$/s);
    return { inlineData: { mimeType, data } };
}

/** Drops the ``` fences Gemini sometimes adds around an answer. */
export const withoutFences = (text) => text.replace(/^\s*```[a-z]*\s*$/gim, '').trim();
