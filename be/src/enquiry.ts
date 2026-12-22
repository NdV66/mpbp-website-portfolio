/**
 * Reads and checks a posted enquiry. The field rules and limits are the very same modules the
 * form uses in the browser, so the two cannot drift apart; the server adds what a browser cannot
 * be trusted with: lengths, the list of services and the real content of the files.
 */
import { enquiryLimits } from '../../fe/src/config/enquiry';
import { en } from '../../fe/src/i18n/locales/en';
import {
  normalisePostcode,
  validateEnquiry,
  type EnquiryErrors,
} from '../../fe/src/lib/enquiry/validate';

export { enquiryLimits };

export const MAX_NAME_LENGTH = 100;
export const MAX_MESSAGE_LENGTH = 5000;
/** No text field is looked at beyond this, so no check ever runs over a huge string. */
const MAX_FIELD_LENGTH = 6000;

const services: Readonly<Record<string, string>> = en.contact.fields.service.options;

export interface Attachment {
  filename: string;
  contentType: string;
  content: Buffer;
}

export interface ParsedEnquiry {
  name: string;
  phone: string;
  email: string;
  postcode: string;
  /** Readable name of the chosen service. */
  service: string;
  message: string;
  attachments: Attachment[];
  /** Names of files that were not passed on because they could not be scanned. */
  leftOut?: string[];
}

export type ParseResult =
  { ok: true; enquiry: ParsedEnquiry } | { ok: false; errors: EnquiryErrors | { text: 'invalid' } };

const text = (data: FormData, key: string): string => {
  const value = data.get(key);
  return typeof value === 'string' ? value.trim() : '';
};

/** Content type from the first bytes of a file; `null` for anything we do not accept. */
export function sniffType(content: Buffer): string | null {
  const ascii = (start: number, end: number) => content.subarray(start, end).toString('latin1');
  if (content[0] === 0xff && content[1] === 0xd8 && content[2] === 0xff) return 'image/jpeg';
  if (ascii(0, 8) === '\x89PNG\r\n\x1a\n') return 'image/png';
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return 'image/gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (ascii(4, 8) === 'ftyp') {
    const brand = ascii(8, 12);
    if (brand === 'avif') return 'image/avif';
    if (['heic', 'heix', 'hevc', 'heif', 'mif1', 'msf1'].includes(brand)) return 'image/heic';
  }
  if (ascii(0, 5) === '%PDF-') return 'application/pdf';
  return null;
}

/** Endings a file of each accepted type may keep; the first is used otherwise. */
const EXTENSIONS: Readonly<Record<string, readonly string[]>> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/gif': ['gif'],
  'image/webp': ['webp'],
  'image/heic': ['heic', 'heif'],
  'image/avif': ['avif'],
  'application/pdf': ['pdf'],
};

/**
 * The file name without any path, control or invisible formatting characters (the latter can make
 * a name read backwards), and with an ending that matches what the file really is: a mail program
 * picks the application by the ending.
 */
export function safeFileName(name: string, contentType: string): string {
  const base = name.slice(-300).split(/[\\/]/).pop() ?? '';
  const clean = base.replace(/[\p{Cc}\p{Cf}"<>:|?*]/gu, '').trim();
  const dot = clean.lastIndexOf('.');
  const stem = (dot > 0 ? clean.slice(0, dot) : clean).replace(/^\.+/, '').slice(0, 100);
  const given = dot > 0 ? clean.slice(dot + 1).toLowerCase() : '';
  const allowed = EXTENSIONS[contentType] ?? [];
  const ending = allowed.includes(given) ? given : (allowed[0] ?? 'bin');
  return `${stem || 'attachment'}.${ending}`;
}

export async function parseEnquiry(data: FormData): Promise<ParseResult> {
  // An empty file input posts one nameless, empty file: not an attachment.
  const files = data
    // `files[]` is what PHP needs to see several files; the same form also posts to this service.
    .getAll('files')
    .concat(data.getAll('files[]'))
    .filter((entry): entry is File => typeof entry !== 'string' && entry.size > 0);

  const tooLong = [...data.values()].some(
    (value) => typeof value === 'string' && value.length > MAX_FIELD_LENGTH,
  );
  if (tooLong) return { ok: false, errors: { text: 'invalid' } };

  const values = {
    name: text(data, 'name'),
    phone: text(data, 'phone'),
    email: text(data, 'email'),
    postcode: text(data, 'postcode'),
    service: text(data, 'service'),
    consent: text(data, 'consent') !== '',
    files,
  };
  const errors = validateEnquiry(values, enquiryLimits);
  if (!Object.hasOwn(services, values.service)) errors.service = 'required';
  // Stricter than the browser check: one plain address, since it becomes the Reply-To header.
  if (/[,;:<>()[\]\\"]/.test(values.email)) errors.email = 'invalid';
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const message = text(data, 'message');
  // Single-line values end up in the subject and headers of the e-mail.
  const singleLine = [values.name, values.phone, values.email];
  if (
    values.name.length > MAX_NAME_LENGTH ||
    message.length > MAX_MESSAGE_LENGTH ||
    // Also line separators and direction overrides, which have no place in these either.
    singleLine.some((value) => /[\p{Cc}\p{Zl}\p{Zp}‪-‮⁦-⁩]/u.test(value))
  ) {
    return { ok: false, errors: { text: 'invalid' } };
  }

  const attachments: Attachment[] = [];
  for (const file of files) {
    const content = Buffer.from(await file.arrayBuffer());
    const contentType = sniffType(content);
    if (!contentType) return { ok: false, errors: { files: 'type' } };
    attachments.push({ filename: safeFileName(file.name, contentType), contentType, content });
  }

  return {
    ok: true,
    enquiry: {
      name: values.name,
      phone: values.phone,
      email: values.email,
      postcode: normalisePostcode(values.postcode),
      service: services[values.service] ?? values.service,
      message,
      attachments,
    },
  };
}
