/**
 * Virus scanning by a ClamAV daemon, over its INSTREAM command: the bytes go over the connection,
 * so the scanner needs no access to our files and nothing leaves the server.
 */
import { connect } from 'node:net';

/** `unavailable` means the file was not checked, never that it is clean. */
export type Verdict = 'clean' | 'infected' | 'unavailable';

export type Scanner = (content: Buffer) => Promise<Verdict>;

export interface ClamdAddress {
  host: string;
  port: number;
}

const CHUNK_BYTES = 64 * 1024;
/** For one file, connection included. The form gives up after two minutes. */
const TIMEOUT_MS = 20_000;

/** Reads the answer of clamd; anything unexpected (an error, a size limit) is not a clean file. */
export function readVerdict(answer: string): Verdict {
  const line = answer.split('\0').join('').trim();
  if (line === 'stream: OK') return 'clean';
  if (line.startsWith('stream: ') && line.endsWith(' FOUND')) return 'infected';
  return 'unavailable';
}

export function createScanner({ host, port }: ClamdAddress, timeoutMs = TIMEOUT_MS): Scanner {
  return (content) =>
    new Promise((resolve) => {
      let answer = '';
      const socket = connect({ host, port });
      const finish = (verdict: Verdict) => {
        clearTimeout(timer);
        socket.destroy();
        resolve(verdict);
      };
      const timer = setTimeout(() => {
        finish('unavailable');
      }, timeoutMs);

      socket.on('error', () => {
        finish('unavailable');
      });
      socket.on('data', (data) => {
        answer += data.toString('latin1');
        if (answer.includes('\0')) finish(readVerdict(answer));
      });
      socket.on('close', () => {
        finish(readVerdict(answer));
      });
      socket.on('connect', () => {
        // Each chunk is preceded by its length; a length of zero ends the stream.
        const length = (size: number) => {
          const header = Buffer.alloc(4);
          header.writeUInt32BE(size);
          return header;
        };
        socket.write('zINSTREAM\0');
        for (let at = 0; at < content.length; at += CHUNK_BYTES) {
          const chunk = content.subarray(at, at + CHUNK_BYTES);
          socket.write(length(chunk.length));
          socket.write(chunk);
        }
        socket.write(length(0));
      });
    });
}

/**
 * The verdict on a set of files: one infected file condemns the set. Stops at the first file that
 * cannot be checked, so a dead scanner costs one timeout and not one per file.
 */
export async function scanAll(scanner: Scanner, files: readonly Buffer[]): Promise<Verdict> {
  let unchecked = false;
  for (const content of files) {
    const verdict = await scanner(content);
    if (verdict === 'infected') return 'infected';
    if (verdict === 'unavailable') {
      unchecked = true;
      break;
    }
  }
  return unchecked ? 'unavailable' : 'clean';
}
