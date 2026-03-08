/**
import { logger } from '../utils/logger';
 * Client-side proxy to call the Vercel serverless function.
 * This replaces direct calls to GoogleGenerativeAI on the client.
 */
export const geminiProxy = {
    getGenerativeModel: ({ model }) => {
        return {
            generateContent: async (contents) => {
                try {
                    const response = await fetch('/api/gemini', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            contents,
                            model
                        })
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.error || `Server error: ${response.status}`);
                    }

                    const data = await response.json();

                    // Mimic the GoogleGenerativeAI response structure
                    return {
                        response: {
                            text: () => data.text
                        }
                    };
                } catch (error) {
                    logger.error("Gemini Proxy Error:", error);
                    throw error;
                }
            }
        };
    }
};

// Mocking the main class structure if needed, but we mostly need getGenerativeModel
export class GoogleGenerativeAIProxy {
    constructor(apiKey) {
        // API key is ignored on client, handled on server
        this.apiKey = apiKey;
    }

    getGenerativeModel(config) {
        return geminiProxy.getGenerativeModel(config);
    }
}
