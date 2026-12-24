import { createHash, timingSafeEqual } from "node:crypto";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Google retires dated models (gemini-2.0-flash went dark on 2026-06-01 and took
// every AI feature here with it). This alias always points at the current Flash
// model. Set GEMINI_MODEL to pin a specific one.
const DEFAULT_MODEL = "gemini-flash-latest";

const MIN_PASSCODE = 8; // letters and numbers, after spaces and punctuation are dropped
const MAX_WRONG_TRIES = 10;
const LOCK_MS = 10 * 60 * 1000;
const MAX_PER_MINUTE = 30;
const MAX_TEXT = 100_000;
const DEADLINE_MS = 50_000; // under the 60 seconds vercel.json allows
const RETRY_AFTER_MS = 800;

// Kept in memory, so each running copy of the function counts for itself. That
// slows down guessing and runaway loops. It is not an exact quota.
const wrongTries = new Map(); // address -> { count, since }
let recentRequests = [];

export function resetLimits() {
    wrongTries.clear();
    recentRequests = [];
}

const fail = (status, code) => ({ status, body: { code } });

/** Spelling is what counts: capitals, spaces and punctuation don't. */
const normalize = (text) => String(text ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const digest = (text) => createHash("sha256").update(text).digest();

function checkPasscode(given, expected, address) {
    if (normalize(expected).length < MIN_PASSCODE) {
        console.error(`FAMILY_PASSCODE is missing or has fewer than ${MIN_PASSCODE} letters and numbers.`);
        return fail(503, "not_set_up");
    }
    const now = Date.now();
    for (const [key, t] of wrongTries) if (now - t.since > LOCK_MS) wrongTries.delete(key);
    const tries = wrongTries.get(address);
    if (tries?.count >= MAX_WRONG_TRIES) return fail(429, "too_many_tries");
    if (!normalize(given)) return fail(401, "passcode_required");
    if (!timingSafeEqual(digest(normalize(given)), digest(normalize(expected)))) {
        wrongTries.set(address, { count: (tries?.count ?? 0) + 1, since: now });
        return fail(401, "passcode_wrong");
    }
    wrongTries.delete(address);
    return null;
}

function overLimit() {
    const now = Date.now();
    recentRequests = recentRequests.filter((t) => now - t < 60_000);
    if (recentRequests.length >= MAX_PER_MINUTE) return true;
    recentRequests.push(now);
    return false;
}

/** Text and files only, so a caller can't switch on other paid Gemini features. */
function isValidContents(contents) {
    const parts = Array.isArray(contents) ? contents : [contents];
    let length = 0;
    const valid = parts.length > 0 && parts.every((part) => {
        const text = typeof part === "string" ? part : part?.text;
        if (typeof text === "string") length += text.length;
        return typeof text === "string"
            || (typeof part?.inlineData?.data === "string" && typeof part.inlineData.mimeType === "string");
    });
    return valid && length > 0 && length <= MAX_TEXT;
}

function describeFailure(error) {
    if (error.name === "AbortError" || /abort/i.test(error.message)) return fail(504, "slow");
    if (error.status === 429 || error.status === 503) return fail(429, "busy");
    if (error.status === 401 || error.status === 403 || /api[ _]key/i.test(error.message)) return fail(502, "key_refused");
    if (error.response) return fail(422, "blocked"); // Gemini answered but withheld the text
    if (error.status === 400) return fail(422, "unreadable");
    return fail(502, "unavailable");
}

/**
 * Shared by the Vercel function and the Vite dev server. Returns { status, body },
 * where body is { text } or { code }. The browser words the codes (services/geminiProxy.js).
 */
export async function handleGeminiRequest(body, env, { address = "unknown", needsPasscode = true } = {}) {
    if (needsPasscode) {
        const refused = checkPasscode(body?.passcode, env.FAMILY_PASSCODE, address);
        if (refused) return refused;
    }
    if (!env.GEMINI_API_KEY) {
        console.error("GEMINI_API_KEY is missing on server.");
        return fail(503, "no_key");
    }
    if (!isValidContents(body?.contents)) return fail(400, "bad_request");
    if (overLimit()) return fail(429, "busy");

    const model = env.GEMINI_MODEL || DEFAULT_MODEL;
    const client = new GoogleGenerativeAI(env.GEMINI_API_KEY)
        .getGenerativeModel({ model, generationConfig: { maxOutputTokens: 16384 } });
    const deadline = Date.now() + DEADLINE_MS;
    for (let attempt = 1; ; attempt++) {
        try {
            const result = await client.generateContent(body.contents, { timeout: deadline - Date.now() });
            return { status: 200, body: { text: result.response.text() } };
        } catch (error) {
            // Google is briefly overloaded now and then. A second try usually works.
            if (attempt === 1 && error.status >= 500 && Date.now() + 10_000 < deadline) {
                await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER_MS));
                continue;
            }
            console.error(`Gemini API error (${model}):`, error);
            return describeFailure(error);
        }
    }
}
