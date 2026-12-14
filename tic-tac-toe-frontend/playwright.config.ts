import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'

const frontendDir = path.dirname(fileURLToPath(import.meta.url))
const apiDir = path.resolve(frontendDir, '../tic-tac-toe-api')

/** Локально 3001 — на 3000 часто сидит Cursor/другой dev; в CI по умолчанию 3000. */
const e2eApiPort = Number(
  process.env.E2E_API_PORT ?? (process.env.CI ? 3000 : 3010),
)
const e2eApiOrigin = `http://127.0.0.1:${e2eApiPort}`
/** Отдельно от `make dev` (5173), чтобы не переиспользовать Vite с API на :3000. */
const e2eWebPort = process.env.CI ? 4173 : 5174
const e2eWebOrigin = `http://localhost:${e2eWebPort}`

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// require('dotenv').config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './e2e',
  /* Maximum time one test can run for. */
  timeout: 30 * 1000,
  expect: {
    /**
     * Maximum time expect() should wait for the condition to be met.
     * For example in `await expect(locator).toHaveText();`
     */
    timeout: 5000,
  },
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Maximum time each action such as `click()` can take. Defaults to 0 (no limit). */
    actionTimeout: 0,
    /* Base URL to use in actions like `await page.goto('/')`. */
    baseURL: process.env.CI ? 'http://localhost:4173' : e2eWebOrigin,

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',

    /* Без окон по умолчанию; отладка: `npm run test:e2e -- --headed` или PLAYWRIGHT_HEADED=1 */
    headless: process.env.PLAYWRIGHT_HEADED !== '1',
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
      },
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
      },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: {
    //     ...devices['Pixel 5'],
    //   },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: {
    //     ...devices['iPhone 12'],
    //   },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: {
    //     channel: 'msedge',
    //   },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: {
    //     channel: 'chrome',
    //   },
    // },
  ],

  /* Folder for test artifacts such as screenshots, videos, traces, etc. */
  // outputDir: 'test-results/',

  webServer: [
    {
      command: `PORT=${e2eApiPort} npm run start`,
      cwd: apiDir,
      port: e2eApiPort,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    {
      command: process.env.CI
        ? 'npm run preview'
        : `VITE_API_BASE_URL=${e2eApiOrigin} npm run dev -- --port ${e2eWebPort} --strictPort`,
      cwd: frontendDir,
      port: e2eWebPort,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
})
