/**
 * Business contact data. Not translated, so it lives here and not in the i18n dictionaries.
 * The values in this copy are placeholders; the live site has the business's real ones.
 */
export const contact = {
  whatsapp: '07700 900123',
  /** International format for wa.me links: no plus sign, no spaces. */
  whatsappHref: 'https://wa.me/447700900123',
  phone: '07700 900456',
  /** The phone button of the mobile bar and the structured data use it. */
  phoneHref: 'tel:+447700900456' as string | undefined,
  email: 'hello@example.com',
  emailHref: 'mailto:hello@example.com',
  /** The business's social profiles: footer links and `sameAs` in the structured data. */
  facebookHref: 'https://www.facebook.com/profile.php?id=61582845733174',
  instagramHref: 'https://www.instagram.com/mpbpgroupltd/',
  /** The business's Google listing, where its reviews are. */
  googleReviewsHref: 'https://maps.app.goo.gl/FhThivmM1fpHmqZTA',
  companyNumber: '01234567',
  /** Used in the legal texts. */
  companyName: 'MPBP Group Ltd',
  registeredOffice: 'Second Farm, High Road, Exampleton-on-Thames, RG1 1AB',
} as const;
