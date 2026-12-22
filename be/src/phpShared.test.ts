import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contact } from '../../fe/src/config/contact';
import { en } from '../../fe/src/i18n/locales/en';
import { enquiryLimits } from './enquiry';

/**
 * The PHP sender reads its limits and the list of services from `php/app/shared.json`, which is
 * generated from the TypeScript the form uses. When this fails, run `npm --prefix be run php:sync`.
 */
describe('php/app/shared.json', () => {
  const shared = JSON.parse(
    readFileSync(new URL('../php/app/shared.json', import.meta.url), 'utf8'),
  ) as {
    limits: unknown;
    services: unknown;
    acknowledgement: { fromName: string; subject: string; text: string };
  };

  it('has the automatic reply from the dictionary, with every placeholder filled in', () => {
    const { fromName, subject, text } = shared.acknowledgement;
    expect(fromName).toBe(contact.companyName);
    expect(subject).toBe(en.contact.acknowledgement.subject);
    const expected = en.contact.acknowledgement.body
      .replaceAll('{company}', contact.companyName)
      .replaceAll('{phone}', contact.phone)
      .replaceAll('{whatsapp}', contact.whatsapp);
    expect(text).toBe(expected);
    expect(text).not.toMatch(/[{}]/);
  });

  it('has the same file limits as the form', () => {
    expect(shared.limits).toEqual(enquiryLimits);
  });

  it('has the same services as the form', () => {
    expect(shared.services).toEqual(en.contact.fields.service.options);
  });
});
