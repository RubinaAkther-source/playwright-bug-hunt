// Playwright settings for the bug hunt. You shouldn't need to change this file.
const { defineConfig, devices } = require("@playwright/test");

const PORT = 4747;
const external = Boolean(process.env.BASE_URL);
// "npm run watch" runs your tests in a visible browser, slowed down so you can follow each step.
const watching = process.env.npm_lifecycle_event === "watch";
// The bug bounty records its report slowly too, so the videos are easy to follow.
const recording = Boolean(process.env.BOUNTY_RECORDING);
const slowMo = watching ? 700 : recording ? 400 : 0;
// The bounty's quick scoring runs skip traces and videos to save time.
const scoring = external && !recording;

module.exports = defineConfig({
  testDir: "./tests",
  timeout: watching || recording ? 60000 : 15000,
  fullyParallel: true,
  workers: watching ? 1 : undefined,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.BASE_URL || `http://localhost:${PORT}`,
    launchOptions: { slowMo },
    // A trace is the step-by-step timeline you see in UI mode and in the report.
    trace: scoring ? "off" : "on",
    video: {
      mode: scoring ? "off" : "retain-on-failure",
      // Draws a pointer, outlines the element being used and names each action in the video.
      size: { width: 1280, height: 720 },
      show: {
        actions: {
          duration: 900,
          position: "top",
          style: {
            highlight: "border: 4px solid #e5484d; border-radius: 10px; background: rgba(229, 72, 77, 0.15)",
            title: "font-size: 22px",
          },
        },
        test: { level: "title", position: "bottom-right" },
      },
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Starts the app for you while the tests run, unless the bounty script already started one.
  webServer: external
    ? undefined
    : { command: `node server.js --port ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: true },
});
