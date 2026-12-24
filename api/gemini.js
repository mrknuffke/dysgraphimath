/* global process */
import { handleGeminiRequest } from "./_gemini.js";

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method Not Allowed" });
    }
    const { status, body } = await handleGeminiRequest(req.body, process.env);
    return res.status(status).json(body);
}
