import { describe, expect, it } from 'vitest';
import { localBusinessJsonLd, robotsTxt, serializeJsonLd, sitemapXml } from './seo';

const details = {
  name: 'Joinery',
  description: 'Windows and doors',
  url: 'https://example.test/',
  image: 'https://example.test/og.png',
  email: 'hello@example.test',
  addresses: [{ street: '1 Mill Road', town: 'Exampleton', postcode: 'RG1 1AA' }],
  areasServed: ['Berkshire'],
  profiles: ['https://social.test/joinery'],
};

describe('localBusinessJsonLd', () => {
  it('describes the business with British addresses and the areas served', () => {
    const data = localBusinessJsonLd(details);
    expect(data['@type']).toBe('HomeAndConstructionBusiness');
    expect(data.address[0]).toMatchObject({
      addressLocality: 'Exampleton',
      postalCode: 'RG1 1AA',
      addressCountry: 'GB',
    });
    expect(data.areaServed).toEqual([{ '@type': 'AdministrativeArea', name: 'Berkshire' }]);
  });

  it('links the social profiles', () => {
    expect(localBusinessJsonLd(details).sameAs).toEqual(['https://social.test/joinery']);
  });

  it('gives a telephone only when there is a real number', () => {
    expect(localBusinessJsonLd(details)).not.toHaveProperty('telephone');
    expect(localBusinessJsonLd({ ...details, phoneHref: 'tel:+441184960000' })).toHaveProperty(
      'telephone',
      '+441184960000',
    );
  });
});

describe('serializeJsonLd', () => {
  it('cannot close the script element it sits in', () => {
    const text = serializeJsonLd({ name: '</script><b>' });
    expect(text).not.toContain('<');
    expect(JSON.parse(text)).toEqual({ name: '</script><b>' });
  });
});

describe('sitemap and robots', () => {
  it('lists the addresses, escaped for XML', () => {
    expect(sitemapXml(['https://example.test/?a=1&b=2'])).toContain(
      '<loc>https://example.test/?a=1&amp;b=2</loc>',
    );
  });

  it('blocks nothing and points at the sitemap', () => {
    const text = robotsTxt('https://example.test/sitemap.xml');
    expect(text).not.toContain('Disallow');
    expect(text).toContain('Sitemap: https://example.test/sitemap.xml');
  });
});
