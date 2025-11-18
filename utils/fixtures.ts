import { test as base } from "@playwright/test";
import { RequestHandler } from "../utils/request-handler";
import { APILogger } from "./logger";
import { setCustomExpectLogger } from "./custom-expect";
import apiConfig from "../api-test.config";

export type TestOptions = {
  api: RequestHandler;
  config: typeof apiConfig.config;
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
  config: async ({}, use) => {
    await use(apiConfig.config);
  },
});
