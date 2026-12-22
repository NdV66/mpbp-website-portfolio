const q = (files) => files.map((f) => `"${f}"`).join(' ');

// ESLint and Stylelint must run inside /fe so they pick up fe/*.config files.
export default {
  'fe/**/*.{ts,tsx,js,mjs,astro}': (files) => `npm --prefix fe run lint:js:fix -- ${q(files)}`,
  'be/**/*.ts': (files) => `npm --prefix be run lint:js:fix -- ${q(files)}`,
  'fe/**/*.{css,astro}': (files) => `npm --prefix fe run lint:css:fix -- ${q(files)}`,
  '*.{ts,tsx,js,mjs,astro,json,md,yml,yaml,css}': (files) =>
    `npx --no-install prettier --write ${q(files)}`,
};
