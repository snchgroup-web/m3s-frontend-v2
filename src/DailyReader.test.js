import { createHash, webcrypto } from 'crypto';
import { TextDecoder, TextEncoder } from 'util';
import { act, fireEvent, render, waitFor } from '@testing-library/react';
import DailyReader, { loadDaily, approvedHost } from './DailyReader';
import { useAuth } from './AuthContext';
import api from './api';

jest.mock('./Login', () => () => null);
jest.mock('./identityClient', () => ({ currentAccessToken: async () => 'test', signOutIdentity: async () => {} }));
jest.mock('react-router-dom', () => ({ Link: 'a' }), { virtual: true });
jest.mock('./AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('./LanguageContext', () => ({ useLanguage: () => ({ language: 'FR' }) }));
const originalFetch = global.fetch;
const originalEncoder = global.TextEncoder;
const originalDecoder = global.TextDecoder;
const originalCrypto = window.crypto;
const bytes = Buffer.from('<html><body>Veille 2SG · édition</body></html>');
const metadata = { editionDate: '2026-12-14', htmlSha256: createHash('sha256').update(bytes).digest('hex') };
const signal = new AbortController().signal;
const file = { type: 'text/html; charset=utf-8', size: bytes.byteLength, arrayBuffer: async () => bytes };

beforeAll(() => {
  Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
  global.TextDecoder = TextDecoder;
  global.TextEncoder = TextEncoder;
});
afterAll(() => {
  Object.defineProperty(window, 'crypto', { value: originalCrypto, configurable: true });
  global.TextDecoder = originalDecoder;
  global.TextEncoder = originalEncoder;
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

test('only the current sandbox can localize the toolbar, without a second read', async () => {
  const doc = Buffer.from(`<html><script>const lang=localStorage.getItem('2sg_lang');localStorage.setItem('2sg_lang',lang)</script></html>`);
  const read = mockData({ ...metadata, htmlSha256: createHash('sha256').update(doc).digest('hex') });
  const html = jest.spyOn(api, 'getLatestIntelligenceArtifact').mockResolvedValue({
    blob: { ...file, size: doc.length, arrayBuffer: async () => doc }
  });
  useAuth.mockReturnValue({ user: { id: 'test' }, token: 'test' });
  const { container, getByRole, findByTitle, rerender } = render(<DailyReader lang="fr" />);
  const title = '2SG Daily Intelligence Dashboard';
  const frame = await findByTitle(title);
  expect(frame.srcdoc).toContain("parent.postMessage({type:'2sg:daily:language',language:lang}," + JSON.stringify(window.location.origin));
  expect(frame.srcdoc).not.toContain('localStorage');
  const notify = (language, source = frame.contentWindow, origin = 'null', type = '2sg:daily:language') =>
    act(() => { window.dispatchEvent(new MessageEvent('message', { source, origin, data: { type, language } })); });
  notify('en', window);
  notify('en', frame.contentWindow, window.location.origin);
  notify('it');
  notify('en', frame.contentWindow, 'null', 'other');
  expect(container.querySelector('main').lang).toBe('fr');
  notify('en');
  expect(getByRole('button', { name: 'Refresh' })).toBeTruthy();
  notify('de');
  expect(container.querySelector('time').textContent).toBe('14.12.2026');
  expect(container.querySelector('iframe')).toBe(frame);
  expect(read).toHaveBeenCalledTimes(1);
  expect(html).toHaveBeenCalledTimes(1);
  fireEvent.click(getByRole('button', { name: 'Aktualisieren' }));
  await waitFor(() => expect(container.querySelector('iframe')?.srcdoc).toContain('const lang="de"'));
  expect(html).toHaveBeenCalledTimes(2);
  rerender(<DailyReader lang="en" />);
  await waitFor(() => expect(container.querySelector('iframe')?.srcdoc).toContain('const lang="en"'));
  expect(container.querySelector('main').lang).toBe('en');
});

test('refuses untrusted, nested or unrelated frames before reading a private issue', async () => {
  const parent = {}, self = {};
  const event = { origin: 'https://untrusted.invalid', source: parent, data: { type: 'daily-device:connect' } };
  expect(await approvedHost(event, parent, parent, self)).toBe(false);
  expect(await approvedHost(event, parent, {}, self)).toBe(false);
  expect(await approvedHost(event, parent, parent, parent)).toBe(false);
  expect(await approvedHost({ ...event, source: {} }, parent, parent, self)).toBe(false);
  expect(await approvedHost({ ...event, origin: 'null' }, parent, parent, self)).toBe(false);
  expect(await approvedHost({ ...event, data: {} }, parent, parent, self)).toBe(false);
});
