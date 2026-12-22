import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Config } from './config';
import type { Mail } from './mailer';
import { createApp, MAX_BODY_BYTES, type ServerOptions } from './server';

const config: Config = {
  port: 0,
  smtp: null,
  clamd: null,
  to: 'office@example.com',
  from: 'forms@example.com',
  allowedOrigins: ['https://site.example'],
  trustProxy: true,
};

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

let server: Server | undefined;
const sent: Mail[] = [];
const logs: string[] = [];

async function start(options: Partial<ServerOptions> = {}): Promise<string> {
  server = createApp({
    config,
    mailer: (mail) => {
      sent.push(mail);
      return Promise.resolve();
    },
    log: (line) => logs.push(line),
    ...options,
  });
  await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return `http://127.0.0.1:${String(port)}`;
}

afterEach(() => {
  server?.closeAllConnections();
  server?.close();
  sent.length = 0;
  logs.length = 0;
});

const valid = {
  name: 'Ada Lovelace',
  phone: '07700 900123',
  email: 'ada@example.com',
  postcode: 'rg11aa',
  service: 'windows',
  message: 'Two sash windows',
  consent: 'yes',
};

function form(changes: Record<string, string> = {}, files: File[] = []): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries({ ...valid, ...changes })) data.append(key, value);
  for (const file of files) data.append('files', file, file.name);
  return data;
}

/** Posts as the website does: a browser always names its origin. */
const post = (url: string, body: FormData | string, headers: Record<string, string> = {}) =>
  fetch(`${url}/api/enquiry`, {
    method: 'POST',
    body,
    headers: { origin: 'https://site.example', ...headers },
  });

describe('a good enquiry', () => {
  it('is e-mailed to the business, with Reply-To set to the visitor', async () => {
    const url = await start();
    const response = await post(url, form());
    expect(response.status).toBe(200);
    expect(sent).toHaveLength(1);
    const [mail] = sent;
    expect(mail).toMatchObject({
      from: 'forms@example.com',
      to: 'office@example.com',
      replyTo: { name: 'Ada Lovelace', address: 'ada@example.com' },
      subject: 'New enquiry: Windows, RG1 1AA',
    });
    expect(mail?.text).toContain('Phone: 07700 900123');
    expect(mail?.text).toContain('Two sash windows');
  });

  it('needs only one of phone and e-mail', async () => {
    const url = await start();
    expect((await post(url, form({ email: '' }))).status).toBe(200);
    expect(sent[0]?.replyTo).toBeUndefined();
    expect(sent[0]?.text).toContain('Email: (not given)');
    expect((await post(url, form({ phone: '' }))).status).toBe(200);
  });

  it('attaches the files, typed by their content and stripped of paths', async () => {
    const url = await start();
    const files = [
      new File([JPEG], '..\\..\\window.jpg', { type: 'image/jpeg' }),
      new File([PNG], 'sketch.png', { type: 'image/png' }),
    ];
    expect((await post(url, form({}, files))).status).toBe(200);
    expect(sent[0]?.attachments.map((a) => [a.filename, a.contentType])).toEqual([
      ['window.jpg', 'image/jpeg'],
      ['sketch.png', 'image/png'],
    ]);
  });

  it('writes nothing the visitor typed to the log', async () => {
    const url = await start();
    await post(url, form());
    expect(logs).toEqual(['enquiry: sent']);
  });
});

describe('a bad enquiry', () => {
  it.each([
    ['no contact at all', { phone: '', email: '' }, 'phone'],
    ['a malformed e-mail', { email: 'nope' }, 'email'],
    ['a malformed postcode', { postcode: 'XX' }, 'postcode'],
    ['an unknown service', { service: 'spaceships' }, 'service'],
    ['no consent', { consent: '' }, 'consent'],
    ['no name', { name: ' ' }, 'name'],
    ['a name that is too long', { name: 'a'.repeat(101) }, 'text'],
    ['a line break in the name', { name: 'Ada\r\nBcc: x@example.com' }, 'text'],
    ['a message that is too long', { message: 'a'.repeat(5001) }, 'text'],
  ])('is refused: %s', async (_label, changes, field) => {
    const url = await start();
    const response = await post(url, form(changes));
    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty(`errors.${field}`);
    expect(sent).toHaveLength(0);
  });

  it('is refused when a file only pretends to be a picture', async () => {
    const url = await start();
    const fake = new File(['MZ not a picture'], 'virus.jpg', { type: 'image/jpeg' });
    const response = await post(url, form({}, [fake]));
    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty('errors.files', 'type');
  });

  it('is refused when the request is too large', async () => {
    const url = await start();
    const huge = new File([new Uint8Array(MAX_BODY_BYTES + 1)], 'huge.jpg', { type: 'image/jpeg' });
    expect((await post(url, form({}, [huge]))).status).toBe(413);
    expect(sent).toHaveLength(0);
  });

  it('is refused when it is not multipart, or is broken', async () => {
    const url = await start();
    expect((await post(url, '{}', { 'content-type': 'application/json' })).status).toBe(415);
    const broken = await post(url, 'junk', { 'content-type': 'multipart/form-data; boundary=x' });
    expect(broken.status).toBe(400);
  });
});

describe('virus scanning', () => {
  const photo = () => new File([JPEG], 'window.jpg', { type: 'image/jpeg' });

  it('attaches a file the scanner passes', async () => {
    const url = await start({ scanner: () => Promise.resolve('clean') });
    expect((await post(url, form({}, [photo()]))).status).toBe(200);
    expect(sent[0]?.attachments).toHaveLength(1);
    expect(sent[0]?.text).not.toContain('FILES MISSING');
  });

  it('sends nothing when a file is infected, and says which field', async () => {
    const url = await start({ scanner: () => Promise.resolve('infected') });
    const response = await post(url, form({}, [photo()]));
    expect(response.status).toBe(400);
    expect(await response.json()).toHaveProperty('errors.files', 'infected');
    expect(sent).toHaveLength(0);
    expect(logs).toEqual(['enquiry: refused (infected attachment)']);
  });

  it('sends the enquiry without the files when they cannot be scanned', async () => {
    const url = await start({ scanner: () => Promise.resolve('unavailable') });
    expect((await post(url, form({}, [photo()]))).status).toBe(200);
    expect(sent[0]?.attachments).toEqual([]);
    expect(sent[0]?.text).toContain('FILES MISSING');
    expect(sent[0]?.text).toContain('window.jpg');
    expect(logs).toContain('enquiry: virus scanner unavailable, attachments left out');
  });

  it('does not call the scanner for an enquiry without files', async () => {
    const scanner = vi.fn(() => Promise.resolve('unavailable' as const));
    const url = await start({ scanner });
    expect((await post(url, form())).status).toBe(200);
    expect(scanner).not.toHaveBeenCalled();
  });
});

describe('protection', () => {
  it('pretends to accept a robot that fills the hidden field, and sends nothing', async () => {
    const url = await start();
    expect((await post(url, form({ website: 'https://spam.example' }))).status).toBe(200);
    expect(sent).toHaveLength(0);
  });

  it('limits one address to five tries, told apart by the proxy header', async () => {
    const url = await start();
    const from = (ip: string) => post(url, form(), { 'x-forwarded-for': ip });
    for (let i = 0; i < 5; i++) expect((await from('203.0.113.1')).status).toBe(200);
    expect((await from('203.0.113.1')).status).toBe(429);
    // A forged first entry does not help: the proxy's own entry is the last one.
    expect((await from('198.51.100.9, 203.0.113.1')).status).toBe(429);
    expect((await from('203.0.113.2')).status).toBe(200);
  });

  it('refuses another website posting from a browser', async () => {
    const url = await start();
    expect((await post(url, form(), { origin: 'https://evil.example' })).status).toBe(403);
    expect((await post(url, form(), { origin: 'https://site.example' })).status).toBe(200);
  });
});

describe('abuse', () => {
  it('refuses a post that names no origin', async () => {
    const url = await start();
    const response = await fetch(`${url}/api/enquiry`, { method: 'POST', body: form() });
    expect(response.status).toBe(403);
    expect(sent).toHaveLength(0);
  });

  it('counts a whole IPv6 /64 as one sender', async () => {
    const url = await start();
    const statuses: number[] = [];
    for (let i = 1; i <= 6; i++) {
      const address = `2001:db8:1:2::${String(i)}`;
      statuses.push((await post(url, form(), { 'x-forwarded-for': address })).status);
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
  });

  it('stops after thirty e-mails in an hour, however many senders there are', async () => {
    const url = await start();
    for (let i = 0; i < 30; i++) {
      const response = await post(url, form(), { 'x-forwarded-for': `198.51.100.${String(i)}` });
      expect(response.status).toBe(200);
    }
    const extra = await post(url, form(), { 'x-forwarded-for': '203.0.113.9' });
    expect(extra.status).toBe(429);
    expect(sent).toHaveLength(30);
    expect(logs).toContain('enquiry: refused (hourly send limit)');
  });

  it('refuses a request cut into very many parts', async () => {
    const url = await start();
    const data = form();
    for (let i = 0; i < 30; i++) data.append('x', '1');
    expect((await post(url, data)).status).toBe(400);
    expect(logs).toContain('enquiry: refused (parts)');
  });

  it('refuses an oversized text field', async () => {
    const url = await start();
    expect((await post(url, form({ phone: '0'.repeat(7000) }))).status).toBe(400);
    expect(sent).toHaveLength(0);
  });

  it.each(['a@evil.com,x', 'x<y>@example.com', '"a"@example.com', 'a;b@example.com'])(
    'refuses %s as a reply address',
    async (email) => {
      const url = await start();
      expect((await post(url, form({ email }))).status).toBe(400);
    },
  );

  it('refuses a direction override in the name', async () => {
    const url = await start();
    expect((await post(url, form({ name: 'Ada ‮gnp' }))).status).toBe(400);
  });

  it('gives an attachment the ending of what it really is', async () => {
    const url = await start();
    const files = [
      new File([PNG], 'invoice.html', { type: 'image/png' }),
      new File([JPEG], 'photo‮gpj.exe', { type: 'image/jpeg' }),
    ];
    expect((await post(url, form({}, files))).status).toBe(200);
    expect(sent[0]?.attachments.map((a) => a.filename)).toEqual(['invoice.png', 'photogpj.jpg']);
  });

  it('lets one sender upload only one thing at a time, and two senders in all', async () => {
    const waiting: (() => void)[] = [];
    const url = await start({
      mailer: () => new Promise<void>((resolve) => waiting.push(resolve)),
    });
    const from = (ip: string) => post(url, form(), { 'x-forwarded-for': ip });

    const first = from('203.0.113.1');
    await vi.waitFor(() => {
      expect(waiting).toHaveLength(1);
    });
    expect((await from('203.0.113.1')).status).toBe(503);
    const second = from('203.0.113.2');
    await vi.waitFor(() => {
      expect(waiting).toHaveLength(2);
    });
    expect((await from('203.0.113.3')).status).toBe(503);

    for (const release of waiting) release();
    expect((await first).status).toBe(200);
    expect((await second).status).toBe(200);
  });
});

describe('when things go wrong, and other routes', () => {
  it('answers 502 when the mail server refuses, logging codes but no addresses', async () => {
    const failure = Object.assign(new Error('535 5.7.8 ada@example.com rejected'), {
      code: 'EAUTH',
      responseCode: 535,
    });
    const url = await start({ mailer: vi.fn(() => Promise.reject(failure)) });
    expect((await post(url, form())).status).toBe(502);
    expect(logs).toEqual(['enquiry: sending failed: EAUTH 535']);
  });

  it('answers the health check, and nothing else', async () => {
    const url = await start();
    expect((await fetch(`${url}/api/health`)).status).toBe(200);
    expect((await fetch(`${url}/api/enquiry`)).status).toBe(405);
    expect((await fetch(`${url}/`)).status).toBe(404);
  });
});
