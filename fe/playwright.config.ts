import { defineConfig, devices } from '@playwright/test';

const PORT = 4321;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  // `E2E_WORKERS=1` runs one test at a time, for when the machine is needed for other work.
  ...(process.env['E2E_WORKERS'] ? { workers: Number(process.env['E2E_WORKERS']) } : {}),
  forbidOnly: Boolean(process.env['CI']),
  // `E2E_RETRIES` gives a local run the retries CI has, when a slow machine makes tests flaky.
  retries: process.env['CI'] ? 2 : Number(process.env['E2E_RETRIES'] ?? 0),
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'on-first-retry' },
  webServer: {
    command: `astro build && astro preview --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    // Safari's engine: most visitors on a phone or tablet in the UK use an iPhone or an iPad.
    { name: 'iphone', use: { ...devices['iPhone 15'] } },
    { name: 'tablet', use: { ...devices['iPad (gen 11)'] } },
  ],
});
