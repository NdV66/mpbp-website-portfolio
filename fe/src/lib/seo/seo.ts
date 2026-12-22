/** Pure builders for what search engines and link previews read. No user-facing text here. */

export interface PostalAddress {
  street: string;
  town: string;
  postcode: string;
}

export interface BusinessDetails {
  name: string;
  description: string;
  url: string;
  image: string;
  email: string;
  /** A `tel:` link; left out until the real number is known. */
  phoneHref?: string | undefined;
  addresses: readonly PostalAddress[];
  areasServed: readonly string[];
  /** The business's profiles on other sites. */
  profiles: readonly string[];
}

/** schema.org description of the business (a kind of LocalBusiness). */
export function localBusinessJsonLd(details: BusinessDetails) {
  const telephone = details.phoneHref?.replace(/^tel:/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: details.name,
    description: details.description,
    url: details.url,
    image: details.image,
    email: details.email,
    sameAs: details.profiles,
    ...(telephone ? { telephone } : {}),
    address: details.addresses.map(({ street, town, postcode }) => ({
      '@type': 'PostalAddress',
      streetAddress: street,
      addressLocality: town,
      postalCode: postcode,
      addressCountry: 'GB',
    })),
    areaServed: details.areasServed.map((name) => ({ '@type': 'AdministrativeArea', name })),
  };
}

/** JSON safe inside a script element: no text in it can close the element. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function sitemapXml(urls: readonly string[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

/**
 * Allows everything on purpose: the preview is kept out of search by the `X-Robots-Tag` header,
 * which a crawler can only read when it may fetch the page.
 */
export function robotsTxt(sitemapUrl: string): string {
  return ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemapUrl}`, ''].join('\n');
}
