/**
 * Validation rules of the enquiry form. Pure functions that return error CODES, never text:
 * the form maps codes to translated messages, so the rules work in every language.
 */

import { acceptedFileTypes } from '../../config/enquiry';

export type EnquiryField =
  'name' | 'phone' | 'email' | 'postcode' | 'service' | 'consent' | 'files';

export type EnquiryErrorCode =
  | 'required'
  | 'invalid'
  | 'tooMany'
  | 'tooLarge'
  | 'totalTooLarge'
  | 'type'
  /** Only the server can tell: its virus scanner refused a file. */
  | 'infected';

export type EnquiryErrors = Partial<Record<EnquiryField, EnquiryErrorCode>>;

export interface EnquiryValues {
  name: string;
  phone: string;
  email: string;
  postcode: string;
  service: string;
  consent: boolean;
  files: readonly File[];
}

export interface FileLimits {
  maxFiles: number;
  maxFileSizeMb: number;
  maxTotalSizeMb: number;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Outward code, optional space, inward code: "RG1 1AA", "SW1A 1AA", "M1 1AE". */
const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i;
/** 0 or +44 (or 0044), then 9 or 10 digits: "07700 900123", "+44 1491 570000". */
const UK_PHONE = /^(?:\+44|0044|0)\d{9,10}$/;
const BYTES_PER_MB = 1024 * 1024;

export const isValidEmail = (value: string): boolean =>
  value.length <= 254 && EMAIL.test(value.trim());

/** Accepts spaces, dashes, dots and brackets, and the "(0)" in "+44 (0)7700 900123". */
export function isValidUkPhone(value: string): boolean {
  const compact = value
    .trim()
    .replace(/\(0\)/g, '')
    .replace(/[\s\-.()]/g, '');
  return UK_PHONE.test(compact);
}

export const isValidUkPostcode = (value: string): boolean => UK_POSTCODE.test(value.trim());

/** "rg11aa" becomes "RG1 1AA". Returns the input unchanged if it is not a postcode. */
export function normalisePostcode(value: string): string {
  const compact = value.replace(/\s+/g, '').toUpperCase();
  return UK_POSTCODE.test(compact) ? `${compact.slice(0, -3)} ${compact.slice(-3)}` : value.trim();
}

/** Photos only (see `acceptedFileTypes`), by MIME type or, when the browser gives none, by ending. */
export function isAcceptedFile(file: File): boolean {
  const types: readonly string[] = acceptedFileTypes.mimeTypes;
  if (file.type) return types.includes(file.type.toLowerCase());
  const extensions: readonly string[] = acceptedFileTypes.extensions;
  const ending = /\.([^.]+)$/.exec(file.name)?.[1]?.toLowerCase();
  return ending !== undefined && extensions.includes(ending);
}

/** The first problem with a set of attachments, or `undefined` when they are fine. */
export function validateFiles(
  files: readonly File[],
  limits: FileLimits,
): EnquiryErrorCode | undefined {
  if (files.length > limits.maxFiles) return 'tooMany';
  if (files.some((file) => !isAcceptedFile(file))) return 'type';
  if (files.some((file) => file.size > limits.maxFileSizeMb * BYTES_PER_MB)) return 'tooLarge';
  const total = files.reduce((sum, file) => sum + file.size, 0);
  if (total > limits.maxTotalSizeMb * BYTES_PER_MB) return 'totalTooLarge';
  return undefined;
}

/**
 * Checks the whole form. Required: name, a phone number or an e-mail address (at least one),
 * postcode, service and consent. Optional: the project description and the files (which are
 * limited when given). When neither contact is given, the error sits on `phone`.
 */
export function validateEnquiry(values: EnquiryValues, limits: FileLimits): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (!values.name.trim()) errors.name = 'required';

  const phone = values.phone.trim();
  const email = values.email.trim();
  if (!phone && !email) errors.phone = 'required';
  if (phone && !isValidUkPhone(phone)) errors.phone = 'invalid';
  if (email && !isValidEmail(email)) errors.email = 'invalid';

  if (!values.postcode.trim()) errors.postcode = 'required';
  else if (!isValidUkPostcode(values.postcode)) errors.postcode = 'invalid';

  if (!values.service) errors.service = 'required';

  if (!values.consent) errors.consent = 'required';

  const fileError = validateFiles(values.files, limits);
  if (fileError) errors.files = fileError;

  return errors;
}
