import { defineConfig, devices } from "@playwright/test";
import { generateCustomLayout } from "./helpers/my_custom_layout";

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import dotenv from "dotenv";
dotenv.config();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [
    ["list"],
    ["html"],
    [
      "./node_modules/playwright-slack-report/dist/src/SlackReporter.js",
      {
        channels: ["#invoice-automation-api-result"], // provide one or more Slack channels
        sendResults: "off", // "always" , "on-failure", "off"
      },
    ],
  ],
  use: {},

  projects: [
    {
      name: "api-testing",
    },
    {
      name: "banking-ui-testing",
      testDir: "./tests/ui/banking",
      use: {
        ...devices["Desktop Chrome"],
        // Screenshot configuration
        screenshot: {
          mode: "only-on-failure", // Takes screenshot on failure
          fullPage: true, // Captures full scrollable page
        },
        // Video configuration
        video: {
          mode: "retain-on-failure", // Records video and keeps it only on failure
          size: { width: 1280, height: 720 }, // Video dimensions
        },
        // Trace configuration (for debugging)
        trace: "retain-on-failure", // Keeps trace file only on failure
      },
    },
  ],
});
