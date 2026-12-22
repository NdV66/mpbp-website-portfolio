/**
 * The form's proof that a browser (not a script) is posting it, with nothing leaving our own
 * server. When a visitor starts filling in the form the page asks `/api/challenge` for a salt that
 * the server has signed, then searches for a number that makes `sha256("salt:number")` start with
 * a given count of zero bits. That takes a second or two in the background; a robot sending
 * thousands of enquiries has to pay it every time. The answer travels with the form as the
 * `challenge` field. The server (`be/php/app/src/Challenge.php`) checks the signature, the
 * difficulty, that the form was not posted too soon, and that the challenge is used only once.
 *
 * Where there is no such server (for example the Node preview) the request fails, no token is sent
 * and the form posts as before: whether that is accepted is the server's decision.
 */

export const CHALLENGE_ENDPOINT = '/api/challenge';

/** What the server hands out. All of it is signed: changing any part makes the token worthless. */
export interface Challenge {
  salt: string;
  issued: number;
  expires: number;
  bits: number;
  signature: string;
}

/**
 * The server refuses a form posted less than 3 seconds after the challenge was issued (a person
 * needs longer to fill it in). A little more than that is waited here, so that a quick visitor
 * whose browser solved the puzzle at once is not turned away.
 */
export const challengeTiming = { minAgeMs: 3500 };

/** More than this would mean the server is asking for something no honest page needs. */
const MAX_BITS = 22;
const BATCH = 512;
const encoder = new TextEncoder();

/** How many zero bits a hash starts with. */
export function leadingZeroBits(bytes: Uint8Array): number {
  let count = 0;
  for (const byte of bytes) {
    if (byte === 0) {
      count += 8;
      continue;
    }
    return count + Math.clz32(byte) - 24;
  }
  return count;
}

/** Searches for a number whose hash with the salt has at least `bits` leading zero bits. */
export async function solve(salt: string, bits: number): Promise<number> {
  if (bits < 0 || bits > MAX_BITS) throw new RangeError('unreasonable difficulty');
  // About 2^bits tries are needed on average: give up long after that.
  const limit = 2 ** (bits + 6);
  for (let start = 0; start < limit; start += BATCH) {
    const hashes = await Promise.all(
      Array.from({ length: BATCH }, (_, index) =>
        crypto.subtle.digest('SHA-256', encoder.encode(`${salt}:${String(start + index)}`)),
      ),
    );
    for (const [index, hash] of hashes.entries()) {
      if (leadingZeroBits(new Uint8Array(hash)) >= bits) return start + index;
    }
    // Let the page breathe between batches.
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error('no solution found');
}

const isChallenge = (value: unknown): value is Challenge => {
  const challenge = value as Partial<Challenge> | null;
  return (
    typeof challenge?.salt === 'string' &&
    typeof challenge.issued === 'number' &&
    typeof challenge.expires === 'number' &&
    typeof challenge.bits === 'number' &&
    typeof challenge.signature === 'string'
  );
};

/** The token the form posts: the challenge as issued, plus the number found, as base64url JSON. */
export function encodeToken(challenge: Challenge, nonce: number): string {
  const json = JSON.stringify({ ...challenge, nonce: String(nonce) });
  const bytes = new TextEncoder().encode(json);
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

/** Asks for a challenge, solves it and waits out the minimum age. `null` when anything fails. */
async function obtain(): Promise<string | null> {
  const started = Date.now();
  try {
    const response = await fetch(CHALLENGE_ENDPOINT, { cache: 'no-store' });
    if (!response.ok) return null;
    const challenge: unknown = await response.json();
    if (!isChallenge(challenge)) return null;
    const nonce = await solve(challenge.salt, challenge.bits);
    const wait = challengeTiming.minAgeMs - (Date.now() - started);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    return encodeToken(challenge, nonce);
  } catch {
    return null;
  }
}

let pending: Promise<string | null> | null = null;

/** Starts working on a challenge in the background. Call it when the visitor starts the form. */
export function prepareChallenge(): void {
  pending ??= obtain();
}

/**
 * The token for one posting. A challenge works once, so it is taken out: the next posting (after
 * a failure, or a second enquiry) gets a new one.
 */
export function takeChallenge(): Promise<string | null> {
  const token = pending ?? obtain();
  pending = null;
  return token;
}

/** For tests: forget a challenge that was prepared. */
export function resetChallenge(): void {
  pending = null;
}
