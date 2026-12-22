import { contact } from '../../config/contact';
import { cookieSettingsAnchor, routes } from '../../config/routes';
import { getLocalizedPath, type Locale, type Translator } from '../../i18n';
import type { LegalSection } from './LegalDocument';

export type LegalKind = 'privacy' | 'cookies' | 'terms';

/**
 * The sections of each legal text, in reading order. Every key is spelled out so the compiler
 * checks it against the dictionary; the texts themselves live in the dictionaries only.
 */
export function legalSections(
  kind: LegalKind,
  t: Translator,
  locale: Locale,
  analyticsOn = false,
): LegalSection[] {
  const params = {
    company: contact.companyName,
    companyNumber: contact.companyNumber,
    office: contact.registeredOffice,
    email: contact.email,
    phone: contact.phone,
  };
  const privacyLink = (label: string) => ({
    label,
    href: getLocalizedPath(locale, routes.privacy),
  });

  switch (kind) {
    case 'privacy':
      return [
        {
          id: 'who',
          heading: t('legal.privacy.who.heading'),
          body: t('legal.privacy.who.body', params),
        },
        {
          id: 'collect',
          heading: t('legal.privacy.collect.heading'),
          body: t('legal.privacy.collect.body'),
          after: t('legal.privacy.collect.after'),
        },
        {
          id: 'why',
          heading: t('legal.privacy.why.heading'),
          body: t('legal.privacy.why.body'),
          list: t('legal.privacy.why.list'),
          after: t('legal.privacy.why.after'),
        },
        {
          id: 'share',
          heading: t('legal.privacy.share.heading'),
          body: t('legal.privacy.share.body'),
          list: t('legal.privacy.share.list'),
          after: t('legal.privacy.share.after'),
        },
        {
          id: 'transfers',
          heading: t('legal.privacy.transfers.heading'),
          body: t('legal.privacy.transfers.body'),
        },
        {
          id: 'keep',
          heading: t('legal.privacy.keep.heading'),
          body: t('legal.privacy.keep.body'),
          list: t('legal.privacy.keep.list'),
        },
        {
          id: 'rights',
          heading: t('legal.privacy.rights.heading'),
          body: t('legal.privacy.rights.body'),
          list: t('legal.privacy.rights.list'),
          after: t('legal.privacy.rights.after', params),
        },
        {
          id: 'security',
          heading: t('legal.privacy.security.heading'),
          body: t('legal.privacy.security.body'),
        },
        {
          id: 'cookies',
          heading: t('legal.privacy.cookies.heading'),
          body: t('legal.privacy.cookies.body'),
          link: {
            label: t('legal.privacy.cookies.link'),
            href: getLocalizedPath(locale, routes.cookies),
          },
        },
        {
          id: 'changes',
          heading: t('legal.privacy.changes.heading'),
          body: t('legal.privacy.changes.body'),
        },
      ];
    case 'cookies':
      return [
        {
          id: 'what',
          heading: t('legal.cookies.what.heading'),
          body: t('legal.cookies.what.body'),
        },
        {
          id: 'ours',
          heading: t('legal.cookies.ours.heading'),
          body: t('legal.cookies.ours.body'),
        },
        {
          id: 'analytics',
          heading: t('legal.cookies.analytics.heading'),
          body: t('legal.cookies.analytics.body'),
          list: t('legal.cookies.analytics.list'),
          after: t('legal.cookies.analytics.after'),
          link: privacyLink(t('legal.cookies.analytics.link')),
        },
        {
          id: 'choice',
          heading: t('legal.cookies.choice.heading'),
          body: t('legal.cookies.choice.body'),
        },
        {
          id: 'links',
          heading: t('legal.cookies.links.heading'),
          body: t('legal.cookies.links.body'),
        },
        {
          id: cookieSettingsAnchor,
          heading: t('legal.cookies.settings.heading'),
          body: analyticsOn ? t('legal.cookies.settings.bodyOn') : t('legal.cookies.settings.body'),
        },
        {
          id: 'browser',
          heading: t('legal.cookies.browser.heading'),
          body: t('legal.cookies.browser.body'),
        },
      ];
    case 'terms':
      return [
        {
          id: 'about',
          heading: t('legal.terms.about.heading'),
          body: t('legal.terms.about.body', params),
        },
        {
          id: 'information',
          heading: t('legal.terms.information.heading'),
          body: t('legal.terms.information.body'),
        },
        {
          id: 'content',
          heading: t('legal.terms.content.heading'),
          body: t('legal.terms.content.body', params),
        },
        {
          id: 'use',
          heading: t('legal.terms.use.heading'),
          body: t('legal.terms.use.body'),
          list: t('legal.terms.use.list'),
          after: t('legal.terms.use.after'),
        },
        {
          id: 'third-party',
          heading: t('legal.terms.thirdParty.heading'),
          body: t('legal.terms.thirdParty.body'),
        },
        {
          id: 'liability',
          heading: t('legal.terms.liability.heading'),
          body: t('legal.terms.liability.body'),
        },
        {
          id: 'privacy',
          heading: t('legal.terms.privacy.heading'),
          body: t('legal.terms.privacy.body'),
          link: privacyLink(t('legal.terms.privacy.link')),
        },
        {
          id: 'changes',
          heading: t('legal.terms.changes.heading'),
          body: t('legal.terms.changes.body'),
        },
        {
          id: 'law',
          heading: t('legal.terms.law.heading'),
          body: t('legal.terms.law.body'),
        },
      ];
  }
}
