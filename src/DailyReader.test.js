import { createHash, webcrypto } from 'crypto';
import { TextDecoder } from 'util';
import { loadDaily } from './DailyReader';
import api from './api';

jest.mock('./identityClient', () => ({ currentAccessToken: async () => 'test', signOutIdentity: async () => {} }));
jest.mock('react-router-dom', () => ({ Link: 'a' }), { virtual: true });
jest.mock('./AuthContext', () => ({ useAuth: jest.fn() }));
const originalFetch = global.fetch;
const originalDecoder = global.TextDecoder;
const originalCrypto = window.crypto;
const bytes = Buffer.from('<html><body>Veille 2SG · édition</body></html>');
const metadata = { editionDate: '2026-12-14', htmlSha256: createHash('sha256').update(bytes).digest('hex') };
const signal = new AbortController().signal;
const file = { type: 'text/html; charset=utf-8', size: bytes.byteLength, arrayBuffer: async () => bytes };

beforeAll(() => {
  Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
  global.TextDecoder = TextDecoder;
});
afterAll(() => {
  Object.defineProperty(window, 'crypto', { value: originalCrypto, configurable: true });
  global.TextDecoder = originalDecoder;
});
afterEach(() => { jest.restoreAllMocks(); global.fetch = originalFetch; });
const mockData = data => jest.spyOn(api, 'getLatestIntelligence').mockResolvedValue({ success: true, data });

test('uses the two existing authenticated GETs, bypasses browser cache and checks the published bytes', async () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce({ status: 200, ok: true, json: async () => ({ success: true, data: metadata }) })
    .mockResolvedValueOnce({ status: 200, ok: true, blob: async () => file });
  const issue = await loadDaily(signal, 'de');
  expect(issue).toEqual({ status: 'ready', date: metadata.editionDate, html: bytes.toString() });
  expect(global.fetch).toHaveBeenCalledTimes(2);
  for (const [i, [url, options]] of global.fetch.mock.calls.entries()) {
    expect(url.endsWith('/intelligence/latest' + (i === 0 ? '' : '/html'))).toBe(true);
    expect(options).toEqual({ cache: 'no-store', signal, headers: { Authorization: 'Bearer test' } });
  }
});
test.each([[null, 'empty'], [{}, 'changed'], [{ ...metadata, editionDate: '2026-02-31' }, 'changed']])(
  'unavailable metadata %j stops before HTML', async (data, status) => {
    mockData(data);
    const html = jest.spyOn(api, 'getLatestIntelligenceArtifact');
    expect(await loadDaily(signal, 'fr')).toEqual({ status });
    expect(html).not.toHaveBeenCalled();
  }
);
test.each([{ ...metadata, htmlSha256: 'f'.repeat(64) }, { ...metadata, htmlSha256: undefined }])(
  'missing or mismatched digest never displays the file', async data => {
    mockData(data);
    jest.spyOn(api, 'getLatestIntelligenceArtifact').mockResolvedValue({ blob: file });
    expect(await loadDaily(signal, 'en')).toEqual({ status: 'changed' });
  }
);
test('refusal of HTML access does not fall back to demo content', async () => {
  mockData(metadata);
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 403 });
  await expect(loadDaily(signal, 'fr')).rejects.toThrow('403');
});
