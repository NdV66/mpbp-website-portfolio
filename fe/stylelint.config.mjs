/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: [
    'dist/**',
    '.astro/**',
    'coverage/**',
    'playwright-report/**',
    'storybook-static/**',
    // Injects generated CSS via set:html, so the <style> tag looks empty to Stylelint.
    'src/styles/tokens/TokensStyle.astro',
  ],
  overrides: [{ files: ['**/*.astro'], extends: ['stylelint-config-html/astro'] }],
  rules: {
    // CSS Modules: camelCase class names (styles.cardTitle), :global() allowed.
    'selector-class-pattern': [
      '^[a-z][a-zA-Z0-9]*$',
      { message: 'Use camelCase class names (CSS Modules).' },
    ],
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local'] }],

    // Design tokens only: no literal colors anywhere (tokens are generated from TS).
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': [
      'rgb',
      'rgba',
      'hsl',
      'hsla',
      'hwb',
      'lab',
      'lch',
      'oklab',
      'oklch',
      'color',
    ],

    // Color-bearing properties must take a color token (or a CSS-wide / neutral keyword).
    'declaration-property-value-allowed-list': {
      '/^(color|background-color|fill|stroke|outline-color|caret-color|accent-color)$/': [
        // A color token, or a section-level variable (set by <Section>) with a color-token fallback.
        '/^var\\(--(color|section)-[a-z-]+(, var\\(--color-[a-z-]+\\))?\\)$/',
        'transparent',
        'currentColor',
        'inherit',
        'none',
      ],
    },

    // No pixel values, except on borders/outlines (hairlines) and media queries.
    // Use spacing/radius tokens or rem. Allowed: 0.
    'declaration-property-value-disallowed-list': {
      '/^(?!border|outline|--).+$/': ['/(^|[\\s(,])-?\\d*\\.?\\d+px\\b/'],
    },
  },
};
