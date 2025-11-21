# Playwright API & UI Testing Framework

Lightweight testing framework built on Playwright covering API and UI flows with typed helpers, shared fixtures, configurable login, and JSON Schema validation.

## Overview

- Uses Playwright’s test runner with custom fixtures (`utils/fixtures`) exposing `api` and an authenticated `page`.
- HTTP client wrapper (`utils/request-handler`) centralizes headers, auth, and response parsing.
- Response validation via AJV (`utils/schema-validator`) with schemas under `response-schemas/`.
- API key authentication via `X-BillomatApiKey` is set automatically from `framework.config.ts`.
- Banking API tests under `tests/api/banking/` include File Service upload and Mambu client/payment order flows.
- UI tests (e.g., `tests/ui/banking/send-money.spec.ts`) start from a logged-in state via the shared fixture.

## Project Layout

- `utils/request-handler.ts`: Composable HTTP methods and default headers; supports normalized multipart uploads.
- `utils/fixtures.ts`: Extends Playwright `test` with `api`, `config`, and an authenticated `page`.
- `utils/custom-expect.ts`: Adds `shouldMatchSchema(group, name, [strict])` assertion.
- `utils/schema-validator.ts`: AJV setup with `ajv-formats` for common formats.
- `response-schemas/<Group>/<Name>_schema.json`: JSON Schemas used for validation.
- `tests/api/banking/mambu/ClientCreation.spec.ts`: Create Mambu client.
- `tests/api/banking/mambu/PaymentOrderCreation.spec.ts`: Create payment order.
- `tests/api/banking/file-service/file-serviceUpload.spec.ts`: Upload file via File Service.
- `framework.config.ts`: Environment configuration for API and UI tests, including optional UI login selectors.

## Setup

- Requirements: Node.js LTS, npm, Playwright.
- Install dependencies:
  - `npm ci` (preferred for locked deps) or `npm install`.
- Optional: Install browsers if not already installed:
  - `npx playwright install --with-deps`
 - Environment variables:
   - Copy `.env.example` to `.env` and fill values: `cp .env.example .env`
   - Variables: `STG_API_URL`, `STG_UI_URL`, `STG_UI_USR_EMAIL`, `STG_UI_USR_PWD`, `STG_API_Key`, `STG_UI_LANG`
   - `.env` is git-ignored; commit only `.env.example`.

### UI Login Selector Configuration (Per App)

- `framework.config.ts` includes optional `config.uiLogin` to adapt login across apps:
  - `titleBefore`: expected page title before login.
  - `titleAfter`: expected page title after login.
  - `emailLabel`: label text for email/username field.
  - `passwordLabel`: label text for password field.
  - `submitButtonName`: visible name of the submit button.
- Example override:

```ts
// framework.config.ts
const config = {
  // ...env values
  uiLogin: {
    titleBefore: 'MyApp - Login',
    titleAfter: 'MyApp Dashboard',
    emailLabel: 'Username',
    passwordLabel: 'Passcode',
    submitButtonName: 'Log in',
  },
};
```

The page fixture calls `helpers/login.performLogin(page)` and uses these selectors.

### UI Language

- Default UI language is controlled via `config.uiLang` (`framework.config.ts`).
- Set `STG_UI_LANG` in `.env` (default `en-GB`).
- The page fixture sets `localStorage['i18nextLng']` before loading the UI so the app renders in the selected language.

## Running Tests

- Run all tests:
  - `npx playwright test`
- Run a specific file:
  - `npx playwright test tests/api/banking/mambu/ClientCreation.spec.ts`
- Filter by test name:
  - `npx playwright test -g "Send Money"`
- View report:
  - `npx playwright show-report`
 - UI headed mode:
   - `npx playwright test --headed`
   - Filter and headed: `npx playwright test tests/ui/banking/send-money.spec.ts -g "Send Money" --headed`

## Writing Tests

- Import the extended `test` and `expect`:
  - `import { test } from '../utils/fixtures'`
  - `import { expect } from '../utils/custom-expect'`
- Clients list example (`GET /clients`):
  - `const res = await api.path('/clients').getRequest(200)`
  - `const payload = res.clients`
  - `await expect(payload).shouldMatchSchema('Clients', 'GET_Clients', true)`
  - `expect(Array.isArray(payload.client)).toBe(true)`
  - `expect(payload.client.length).toBeGreaterThan(0)`

- Client by ID example (`GET /clients/:id`):
  - `const res = await api.path(
    \\`/clients/\\${config.clientId}\\`
    ).params({ format: 'json' }).getRequest(200)`
  - `const client = res.client`
  - `await expect(client).shouldMatchSchema('Clients', 'GET_Client_By_ID', true)`
  - `expect(client.id).toBe(config.clientId)`

## Authentication

- API key-based: the request handler sets `X-BillomatApiKey` from `framework.config.ts` unless `.clearAuth()` is called.
- To call public endpoints, use `.clearAuth()` to omit the header.

## Request Handler

- Default headers: `Accept: application/json`, `Content-Type: application/json` (suppressed for multipart).
- Non-JSON GET responses are handled gracefully (try/catch around `response.json()`).
- Compose requests fluently:
  - `api.path('/endpoint').headers({...}).body({...}).getRequest(200)`
  - `.params({ format: 'json' })` appends query parameters.
  - `.clearAuth()` removes `X-BillomatApiKey` for the next request.

### Multipart Uploads

- The request handler supports a normalized multipart payload compatible with Playwright.
- Recommended approach: use buffer for files to avoid stream errors.
- Example (buffer-based upload with filename and mime type):

```ts
import fs from 'fs';
import path from 'path';

const fileBuffer = fs.readFileSync(
  path.resolve('tests/api/banking/file-service/uploads/withxml.pdf')
);
const multipart = {
  file: {
    name: 'withxml.pdf',
    mimeType: 'application/pdf',
    buffer: fileBuffer,
  },
  uploader: 'qa-bot',
};

const res = await api
  .path('/files')
  .headers({})         // no default headers for multipart
  .clearAuth()         // remove default auth if endpoint is public
  .multipart(multipart)
  .postRequest(201);
```

- If you have a Postman-style `formData` with file options, the helper normalizes it internally.
- Avoid passing raw `fs.ReadStream` directly to Playwright multipart, as it can error (`stream.on is not a function`).

## JSON Schema

- Schemas live under `response-schemas/<Group>/<Name>_schema.json`.
- Group and Name should match your test’s `shouldMatchSchema(group, name)` call.
- AJV v8 with `ajv-formats` is configured in `utils/schema-validator.ts`.

### Creating a JSON Schema

1. Capture a sample response (run the test and log the payload).
2. Create a folder under `response-schemas` for the logical group (e.g., `Rate/`).
3. Add a schema file, e.g., `GET_rates_schema.json`.
4. Define `type`, `properties`, and `required` fields. Example:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "GET Rates",
  "type": "object",
  "properties": {
    "id": { "type": "number" },
    "source_currency": { "type": "string" },
    "destination_currency": { "type": "string" },
    "rate": { "type": "number" },
    "market_rate": { "type": "number" },
    "markup": { "type": "number" },
    "created_at": { "type": "string", "format": "date-time" },
    "updated_at": { "type": "string", "format": "date-time" }
  },
  "required": [
    "source_currency",
    "destination_currency",
    "rate",
    "market_rate",
    "markup"
  ],
  "additionalProperties": true
}
```

5. Reference it in your test:

- `await expect(response).shouldMatchSchema('Rate', 'GET_rates')`

### Validating Responses

- Use `shouldMatchSchema(group, name, strict)`:
  - `group`: folder name under `response-schemas`.
  - `name`: base schema file name without `_schema.json`.
  - `strict` (optional): if true, enforces stricter checks as configured.

## Test Data with Faker

- Dynamic test data for creating/updating clients is generated via `@faker-js/faker`.
- See `framework.config.ts` for the `createClient` object that uses faker for fields like `email`, `city`, `bank_iban`, etc.
- This keeps tests robust and avoids collisions when creating resources.

## Formatting

- Prettier is configured. Format the repo:
  - `npm run format`
- Check formatting:
  - `npm run format:check`

## Conventions

- Directory and schema names should be descriptive and consistent with endpoint purpose.
- Prefer `Accept: application/json` on GET; include `Content-Type: application/json` when sending bodies.
- Keep auth explicit per test when needed:
  - `X-BillomatApiKey` is set by default; use `.clearAuth()` for public endpoints.
  - Override explicitly via `.headers({ X-BillomatApiKey: '...' })` when required.

## Troubleshooting

- `Unexpected token '<' ... is not valid JSON`: server returned HTML; use `Accept: application/json` and ensure the handler guards JSON parsing.
- `MISSING_EMAIL` or 400 on auth: ensure `email` and `password` are sent at the top level of the auth payload.
- 5xx from public endpoints: remove `Authorization` or call `.clearAuth()`.
 - `ENOENT` reading upload file: ensure the path matches repo layout, e.g., `tests/api/banking/file-service/uploads/withxml.pdf`.
 - `apiRequestContext.post: stream.on is not a function`: switch to buffer-based multipart payload.

## License

Apache-2.0

## Optional: Slack Reporting

Slack reporting is supported via the `playwright-slack-report` CLI, but no GitHub Actions workflow currently exists in this repository.

### Add a Workflow

- Create `.github/workflows/ci.yml` to install deps, run tests, upload artifacts, and then execute:
  - `npx playwright-slack-report --config="${GITHUB_WORKSPACE}/cli_config.json" --json-results="${GITHUB_WORKSPACE}/test-results/results.json"`
- Add `SLACK_BOT_USER_OAUTH_TOKEN` (Bot token with `chat:write`) in repo Secrets. Optionally, set `SLACK_WEBHOOK_URL` if using webhooks.

### CLI Configuration

- `cli_config.json` should include channels in `sendUsingBot.channels`, set `sendResults: "always"`, and any preferences like `showInThread`.
### UI Tests: Authenticated Page Fixture

- UI tests automatically start from an authenticated session via the `page` fixture.
- Example:

```ts
import { test } from '../../../utils/fixtures';
import { expect } from '../../../utils/custom-expect';

test('Send Money', async ({ page }) => {
  // Already logged in by the fixture
  await expect(page).toHaveTitle('aifinyo Banking');
  // Continue your flow...
});
```

To customize login locators per app, update `config.uiLogin` in `framework.config.ts`.
