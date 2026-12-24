import { describe, it, expect, vi, beforeEach } from 'vitest';
import { askAI, filePart, setPasscodePrompt, withoutFences } from './geminiProxy';
import { readHandwriting, readProblems } from './ocrService';
import { transcribeSpeech } from './speech';
import { fitWithin } from '../utils/prepareFile';

const store = new Map();
vi.stubGlobal('localStorage', { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) });
vi.stubGlobal('FileReader', class {
    readAsDataURL(blob) {
        blob.arrayBuffer().then(b => {
            this.result = `data:${blob.type};base64,${Buffer.from(b).toString('base64')}`;
            this.onload();
        });
    }
});
const reply = (status, body) => ({ ok: status === 200, status, json: async () => { if (body === undefined) throw new Error('not JSON'); return body; } });
const fetch = vi.fn();
vi.stubGlobal('fetch', fetch);
const sent = (call = 0) => JSON.parse(fetch.mock.calls[call][1].body);
const answers = (text) => fetch.mockResolvedValue(reply(200, { text }));
/** A server that wants this passcode. */
const locked = (code) => fetch.mockImplementation(async (_, { body }) => {
    const { passcode } = JSON.parse(body);
    if (passcode === code) return reply(200, { text: 'hi' });
    return reply(401, { code: passcode ? 'passcode_wrong' : 'passcode_required' });
});

beforeEach(() => {
    store.clear();
    fetch.mockReset();
    setPasscodePrompt(null);
    vi.spyOn(console, 'error').mockImplementation(() => {});
});

describe('askAI', () => {
    it('asks for the passcode, sends the request again, and remembers it', async () => {
        locked('open sesame');
        const prompt = vi.fn().mockResolvedValueOnce('oops').mockResolvedValueOnce('open sesame');
        setPasscodePrompt(prompt);
        expect(await askAI('x')).toBe('hi');
        expect(prompt.mock.calls).toEqual([[false], [true]]);
        expect(await askAI('x')).toBe('hi');
        expect(prompt).toHaveBeenCalledTimes(2);
    });
    it('asks once for requests that fail together', async () => {
        locked('open sesame');
        const prompt = vi.fn(async () => 'open sesame');
        setPasscodePrompt(prompt);
        expect(await Promise.all([askAI('a'), askAI('b')])).toEqual(['hi', 'hi']);
        expect(prompt).toHaveBeenCalledTimes(1);
    });
    it('gives up when the passcode is not entered, and asks again next time', async () => {
        locked('open sesame');
        const prompt = vi.fn(async () => null);
        setPasscodePrompt(prompt);
        await expect(askAI('x')).rejects.toMatchObject({ name: 'UserError', code: 'passcode_required' });
        await expect(askAI('x')).rejects.toThrow('family passcode');
        expect(prompt).toHaveBeenCalledTimes(2);
    });
    it('explains failures, including the ones Vercel answers itself', async () => {
        const cases = [[reply(413), /too big/], [reply(504), /too long/], [reply(429, { code: 'busy' }), /busy/],
            [reply(503, { code: 'not_set_up' }), /FAMILY_PASSCODE/], [reply(500), /isn't working/], [reply(200, {}), /isn't working/]];
        for (const [response, message] of cases) {
            fetch.mockResolvedValue(response);
            await expect(askAI('x')).rejects.toThrow(message);
        }
        fetch.mockRejectedValue(new TypeError('Failed to fetch'));
        await expect(askAI('x')).rejects.toThrow(/internet/);
    });
});

describe('what gets sent', () => {
    it('reads the type from the file and drops extras like codecs', () => {
        expect(filePart('data:audio/webm;codecs=opus;base64,AAAA')).toEqual({ inlineData: { mimeType: 'audio/webm', data: 'AAAA' } });
        expect(filePart('data:image/jpeg;base64,/9j/')).toEqual({ inlineData: { mimeType: 'image/jpeg', data: '/9j/' } });
    });
    it('sends iPad recordings under a name Google accepts', async () => {
        answers('2x = 10');
        expect(await transcribeSpeech(new Blob(['abc'], { type: 'audio/mp4;codecs=mp4a.40.2' }))).toBe('2x = 10');
        expect(sent().contents[1].inlineData.mimeType).toBe('audio/m4a');
    });
    it('shows the AI the line above, except when there is none', async () => {
        answers('2x = 10');
        await readHandwriting('data:image/png;base64,AA', '2x + 5 = 15');
        await readHandwriting('data:image/png;base64,AA', '?');
        expect(sent(0).contents[0]).toContain('2x + 5 = 15');
        expect(sent(1).contents[0]).not.toContain('line above it');
    });
    it('shrinks big photos and leaves small ones alone', () => {
        expect(fitWithin(4032, 3024, 2400)).toEqual({ width: 2400, height: 1800 });
        expect(fitWithin(800, 600, 2400)).toEqual({ width: 800, height: 600 });
    });
});

describe('what comes back', () => {
    it('tidies answers', async () => {
        expect(withoutFences('```json\n{"a":1}\n```')).toBe('{"a":1}');
        answers('```\n$2x = 10$\n\n x = 5 \n```');
        expect(await readHandwriting('data:image/png;base64,AA')).toEqual(['2x = 10', 'x = 5']);
        expect(await readProblems('data:image/png;base64,AA')).toBe('2x = 10\nx = 5');
    });
    it('explains empty results', async () => {
        for (const text of ['NOTHING', 'Nothing.', '', '  ']) {
            answers(text);
            await expect(readHandwriting('data:image/png;base64,AA')).rejects.toThrow(/writing it bigger/);
            await expect(transcribeSpeech(new Blob(['a'], { type: 'audio/webm' }))).rejects.toThrow(/any words/);
        }
        await expect(transcribeSpeech(new Blob([]))).rejects.toThrow(/any sound/);
        await expect(transcribeSpeech(null)).rejects.toThrow(/any sound/);
    });
});
