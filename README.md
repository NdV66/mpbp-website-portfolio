# MPBP website

Marketing site for MPBP Bespoke Joinery, a UK maker of timber windows and doors. Astro + React islands,
TypeScript (strict), CSS Modules over design tokens, English now and translation-ready (every text lives in
typed dictionaries, a parity test keeps locales in step). Live at <https://mpbpgroupltd.co.uk>.

This repository is a **portfolio copy** of the project: the code is real, but the business's phone numbers, e-mail
and addresses are replaced with placeholders, and the photos of customers' homes in the "Before and after" section
are replaced with grey placeholders. The original has a private history with the client's deployment settings.

## What is in it

- **Component library** in `fe/src/ui` (each component with a CSS module, a unit test, a Storybook story), page
  sections in `fe/src/sections` that compose it and never restyle it.
- **Design tokens** generated from a single TypeScript source into CSS custom properties; no hardcoded colours,
  spacing, radii or breakpoints.
- **i18n**: no user-facing string in components, `Astro` routing ready for a second language.
- **Accessibility**: semantic HTML, keyboard use, visible focus, AA contrast, checked by axe in the e2e set.
- **Tests**: Vitest + Testing Library for units, Playwright for user flows on desktop, Android and iPhone/iPad
  (WebKit).
- **Contact form without a third party**: a small PHP sender (`be/php`, PHPMailer over the client's own mailbox)
  with a self-hosted proof-of-work challenge instead of a captcha, a honeypot, an `Origin` check, file-based rate
  limits, and images attached by content type and never stored. A Node twin (`be/`) is used for local development.
- **SEO and performance**: static output, structured data, sitemap, optimised images, strict security headers.

## Layout

```
/fe   frontend (Astro app, component library, tests)
/be   contact form sender (Node for local development, PHP for production)
```

## Run locally

Requires Node 22+ and pnpm.

```
pnpm install
pnpm dev        # http://localhost:4321
pnpm dev:api    # contact form sender, next to pnpm dev
pnpm test       # unit
pnpm e2e        # Playwright
pnpm storybook  # component library
```

## Notice

The code is shown as a work sample. The brand name, logo, texts and photographs belong to MPBP Group Ltd and are
used with its permission; they are not licensed for reuse.
