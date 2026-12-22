import { createServer, type AddressInfo, type Server, type Socket } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createScanner, readVerdict, scanAll, type Verdict } from './scanner';

let server: Server | undefined;
const sockets: Socket[] = [];

afterEach(() => {
  for (const socket of sockets) socket.destroy();
  sockets.length = 0;
  server?.close();
  server = undefined;
});

/** A stand-in for clamd: collects the stream and answers once the closing zero length arrives. */
async function fakeClamd(answer: string | null) {
  const received: Buffer[] = [];
  server = createServer((socket) => {
    sockets.push(socket);
    socket.on('data', (data: Buffer) => {
      received.push(data);
      const all = Buffer.concat(received);
      if (answer !== null && all.subarray(-4).equals(Buffer.alloc(4))) socket.end(answer);
    });
  });
  await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return { port, received: () => Buffer.concat(received) };
}

/** Takes the stream apart: the command, then the content of the length-prefixed chunks. */
function unpack(stream: Buffer) {
  const command = stream.subarray(0, 10).toString('latin1');
  const chunks: Buffer[] = [];
  for (let at = 10; at < stream.length;) {
    const size = stream.readUInt32BE(at);
    chunks.push(stream.subarray(at + 4, at + 4 + size));
    at += 4 + size;
  }
  return { command, content: Buffer.concat(chunks) };
}

describe('readVerdict', () => {
  it.each<[string, Verdict]>([
    ['stream: OK\0', 'clean'],
    ['stream: Eicar-Signature FOUND\0', 'infected'],
    ['INSTREAM size limit exceeded. ERROR\0', 'unavailable'],
    ['', 'unavailable'],
  ])('reads %j as %s', (answer, verdict) => {
    expect(readVerdict(answer)).toBe(verdict);
  });
});

describe('createScanner', () => {
  it('streams the whole file in chunks and reports the answer', async () => {
    const clamd = await fakeClamd('stream: OK\0');
    const content = Buffer.alloc(200_000, 7);
    const scan = createScanner({ host: '127.0.0.1', port: clamd.port });
    await expect(scan(content)).resolves.toBe('clean');
    const sent = unpack(clamd.received());
    expect(sent.command).toBe('zINSTREAM\0');
    expect(sent.content.equals(content)).toBe(true);
  });

  it('reports an infected file', async () => {
    const clamd = await fakeClamd('stream: Eicar-Signature FOUND\0');
    const scan = createScanner({ host: '127.0.0.1', port: clamd.port });
    await expect(scan(Buffer.from('x'))).resolves.toBe('infected');
  });

  it('gives up on a scanner that never answers', async () => {
    const clamd = await fakeClamd(null);
    const scan = createScanner({ host: '127.0.0.1', port: clamd.port }, 100);
    await expect(scan(Buffer.from('x'))).resolves.toBe('unavailable');
  });

  it('says unavailable when nothing listens', async () => {
    const clamd = await fakeClamd(null);
    server?.close();
    server = undefined;
    const scan = createScanner({ host: '127.0.0.1', port: clamd.port });
    await expect(scan(Buffer.from('x'))).resolves.toBe('unavailable');
  });
});

describe('scanAll', () => {
  const files = [Buffer.from('a'), Buffer.from('b'), Buffer.from('c')];
  const answering = (...verdicts: Verdict[]) =>
    vi.fn(() => Promise.resolve(verdicts.shift() ?? 'clean'));

  it('is clean when every file is', async () => {
    await expect(scanAll(answering(), files)).resolves.toBe('clean');
  });

  it('is infected when any file is', async () => {
    await expect(scanAll(answering('clean', 'infected'), files)).resolves.toBe('infected');
  });

  it('stops at the first file that cannot be checked', async () => {
    const scanner = answering('unavailable');
    await expect(scanAll(scanner, files)).resolves.toBe('unavailable');
    expect(scanner).toHaveBeenCalledOnce();
  });
});
