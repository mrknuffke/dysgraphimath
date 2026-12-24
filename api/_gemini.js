import { GoogleGenerativeAI } from "@google/generative-ai";

// Google retires dated models (gemini-2.0-flash went dark on 2026-06-01 and took
// every AI feature here with it). This alias always points at the current Flash
// model. Set GEMINI_MODEL to pin a specific one.
const DEFAULT_MODEL = "gemini-flash-latest";

/** Shared by the Vercel function and the Vite dev server. Returns { status, body }. */
export async function handleGeminiRequest(body, env) {
    if (!env.GEMINI_API_KEY) {
        console.error("GEMINI_API_KEY is missing on server.");
        return { status: 500, body: { error: "Server misconfiguration" } };
    }
    if (!body?.contents) {
        return { status: 400, body: { error: "Missing contents" } };
    }
    const model = env.GEMINI_MODEL || DEFAULT_MODEL;
    try {
        const client = new GoogleGenerativeAI(env.GEMINI_API_KEY).getGenerativeModel({ model });
        const result = await client.generateContent(body.contents);
        return { status: 200, body: { text: result.response.text() } };
    } catch (error) {
        console.error(`Gemini API error (${model}):`, error);
        return { status: 502, body: { error: "The AI service could not answer." } };
    }
}
