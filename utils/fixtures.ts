import { test as base } from "@playwright/test";
import type { Page } from "@playwright/test";
import { RequestHandler } from "../utils/request-handler";
import { APILogger } from "./logger";
import { setCustomExpectLogger } from "./custom-expect";
import apiConfig from "../framework.config";
import { performLogin } from "../helpers/login";

export type TestOptions = {
  api: RequestHandler;
  config: typeof apiConfig.config;
  page: Page;
};

export type WorkerFixture = {
  authToken: string;
};

export const test = base.extend<TestOptions, WorkerFixture>({
  api: async ({ request }, use) => {
    const logger = new APILogger();
    setCustomExpectLogger(logger);
    const requestHandler = new RequestHandler(
      request,
      apiConfig.config.apiUrl,
      logger,
    );
    await use(requestHandler);
  },
  page: async ({ page }, use, testInfo) => {
    const logger = new APILogger();
    setCustomExpectLogger(logger);
    // Precondition: login before each UI test using configurable strategy
    await performLogin(page);

    await use(page);

    // Take a screenshot after test completion (pass or fail)
    // This will be the last state screenshot
    if (testInfo.status === "passed") {
      await page.screenshot({
        path: `test-results/screenshots/${testInfo.titlePath.join("-")}-final.png`,
        fullPage: true,
      });

      // Attach screenshot to the HTML report
      await testInfo.attach("final-screenshot", {
        body: await page.screenshot({ fullPage: true }),
        contentType: "image/png",
      });
    }
  },
  config: async ({}, use) => {
    await use(apiConfig.config);
  },
});
