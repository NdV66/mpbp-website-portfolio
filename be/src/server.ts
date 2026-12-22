import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { clientKey } from './clientKey';
import type { Config } from './config';
import { enquiryLimits, parseEnquiry } from './enquiry';
import { composeMail, describeSendError, type Mailer } from './mailer';
import { countParts } from './multipart';
import { createRateLimit } from './rateLimit';
import { createScanner, scanAll, type Scanner } from './scanner';

/** All attachments plus room for the text fields and the multipart framing. */
export const MAX_BODY_BYTES = enquiryLimits.maxTotalSizeMb * 1024 * 1024 + 256 * 1024;
/** The form posts eight fields and at most five files. */
const MAX_PARTS = 20;
/**
 * Uploads are held in memory, several copies of each while it is parsed and sent: this keeps the
 * worst case well inside the container's memory limit. One per client, so that a single slow
 * sender cannot occupy every place.
 */
const MAX_CONCURRENT = 2;
const MAX_CONCURRENT_PER_CLIENT = 1;
const RATE_MAX = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
/** E-mails per hour from everybody together: protects the mailbox from many addresses at once. */
const SEND_MAX = 30;
const SEND_WINDOW_MS = 60 * 60 * 1000;

export interface ServerOptions {
  config: Config;
  mailer: Mailer;
  /** `null`: attachments are not scanned. */
  scanner?: Scanner | null;
  log?: (line: string) => void;
  rateLimit?: (key: string) => boolean;
  sendLimit?: (key: string) => boolean;
}

class TooLarge extends Error {}

function reply(response: ServerResponse, status: number, body: object): void {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}

async function readBody(request: IncomingMessage): Promise<Buffer> {
  if (Number(request.headers['content-length'] ?? 0) > MAX_BODY_BYTES) throw new TooLarge();
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new TooLarge();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

/**
 * `POST /api/enquiry` (multipart form data) and `GET /api/health`. Nothing is stored, and what
 * visitors type is never written to the log.
 */
export function createApp({
  config,
  mailer,
  scanner = config.clamd ? createScanner(config.clamd) : null,
  log = console.log,
  rateLimit = createRateLimit(RATE_MAX, RATE_WINDOW_MS),
  sendLimit = createRateLimit(SEND_MAX, SEND_WINDOW_MS),
}: ServerOptions): Server {
  let active = 0;
  const activeByClient = new Map<string, number>();

  /** Refuses a request; the server discards whatever of the body was not read. */
  function refuse(response: ServerResponse, status: number, reason: string): void {
    // No address and nothing the visitor typed: only why, to make an attack visible.
    log(`enquiry: refused (${reason})`);
    reply(response, status, { ok: false });
  }

  async function enquiry(request: IncomingMessage, response: ServerResponse): Promise<void> {
    // Browsers always send Origin with a POST, so a missing one is not our form.
    const { origin } = request.headers;
    if (config.allowedOrigins.length > 0 && !config.allowedOrigins.includes(origin ?? '')) {
      refuse(response, 403, 'origin');
      return;
    }
    const type = request.headers['content-type'] ?? '';
    if (!type.startsWith('multipart/form-data')) {
      refuse(response, 415, 'content type');
      return;
    }
    const client = clientKey(request, config.trustProxy);
    if (!rateLimit(client)) {
      refuse(response, 429, 'rate limit');
      return;
    }
    const mine = activeByClient.get(client) ?? 0;
    if (active >= MAX_CONCURRENT || mine >= MAX_CONCURRENT_PER_CLIENT) {
      refuse(response, 503, 'busy');
      return;
    }

    active += 1;
    activeByClient.set(client, mine + 1);
    try {
      let data: FormData;
      try {
        const body = await readBody(request);
        const parts = countParts(body, type, MAX_PARTS);
        if (parts === null || parts > MAX_PARTS) {
          refuse(response, 400, 'parts');
          return;
        }
        // A view of the same memory, not another copy of the upload.
        const view = new Uint8Array(body.buffer as ArrayBuffer, body.byteOffset, body.length);
        data = await new Response(view, { headers: { 'content-type': type } }).formData();
      } catch (error) {
        const tooLarge = error instanceof TooLarge;
        refuse(response, tooLarge ? 413 : 400, tooLarge ? 'too large' : 'unreadable');
        return;
      }

      // The hidden field only robots fill in: look successful, send nothing.
      if (data.get('website')) {
        reply(response, 200, { ok: true });
        return;
      }

      const parsed = await parseEnquiry(data);
      if (!parsed.ok) {
        reply(response, 400, { ok: false, errors: parsed.errors });
        return;
      }

      let outgoing = parsed.enquiry;
      const { attachments } = outgoing;
      if (scanner && attachments.length > 0) {
        const verdict = await scanAll(
          scanner,
          attachments.map((attachment) => attachment.content),
        );
        if (verdict === 'infected') {
          log('enquiry: refused (infected attachment)');
          reply(response, 400, { ok: false, errors: { files: 'infected' } });
          return;
        }
        if (verdict === 'unavailable') {
          // Keep the enquiry, never pass on a file nobody checked.
          log('enquiry: virus scanner unavailable, attachments left out');
          const leftOut = attachments.map((attachment) => attachment.filename);
          outgoing = { ...outgoing, attachments: [], leftOut };
        }
      }

      if (!sendLimit('all')) {
        refuse(response, 429, 'hourly send limit');
        return;
      }

      try {
        await mailer(composeMail(outgoing, config));
      } catch (error) {
        log(`enquiry: sending failed: ${describeSendError(error)}`);
        reply(response, 502, { ok: false });
        return;
      }
      log('enquiry: sent');
      reply(response, 200, { ok: true });
    } finally {
      active -= 1;
      const left = (activeByClient.get(client) ?? 1) - 1;
      if (left > 0) activeByClient.set(client, left);
      else activeByClient.delete(client);
    }
  }

  const server = createServer((request, response) => {
    const path = (request.url ?? '').split('?')[0];
    if (path === '/api/health' && request.method === 'GET') {
      reply(response, 200, { ok: true });
      return;
    }
    if (path !== '/api/enquiry') {
      reply(response, 404, { ok: false });
      return;
    }
    if (request.method !== 'POST') {
      response.setHeader('allow', 'POST');
      reply(response, 405, { ok: false });
      return;
    }
    enquiry(request, response).catch((error: unknown) => {
      // The kind of error only: a message may quote what was posted.
      log(`enquiry: unexpected error: ${error instanceof Error ? error.name : 'unknown'}`);
      if (!response.headersSent) reply(response, 500, { ok: false });
    });
  });
  // A slow upload may take a while, but not for ever.
  server.requestTimeout = 120_000;
  server.headersTimeout = 15_000;
  server.maxConnections = 100;
  return server;
}
