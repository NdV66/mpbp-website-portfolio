/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    environment: 'jsdom',
    globals: false,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
    passWithNoTests: true,
    // Logic and the component library must stay covered; `pnpm test` fails below the thresholds.
    coverage: {
      provider: 'v8',
      include: ['src/{ui,i18n,lib}/**/*.{ts,tsx}'],
      exclude: ['**/*.{test,stories}.{ts,tsx}'],
      reporter: ['text-summary', 'html'],
      thresholds: { statements: 95, branches: 90, functions: 95, lines: 95 },
    },
  },
});
