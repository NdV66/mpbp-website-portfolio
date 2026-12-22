import { describe, expect, it } from 'vitest';
import {
  isAcceptedFile,
  isValidEmail,
  isValidUkPhone,
  isValidUkPostcode,
  normalisePostcode,
  validateEnquiry,
  validateFiles,
  type EnquiryValues,
} from './validate';

const limits = { maxFiles: 3, maxFileSizeMb: 1, maxTotalSizeMb: 2 };
const file = (name: string, type: string, size = 10) => {
  const created = new File(['x'], name, { type });
  Object.defineProperty(created, 'size', { value: size });
  return created;
};

const valid: EnquiryValues = {
  name: 'Ada Lovelace',
  phone: '07700 900123',
  email: 'ada@example.com',
  postcode: 'RG1 1AA',
  service: 'windows',
  consent: true,
  files: [],
};

describe('isValidEmail', () => {
  it.each(['a@b.co', 'ada.lovelace+joinery@example.co.uk', ' ada@example.com '])(
    'accepts %s',
    (value) => {
      expect(isValidEmail(value)).toBe(true);
    },
  );

  it.each([
    '',
    'ada',
    'ada@',
    '@example.com',
    'ada@example',
    'a b@example.com',
    'ada@@example.com',
  ])('rejects "%s"', (value) => {
    expect(isValidEmail(value)).toBe(false);
  });

  it('rejects absurdly long addresses', () => {
    expect(isValidEmail(`${'a'.repeat(250)}@example.com`)).toBe(false);
  });
});

describe('isValidUkPhone', () => {
  it.each([
    '07700 900123',
    '07700900123',
    '01491 570000',
    '020 7946 0000',
    '+44 7700 900123',
    '+44 (0)7700 900123',
    '+447700900123',
    '0044 7700 900123',
    '(01491) 570-000',
    '07700.900.123',
  ])('accepts %s', (value) => {
    expect(isValidUkPhone(value)).toBe(true);
  });

  it.each(['', '123', '07700 9001', '0770090012345678', '+1 202 555 0100', 'abc', '07700 90012x'])(
    'rejects "%s"',
    (value) => {
      expect(isValidUkPhone(value)).toBe(false);
    },
  );
});

describe('isValidUkPostcode and normalisePostcode', () => {
  it.each([
    'RG1 1AA',
    'rg11aa',
    'SW1A 1AA',
    'M1 1AE',
    'B33 8TH',
    'CR2 6XH',
    'DN55 1PT',
    ' RG1 1AA ',
  ])('accepts %s', (value) => {
    expect(isValidUkPostcode(value)).toBe(true);
  });

  it.each(['', 'RG1', '12345', 'RG1 4B', 'RGG9 4BG', 'R9 4BGG', '9RG 4BG'])(
    'rejects "%s"',
    (value) => {
      expect(isValidUkPostcode(value)).toBe(false);
    },
  );

  it('formats a postcode with one space and capitals', () => {
    expect(normalisePostcode('rg11aa')).toBe('RG1 1AA');
    expect(normalisePostcode(' sw1a   1aa ')).toBe('SW1A 1AA');
    expect(normalisePostcode('m11ae')).toBe('M1 1AE');
  });

  it('leaves something that is not a postcode as typed', () => {
    expect(normalisePostcode('  hello ')).toBe('hello');
  });
});

describe('isAcceptedFile', () => {
  it('accepts the photo types the sender takes', () => {
    expect(isAcceptedFile(file('a.jpg', 'image/jpeg'))).toBe(true);
    expect(isAcceptedFile(file('a.png', 'image/png'))).toBe(true);
    expect(isAcceptedFile(file('a.webp', 'image/webp'))).toBe(true);
    expect(isAcceptedFile(file('a.heic', 'image/heic'))).toBe(true);
  });

  it('refuses PDFs and other images the sender would refuse', () => {
    expect(isAcceptedFile(file('a.pdf', 'application/pdf'))).toBe(false);
    expect(isAcceptedFile(file('a.gif', 'image/gif'))).toBe(false);
    expect(isAcceptedFile(file('a.svg', 'image/svg+xml'))).toBe(false);
  });

  it('falls back to the extension when the browser gives no type', () => {
    expect(isAcceptedFile(file('PHOTO.HEIC', ''))).toBe(true);
    expect(isAcceptedFile(file('sketch.pdf', ''))).toBe(false);
    expect(isAcceptedFile(file('malware.exe', ''))).toBe(false);
    expect(isAcceptedFile(file('no-ending', ''))).toBe(false);
  });

  it('rejects other types even with a harmless name', () => {
    expect(isAcceptedFile(file('photo.jpg', 'application/zip'))).toBe(false);
    expect(isAcceptedFile(file('notes.txt', 'text/plain'))).toBe(false);
  });
});

describe('validateFiles', () => {
  it('is fine with no files, or a few small accepted ones', () => {
    expect(validateFiles([], limits)).toBeUndefined();
    expect(
      validateFiles([file('a.jpg', 'image/jpeg'), file('b.heic', 'image/heic')], limits),
    ).toBeUndefined();
  });

  it('flags too many files', () => {
    const many = Array.from({ length: 4 }, (_, i) => file(`${String(i)}.jpg`, 'image/jpeg'));
    expect(validateFiles(many, limits)).toBe('tooMany');
  });

  it('flags the wrong type', () => {
    expect(validateFiles([file('a.zip', 'application/zip')], limits)).toBe('type');
  });

  it('flags a file over the size limit, but not one exactly at it', () => {
    expect(validateFiles([file('a.jpg', 'image/jpeg', 1024 * 1024 + 1)], limits)).toBe('tooLarge');
    expect(validateFiles([file('a.jpg', 'image/jpeg', 1024 * 1024)], limits)).toBeUndefined();
  });
});

describe('total size of the files', () => {
  const big = (name: string) => file(name, 'image/jpeg', 1024 * 1024);

  it('flags files that fit one by one but not together', () => {
    expect(
      validateFiles([big('a.jpg'), big('b.jpg'), file('c.jpg', 'image/jpeg', 1)], limits),
    ).toBe('totalTooLarge');
    expect(validateFiles([big('a.jpg'), big('b.jpg')], limits)).toBeUndefined();
  });
});

describe('validateEnquiry', () => {
  it('passes a complete enquiry', () => {
    expect(validateEnquiry(valid, limits)).toEqual({});
  });

  it('asks for every required field, and only those', () => {
    const empty = {
      ...valid,
      name: ' ',
      phone: '',
      email: '',
      postcode: '',
      service: '',
      consent: false,
    };
    expect(validateEnquiry(empty, limits)).toEqual({
      name: 'required',
      phone: 'required',
      postcode: 'required',
      service: 'required',
      consent: 'required',
    });
  });

  it.each([
    ['a phone number only', { email: '' }],
    ['an e-mail address only', { phone: ' ' }],
  ])('is happy with %s', (_label, change) => {
    expect(validateEnquiry({ ...valid, ...change }, limits)).toEqual({});
  });

  it('still checks the one contact that is given', () => {
    expect(validateEnquiry({ ...valid, phone: '', email: 'nope' }, limits)).toEqual({
      email: 'invalid',
    });
  });

  it('tells missing from malformed', () => {
    const errors = validateEnquiry(
      { ...valid, phone: '12345', email: 'nope', postcode: 'XX' },
      limits,
    );
    expect(errors).toEqual({ phone: 'invalid', email: 'invalid', postcode: 'invalid' });
  });

  it('reports a problem with the attachments', () => {
    expect(
      validateEnquiry({ ...valid, files: [file('a.zip', 'application/zip')] }, limits),
    ).toEqual({
      files: 'type',
    });
  });
});
