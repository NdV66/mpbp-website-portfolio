// Writes be/php/app/shared.json from the same TypeScript modules the form and the Node sender use,
// so the PHP sender cannot drift from them. `pnpm --dir be test` fails when the file is stale.
// Run: node --experimental-strip-types be/scripts/sync-php-shared.mjs  (or `npm --prefix be run php:sync`)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { contact } from '../../fe/src/config/contact.ts';
import { enquiryLimits } from '../../fe/src/config/enquiry.ts';
import { en } from '../../fe/src/i18n/locales/en.ts';

const fill = (text) =>
  text
    .replaceAll('{company}', contact.companyName)
    .replaceAll('{phone}', contact.phone)
    .replaceAll('{whatsapp}', contact.whatsapp);

export const shared = {
  limits: { ...enquiryLimits },
  services: { ...en.contact.fields.service.options },
  // The sender's display name, and the automatic reply to the visitor, ready to send.
  acknowledgement: {
    fromName: contact.companyName,
    subject: fill(en.contact.acknowledgement.subject),
    text: fill(en.contact.acknowledgement.body),
  },
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const target = new URL('../php/app/shared.json', import.meta.url);
  writeFileSync(target, `${JSON.stringify(shared, null, 2)}\n`);
  console.log('wrote be/php/app/shared.json');
}
