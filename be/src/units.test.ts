import { describe, expect, it } from 'vitest';
import { loadConfig } from './config';
import { addressKey } from './clientKey';
import { safeFileName, sniffType } from './enquiry';
import { countParts } from './multipart';
import { createRateLimit } from './rateLimit';

describe('loadConfig', () => {
  const smtp = {
    SMTP_HOST: 'smtp.example.com',
    SMTP_USER: 'forms@example.com',
    SMTP_PASS: ' secret ',
    ENQUIRY_TO: 'office@example.com',
    ENQUIRY_FROM: 'forms@example.com',
    ALLOWED_ORIGINS: 'https://site.example',
    CLAMD_HOST: 'clamav',
  };

  it('sends over TLS port 465 unless told otherwise, and keeps the password as typed', () => {
    expect(loadConfig(smtp).smtp).toEqual({
      host: 'smtp.example.com',
      port: 465,
      user: 'forms@example.com',
      pass: ' secret ',
    });
  });

  it('names every missing setting at once', () => {
    expect(() => loadConfig({})).toThrow(
      'Missing settings: SMTP_HOST, SMTP_USER, SMTP_PASS, ENQUIRY_TO, ENQUIRY_FROM, ALLOWED_ORIGINS, CLAMD_HOST',
    );
  });

  it('needs no account when it only logs', () => {
    expect(loadConfig({ MAIL_TRANSPORT: 'log' }).smtp).toBeNull();
  });

  it('does not really send without a virus scanner', () => {
    expect(() => loadConfig({ ...smtp, CLAMD_HOST: '' })).toThrow('CLAMD_HOST');
    expect(loadConfig(smtp).clamd).toEqual({ host: 'clamav', port: 3310 });
    expect(loadConfig({ MAIL_TRANSPORT: 'log' }).clamd).toBeNull();
  });

  it('refuses an unknown transport', () => {
    expect(() => loadConfig({ MAIL_TRANSPORT: 'pigeon' })).toThrow('MAIL_TRANSPORT');
  });

  it('splits the allowed origins', () => {
    const config = loadConfig({ ...smtp, ALLOWED_ORIGINS: 'https://a.example, https://b.example' });
    expect(config.allowedOrigins).toEqual(['https://a.example', 'https://b.example']);
  });
});

describe('sniffType', () => {
  it.each([
    ['image/png', '\x89PNG\r\n\x1a\n...'],
    ['image/gif', 'GIF89a...'],
    ['image/webp', 'RIFF0000WEBPVP8 '],
    ['image/heic', '\x00\x00\x00\x18ftypheic'],
    ['image/avif', '\x00\x00\x00\x18ftypavif'],
    ['application/pdf', '%PDF-1.4'],
  ])('recognises %s', (type, start) => {
    expect(sniffType(Buffer.from(start, 'latin1'))).toBe(type);
  });

  it('rejects anything else', () => {
    expect(sniffType(Buffer.from('<svg onload=alert(1)>'))).toBeNull();
    expect(sniffType(Buffer.from('PK\x03\x04'))).toBeNull();
    expect(sniffType(Buffer.alloc(0))).toBeNull();
  });
});

describe('safeFileName', () => {
  it('removes paths and odd characters, and never returns nothing', () => {
    expect(safeFileName('/etc/passwd', 'application/pdf')).toBe('passwd.pdf');
    expect(safeFileName('a"<b>\r\n.pdf', 'application/pdf')).toBe('ab.pdf');
    expect(safeFileName('', 'image/png')).toBe('attachment.png');
    expect(safeFileName('.htaccess', 'image/png')).toBe('htaccess.png');
    expect(safeFileName('x'.repeat(200) + '.jpg', 'image/jpeg')).toHaveLength(104);
  });

  it('keeps a fitting ending and replaces any other', () => {
    expect(safeFileName('IMG_1.JPEG', 'image/jpeg')).toBe('IMG_1.jpeg');
    expect(safeFileName('porch.heif', 'image/heic')).toBe('porch.heif');
    expect(safeFileName('run.exe', 'image/jpeg')).toBe('run.jpg');
  });
});

describe('addressKey', () => {
  it.each([
    ['203.0.113.7', '203.0.113.7'],
    ['::ffff:203.0.113.7', '203.0.113.7'],
    ['2001:0db8:0001:0002:aaaa:bbbb:cccc:dddd', '2001:db8:1:2::/64'],
    ['2001:db8:1:2::1', '2001:db8:1:2::/64'],
    ['2001:db8::1', '2001:db8:0:0::/64'],
    ['unknown', 'unknown'],
  ])('counts %s as %s', (address, key) => {
    expect(addressKey(address)).toBe(key);
  });
});

describe('countParts', () => {
  const body = Buffer.from('--b\r\nA\r\n--b\r\nB\r\n--b--\r\n');

  it('counts the parts between the delimiters', () => {
    expect(countParts(body, 'multipart/form-data; boundary=b', 20)).toBe(2);
    expect(countParts(body, 'multipart/form-data; boundary="b"', 20)).toBe(2);
  });

  it('stops just past the limit, and needs a boundary', () => {
    const many = Buffer.from('--b\r\n'.repeat(1000));
    expect(countParts(many, 'multipart/form-data; boundary=b', 20)).toBe(21);
    expect(countParts(body, 'multipart/form-data', 20)).toBeNull();
  });
});

describe('createRateLimit', () => {
  it('forgets old requests once the window has passed', () => {
    let time = 0;
    const allow = createRateLimit(2, 1000, () => time);
    expect([allow('a'), allow('a'), allow('a')]).toEqual([true, true, false]);
    expect(allow('b')).toBe(true);
    time = 1000;
    expect(allow('a')).toBe(true);
  });

  it('refuses new keys while it already remembers as many as it may', () => {
    let time = 0;
    const allow = createRateLimit(5, 1000, () => time, 2);
    expect([allow('a'), allow('b'), allow('c')]).toEqual([true, true, false]);
    expect(allow('a')).toBe(true);
    time = 2500;
    expect(allow('c')).toBe(true);
  });
});
