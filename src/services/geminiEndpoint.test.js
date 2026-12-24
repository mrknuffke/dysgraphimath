import { describe, it, expect, vi, beforeEach } from 'vitest';

const generateContent = vi.fn();
const getGenerativeModel = vi.fn(() => ({ generateContent }));
vi.mock('@google/generative-ai', () => ({
    GoogleGenerativeAI: class { getGenerativeModel(...args) { return getGenerativeModel(...args); } },
}));
const { handleGeminiRequest } = await import('../../api/_gemini.js');

describe('AI endpoint', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        generateContent.mockResolvedValue({ response: { text: () => 'hi' } });
    });

    it('uses the evergreen model and ignores any model the browser asks for', async () => {
        const r = await handleGeminiRequest({ contents: 'x', model: 'expensive-model' }, { GEMINI_API_KEY: 'k' });
        expect(r).toEqual({ status: 200, body: { text: 'hi' } });
        expect(getGenerativeModel).toHaveBeenCalledWith({ model: 'gemini-flash-latest' });
    });
    it('lets GEMINI_MODEL pin a model', async () => {
        await handleGeminiRequest({ contents: 'x' }, { GEMINI_API_KEY: 'k', GEMINI_MODEL: 'pinned' });
        expect(getGenerativeModel).toHaveBeenCalledWith({ model: 'pinned' });
    });
    it('reports failures without leaking details', async () => {
        generateContent.mockRejectedValue(new Error('404 models/secret-project'));
        const r = await handleGeminiRequest({ contents: 'x' }, { GEMINI_API_KEY: 'k' });
        expect(r.status).toBe(502);
        expect(JSON.stringify(r)).not.toContain('secret');
        expect((await handleGeminiRequest({ contents: 'x' }, {})).status).toBe(500);
        expect((await handleGeminiRequest({}, { GEMINI_API_KEY: 'k' })).status).toBe(400);
    });
});
