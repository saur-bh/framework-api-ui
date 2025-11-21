import { APIRequestContext } from "@playwright/test";
import fs from "fs";
import path from "path";
import { APILogger } from "./logger";
import { test } from "@playwright/test";
import apiConfig from "../framework.config";

export class RequestHandler {
  private request: APIRequestContext;
  private logger: APILogger;
  private baseUrl: string | undefined;
  private defaultBaseUrl: string;
  private apiPath: string = "";
  private queryParams: object = {};
  private apiHeaders: Record<string, string> = {};
  private apiBody: object = {};
  private apiMultipart: Record<string, any> | null = null;
  private defaultAuthToken: string;
  private clearAuthFlag: boolean = false;

  constructor(
    request: APIRequestContext,
    apiBaseUrl: string,
    logger: APILogger,
    authToken: string = "",
  ) {
    this.request = request;
    this.defaultBaseUrl = apiBaseUrl;
    this.logger = logger;
    this.defaultAuthToken = apiConfig.config.apiKey;
  }

  url(url: string) {
    this.baseUrl = url;
    return this;
  }

  path(path: string) {
    this.apiPath = path;
    return this;
  }

  params(params: object) {
    this.queryParams = params;
    return this;
  }

  headers(headers: Record<string, string>) {
    this.apiHeaders = headers;
    return this;
  }

  body(body: object) {
    this.apiBody = body;
    return this;
  }

  multipart(form: Record<string, any>) {
    this.apiMultipart = form;
    return this;
  }

  clearAuth() {
    this.clearAuthFlag = true;
    return this;
  }

  async getRequest(statusCode: number) {
    let responseJSON: any;

    const url = this.getUrl();
    await test.step(`GET request to: ${url}`, async () => {
      this.logger.logRequest("GET", url, this.getHeaders());
      const response = await this.request.get(url, {
        headers: this.getHeaders(),
      });
      this.cleanupFields();
      const actualStatus = response.status();
      try {
        responseJSON = await response.json();
      } catch (error) {
        responseJSON = {};
      }

      this.logger.logResponse(actualStatus, responseJSON);
      this.statusCodeValidator(actualStatus, statusCode, this.getRequest);
    });

    return responseJSON;
  }

  async postRequest(statusCode: number) {
    let responseJSON: any;
    const url = this.getUrl();
    await test.step(`POST request to: ${url}`, async () => {
      const headers = this.getHeaders();
      // Remove JSON content-type for multipart to let Playwright set proper boundaries
      if (this.apiMultipart) {
        delete headers["Content-Type"];
        this.logger.logRequest("POST", url, headers, this.apiMultipart);
      } else {
        this.logger.logRequest("POST", url, headers, this.apiBody);
      }

      const response = await this.request.post(
        url,
        this.apiMultipart
          ? (() => {
              const multipartPayload = this.buildMultipartPayload();
              this.logger.logRequest(
                "POST",
                url,
                headers,
                multipartPayload,
              );
              return { headers, multipart: multipartPayload };
            })()
          : { headers, data: this.apiBody },
      );
      this.cleanupFields();
      const actualStatus = response.status();
      try {
        responseJSON = await response.json();
      } catch (error) {
        responseJSON = {};
      }
      this.logger.logResponse(actualStatus, responseJSON);
      this.statusCodeValidator(actualStatus, statusCode, this.postRequest);
    });

    return await responseJSON;
  }

  async putRequest(statusCode: number) {
    let responseJSON: any;

    const url = this.getUrl();
    await test.step(`PUT request to: ${url}`, async () => {
      this.logger.logRequest("PUT", url, this.getHeaders(), this.apiBody);
      const response = await this.request.put(url, {
        headers: this.getHeaders(),
        data: this.apiBody,
      });
      this.cleanupFields();
      const actualStatus = response.status();
      try {
        responseJSON = await response.json();
      } catch (error) {
        responseJSON = {};
      }
      this.logger.logResponse(actualStatus, responseJSON);
      this.statusCodeValidator(actualStatus, statusCode, this.putRequest);
    });

    return responseJSON;
  }

  async deleteRequest(statusCode: number) {
    let responseJSON: any;
    const url = this.getUrl();
    await test.step(`DELETE request to: ${url}`, async () => {
      this.logger.logRequest("DELETE", url, this.getHeaders());
      const response = await this.request.delete(url, {
        headers: this.getHeaders(),
      });
      this.cleanupFields();
      const actualStatus = response.status();
      try {
        responseJSON = await response.json();
      } catch (error) {
        responseJSON = {};
      }
      this.logger.logResponse(actualStatus, responseJSON);
      this.statusCodeValidator(actualStatus, statusCode, this.deleteRequest);
    });

    return responseJSON;
  }

  private getUrl() {
    const url = new URL(
      `${this.baseUrl ?? this.defaultBaseUrl}${this.apiPath}`,
    );
    for (const [key, value] of Object.entries(this.queryParams)) {
      url.searchParams.append(key, value);
    }
    return url.toString();
  }

  private statusCodeValidator(
    actualStatus: number,
    expectStatus: number,
    callingMethod: Function,
  ) {
    if (actualStatus !== expectStatus) {
      const logs = this.logger.getRecentLogs();
      const error = new Error(
        `Expected status ${expectStatus} but got ${actualStatus}\n\nRecent API Activity: \n${logs}`,
      );
      Error.captureStackTrace(error, callingMethod);
      throw error;
    }
  }

  private getHeaders() {
    const headers = { ...this.apiHeaders };
    if (!this.clearAuthFlag) {
      headers["X-BillomatApiKey"] =
        headers["X-BillomatApiKey"] || this.defaultAuthToken;
    }
    // Do not default headers for multipart if none provided
    if (!this.apiMultipart) {
      headers["Accept"] = headers["Accept"] || "application/json";
      headers["Content-Type"] =
        headers["Content-Type"] || "application/json";
    }

    return headers;
  }

  private buildMultipartPayload(): Record<string, any> {
    // Support either direct fields or wrapped in { formData: { ... } }
    const form = (this.apiMultipart as any)?.formData ?? this.apiMultipart ?? {};
    const normalized: Record<string, any> = {};
    for (const [key, raw] of Object.entries(form)) {
      if (raw && typeof raw === "object" && (raw as any).value !== undefined) {
        const valueObj = raw as any;
        const v = valueObj.value;
        const options = valueObj.options || {};
        let filePath: string | undefined;
        if (typeof v === "string") {
          filePath = v;
        } else if (v && typeof v === "object" && "path" in v) {
          // fs.ReadStream has a `path` property
          filePath = (v as any).path as string;
        }
        if (filePath) {
          const buffer = fs.readFileSync(filePath);
          normalized[key] = {
            name: options.filename ?? path.basename(filePath),
            mimeType:
              options.contentType === null ? undefined : options.contentType,
            buffer,
          };
        } else if (Buffer.isBuffer(v)) {
          normalized[key] = {
            name: options.filename ?? key,
            mimeType:
              options.contentType === null ? undefined : options.contentType,
            buffer: v,
          };
        } else {
          // Fallback: pass through the value
          normalized[key] = v;
        }
      } else {
        normalized[key] = raw as any;
      }
    }
    return normalized;
  }

  private cleanupFields() {
    this.apiBody = {};
    this.apiMultipart = null;
    this.apiHeaders = {};
    this.baseUrl = undefined;
    this.apiPath = "";
    this.queryParams = {};
    this.clearAuthFlag = false;
  }
}
