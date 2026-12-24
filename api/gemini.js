/* global process */
import { handleGeminiRequest } from "./_gemini.js";

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return res.status(405).json({ code: "bad_request" });
    }
    const address = req.headers["x-real-ip"] || "unknown"; // set by Vercel
    const { status, body } = await handleGeminiRequest(req.body, process.env, { address });
    return res.status(status).json(body);
}
