const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  testMatch: "**/ui-preview.spec.js",
  timeout: 30000,
  webServer: {
    command: "python tests/serve_preview.py",
    url: "http://127.0.0.1:4173/preview/",
    reuseExistingServer: true,
    timeout: 10000
  },
  use: {
    baseURL: process.env.PREVIEW_URL || "http://127.0.0.1:4173/preview/",
    headless: true,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : {}
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }
  ]
});
