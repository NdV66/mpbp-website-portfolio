import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  challengeTiming,
  encodeToken,
  leadingZeroBits,
  prepareChallenge,
  resetChallenge,
  solve,
  takeChallenge,
  type Challenge,
} from './challenge';

const issued: Challenge = {
  salt: 'a'.repeat(32),
  issued: 1_800_000_000,
  expires: 1_800_003_600,
  bits: 8,
  signature: 'f'.repeat(64),
};

const sha256 = async (text: string) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

const decode = (token: string): Record<string, unknown> =>
  JSON.parse(atob(token.replaceAll('-', '+').replaceAll('_', '/'))) as Record<string, unknown>;

beforeEach(() => {
  challengeTiming.minAgeMs = 0;
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetChallenge();
  challengeTiming.minAgeMs = 3500;
});

describe('leadingZeroBits', () => {
  it.each([
    [[0xff], 0],
    [[0x7f], 1],
    [[0x01], 7],
    [[0x00, 0xff], 8],
    [[0x00, 0x04], 13],
    [[0x00, 0x00], 16],
  ])('counts %j as %i', (bytes, expected) => {
    expect(leadingZeroBits(new Uint8Array(bytes))).toBe(expected);
  });
});

describe('solve', () => {
  it('finds a number whose hash really has the leading zero bits', async () => {
    const nonce = await solve(issued.salt, 8);
    expect(leadingZeroBits(await sha256(`${issued.salt}:${String(nonce)}`))).toBeGreaterThanOrEqual(
      8,
    );
  });

  it('needs no work for no difficulty, and refuses an unreasonable one', async () => {
    await expect(solve(issued.salt, 0)).resolves.toBe(0);
    await expect(solve(issued.salt, 30)).rejects.toThrow(RangeError);
  });
});

describe('encodeToken', () => {
  it('carries the challenge as issued plus the number, as url-safe base64 JSON', () => {
    const token = encodeToken(issued, 42);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decode(token)).toEqual({ ...issued, nonce: '42' });
  });
});

describe('takeChallenge', () => {
  const server = () => vi.fn(() => Promise.resolve(Response.json(issued)));

  it('fetches and solves a challenge, and hands over a token the server can check', async () => {
    const fetchMock = server();
    vi.stubGlobal('fetch', fetchMock);
    const token = await takeChallenge();
    expect(token).not.toBeNull();
    const data = decode(token ?? '');
    expect(data['salt']).toBe(issued.salt);
    expect(
      leadingZeroBits(await sha256(`${issued.salt}:${String(data['nonce'])}`)),
    ).toBeGreaterThanOrEqual(8);
  });

  it('uses the one prepared in the background, once, and fetches another for the next posting', async () => {
    const fetchMock = server();
    vi.stubGlobal('fetch', fetchMock);
    prepareChallenge();
    prepareChallenge();
    await takeChallenge();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await takeChallenge();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('waits until the server would accept a form posted with it', async () => {
    challengeTiming.minAgeMs = 150;
    vi.stubGlobal('fetch', server());
    const started = Date.now();
    await takeChallenge();
    expect(Date.now() - started).toBeGreaterThanOrEqual(140);
  });

  it.each([
    ['a server without one', () => Promise.resolve(new Response(null, { status: 404 }))],
    ['an answer that is not a challenge', () => Promise.resolve(Response.json({ ok: true }))],
    ['a network failure', () => Promise.reject(new TypeError('offline'))],
  ])('gives null, and does not throw, for %s', async (_name, answer) => {
    vi.stubGlobal('fetch', vi.fn(answer));
    await expect(takeChallenge()).resolves.toBeNull();
  });

  it('gives null when the server asks for an unreasonable amount of work', async () => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ ...issued, bits: 40 })));
    await expect(takeChallenge()).resolves.toBeNull();
  });
});
