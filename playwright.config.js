import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  timeout: 120000,
  expect: {
    timeout: 20000
  },

  fullyParallel: false,        // ← no parallel
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,                  // ← one worker only

  reporter: 'html',

  use: {
    headless: false,
    channel: 'chrome',         // ← chrome only
    viewport: { width: 1280, height: 720 },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure'
  },

  projects: [
    {
      name: 'chrome',
      use: { channel: 'chrome' }
    }
  ]
});