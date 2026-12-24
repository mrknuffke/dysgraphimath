import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const generateContent = vi.fn();
const getGenerativeModel = vi.fn(() => ({ generateContent }));
vi.mock('@google/generative-ai', () => ({
    GoogleGenerativeAI: class { getGenerativeModel(...args) { return getGenerativeModel(...args); } },
}));
const { handleGeminiRequest, resetLimits } = await import('../../api/_gemini.js');

const ENV = { GEMINI_API_KEY: 'k', FAMILY_PASSCODE: 'Purple-Otter 42' };
const ask = (extra = {}, env = ENV, options) => handleGeminiRequest({ contents: 'x', passcode: 'purpleotter42', ...extra }, env, options);
const failure = (props) => Object.assign(new Error(props.message ?? 'failed'), props);

beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    resetLimits();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    generateContent.mockReset().mockResolvedValue({ response: { text: () => 'hi' } });
});
afterEach(() => vi.useRealTimers());

describe('AI endpoint: passcode', () => {
    it('answers with the right passcode, whatever its capitals, spaces and dashes', async () => {
        for (const passcode of ['Purple-Otter 42', 'purpleotter42', ' PURPLE otter 42. ']) {
            expect(await ask({ passcode })).toEqual({ status: 200, body: { text: 'hi' } });
        }
    });
    it('never reaches Google without it', async () => {
        expect(await ask({ passcode: undefined })).toEqual({ status: 401, body: { code: 'passcode_required' } });
        expect(await ask({ passcode: ' - ' })).toMatchObject({ body: { code: 'passcode_required' } });
        for (const passcode of ['purpleotter4', 'purpleotter421', { length: 12 }, ['purpleotter4'], 7]) {
            expect(await ask({ passcode })).toEqual({ status: 401, body: { code: 'passcode_wrong' } });
        }
        expect(generateContent).not.toHaveBeenCalled();
    });
    it('stays shut when the passcode set up is too short to protect anything', async () => {
        for (const FAMILY_PASSCODE of ['1234', '-- 1234 --', '   ']) {
            expect(await ask({ passcode: FAMILY_PASSCODE }, { ...ENV, FAMILY_PASSCODE })).toEqual({ status: 503, body: { code: 'not_set_up' } });
        }
        expect(generateContent).not.toHaveBeenCalled();
    });
    it('locks an address after ten wrong tries, for ten minutes, and nobody else', async () => {
        const home = { address: '1.1.1.1' };
        for (let i = 0; i < 10; i++) await ask({ passcode: `wrong guess ${i}` }, ENV, home);
        expect(await ask({}, ENV, home)).toEqual({ status: 429, body: { code: 'too_many_tries' } });
        expect((await ask({}, ENV, { address: '2.2.2.2' })).status).toBe(200);
        vi.advanceTimersByTime(10 * 60 * 1000 + 1);
        expect((await ask({}, ENV, home)).status).toBe(200);
    });
    it('does not count a missing passcode as a wrong try', async () => {
        for (let i = 0; i < 12; i++) await ask({ passcode: '' });
        expect((await ask()).status).toBe(200);
    });
    it('is optional: with none set up, nobody is asked', async () => {
        for (const FAMILY_PASSCODE of [undefined, '']) {
            expect((await ask({ passcode: undefined }, { ...ENV, FAMILY_PASSCODE })).status).toBe(200);
        }
    });
});

describe('AI endpoint: requests', () => {
    it('uses the evergreen model and ignores any model the browser asks for', async () => {
        await ask({ model: 'expensive-model' });
        expect(getGenerativeModel).toHaveBeenCalledWith(expect.objectContaining({ model: 'gemini-flash-latest' }));
        await ask({}, { ...ENV, GEMINI_MODEL: 'pinned' });
        expect(getGenerativeModel).toHaveBeenLastCalledWith(expect.objectContaining({ model: 'pinned' }));
    });
    it('only passes on text and files', async () => {
        const file = { inlineData: { mimeType: 'image/png', data: 'AA' } };
        expect((await ask({ contents: ['read this', file] })).status).toBe(200);
        expect((await ask({ contents: [{ text: 'read this' }, file] })).status).toBe(200);
        for (const contents of [undefined, '', [], [file], { contents: [], tools: [{}] }, ['x', { functionCall: {} }], [null], 'x'.repeat(100_001)]) {
            expect((await ask({ contents })).body).toEqual({ code: 'bad_request' });
        }
    });
    it('stops a runaway loop', async () => {
        for (let i = 0; i < 30; i++) await ask();
        expect(await ask()).toEqual({ status: 429, body: { code: 'busy' } });
        vi.advanceTimersByTime(60_001);
        expect((await ask()).status).toBe(200);
    });
});

describe('AI endpoint: failures', () => {
    it('says what went wrong without leaking details', async () => {
        const cases = [
            [{ status: 429 }, 'busy'], [{ status: 403 }, 'key_refused'], [{ status: 400, message: 'API key not valid' }, 'key_refused'],
            [{ status: 400, message: 'Unable to process input image' }, 'unreadable'], [{ status: 404, message: '404 models/secret-project' }, 'unavailable'],
            [{ message: 'Request aborted when fetching secret-project' }, 'slow'], [{ response: {} }, 'blocked'], [{}, 'unavailable'],
        ];
        for (const [props, code] of cases) {
            generateContent.mockRejectedValue(failure(props));
            const r = await ask();
            expect(r.body).toEqual({ code });
            expect(r.status).toBeGreaterThanOrEqual(400);
        }
        expect((await ask({}, { FAMILY_PASSCODE: ENV.FAMILY_PASSCODE })).body).toEqual({ code: 'no_key' });
    });
    it('tries once more when Google is overloaded', async () => {
        generateContent.mockRejectedValueOnce(failure({ status: 503 }));
        const first = ask();
        await vi.runAllTimersAsync();
        expect((await first).status).toBe(200);
        generateContent.mockRejectedValue(failure({ status: 503 }));
        const second = ask();
        await vi.runAllTimersAsync();
        expect((await second).body).toEqual({ code: 'busy' });
        expect(generateContent).toHaveBeenCalledTimes(4);
    });
});
