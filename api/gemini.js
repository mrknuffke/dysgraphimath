import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        console.error("GEMINI_API_KEY is missing on server.");
        return res.status(500).json({ error: 'Server misconfiguration' });
    }

    try {
        const { contents, model: modelName } = req.body;

        if (!contents) {
            return res.status(400).json({ error: 'Missing contents' });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName || "gemini-2.0-flash" });

        const result = await model.generateContent(contents);
        const response = await result.response;
        const text = response.text();

        return res.status(200).json({ text });
    } catch (error) {
        console.error("Gemini API Error:", error);
        return res.status(500).json({
            error: error.message || 'Error processing request',
            details: error.toString()
        });
    }
}
