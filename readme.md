# Playwright API Testing Framework

Lightweight API testing framework built on Playwright with typed helpers, fixtures, and JSON Schema validation.

## Overview

- Uses Playwright’s test runner with custom fixtures (`utils/fixtures`) exposing `api`.
- HTTP client wrapper (`utils/request-handler`) centralizes headers, auth, and response parsing.
- Response validation via AJV (`utils/schema-validator`) with schemas under `response-schemas/`.
- API key authentication via `X-BillomatApiKey` is set automatically from `api-test.config.ts`.
- Clients API tests in `tests/Clients.spec.ts` cover list, get by id, create, update, and delete flows.

## Project Layout

- `utils/request-handler.ts`: Composable HTTP methods and default headers (`Accept`, `Content-Type`).
- `utils/fixtures.ts`: Extends Playwright `test` with `api` client and `authToken`.
- `utils/custom-expect.ts`: Adds `shouldMatchSchema(group, name, [strict])` assertion.
- `utils/schema-validator.ts`: AJV setup with `ajv-formats` for common formats.
- `response-schemas/<Group>/<Name>_schema.json`: JSON Schemas used for validation.
- `tests/Clients.spec.ts`: End-to-end tests for Clients endpoints (GET/POST/PUT/DELETE).
- `api-test.config.ts`: Environment and base URL configuration for API tests.

## Setup

- Requirements: Node.js LTS, npm, Playwright.
- Install dependencies:
  - `npm ci` (preferred for locked deps) or `npm install`.
- Optional: Install browsers if not already installed:
  - `npx playwright install --with-deps`
 - Environment variables:
   - Copy `.env.example` to `.env` and fill values: `cp .env.example .env`
   - Variables: `STG_API_URL`, `STG_USR_EMAIL`, `STG_USR_PWD`, `STG_API_Key`
   - `.env` is git-ignored; commit only `.env.example`.

## Running Tests

- Run all tests:
  - `npx playwright test`
- Run a specific file:
  - `npx playwright test tests/Clients.spec.ts`
- Filter by test name:
  - `npx playwright test -g "Get Clients"`
- View report:
  - `npx playwright show-report`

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

- API key-based: the request handler sets `X-BillomatApiKey` from `api-test.config.ts` unless `.clearAuth()` is called.
- To call public endpoints, use `.clearAuth()` to omit the header.

## Request Handler

- Default headers: `Accept: application/json`, `Content-Type: application/json`.
- Non-JSON GET responses are handled gracefully (try/catch around `response.json()`).
- Compose requests fluently:
  - `api.path('/endpoint').headers({...}).body({...}).getRequest(200)`
  - `.params({ format: 'json' })` appends query parameters.
  - `.clearAuth()` removes `X-BillomatApiKey` for the next request.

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
- See `api-test.config.ts` for the `createClient` object that uses faker for fields like `email`, `city`, `bank_iban`, etc.
- This keeps tests robust and avoids collisions when creating resources.

## Formatting

- Prettier is configured. Format the repo:
  - `npm run format`
- Check formatting:
  - `npm run format:check`

## Conventions

- Directory and schema names should be descriptive and consistent with endpoint purpose.
- Prefer `Accept: application/json` on GET; include `Content-Type: application/json` when sending bodies.
- Keep `Authorization` explicit per test to avoid unintended leakage across requests.

## Troubleshooting

- `Unexpected token '<' ... is not valid JSON`: server returned HTML; use `Accept: application/json` and ensure the handler guards JSON parsing.
- `MISSING_EMAIL` or 400 on auth: ensure `email` and `password` are sent at the top level of the auth payload.
- 5xx from public endpoints: remove `Authorization` or call `.clearAuth()`.

## License

Apache-2.0

## Slack Integration

This repository posts CI results to Slack using a GitHub Actions step that runs the `playwright-slack-report` CLI. The integration is designed to run after tests complete and always post, even on failures.

### How It Works

- The workflow at `.github/workflows/ci.yml` runs on `push` to `main`, manual `workflow_dispatch`, or as a reusable `workflow_call`.
- After tests run and artifacts are uploaded, the job executes:
  - `npx playwright-slack-report --config="${GITHUB_WORKSPACE}/cli_config.json" --json-results="${GITHUB_WORKSPACE}/test-results/results.json"`
- The CLI uses a Slack Bot token stored as a GitHub Secret to post into the configured channel(s).

### Required Secrets

- `SLACK_BOT_USER_OAUTH_TOKEN`: a Bot User OAuth Token from your Slack App with `chat:write` scope.
  - Create a Slack App → OAuth & Permissions → install to workspace → copy the Bot token.
  - Add it in GitHub: Repository Settings → Secrets and variables → Actions → New repository secret.
- Optional: `SLACK_WEBHOOK_URL`
  - If you prefer webhook-based posting, you can set a Slack Incoming Webhook URL. The current workflow uses the Bot token via the CLI step; webhook is not required for that path.

### CLI Configuration

- Config file: `cli_config.json`
  - `sendResults`: `always` ensures a post is made regardless of pass/fail.
  - `sendUsingBot.channels`: list of channels to receive the report (e.g., `engineering`).
  - `showInThread`: when `true`, replies and links are grouped as a thread.
  - `maxNumberOfFailures`: limit the number of failed tests shown inline.
  - `disableUnfurl`: avoid Slack unfurling large links in the message.

### Customizing the Slack Message

- You can tailor the Slack message using Slack Block Kit. See `helpers/my_custom_layout.ts` for an example block layout function (`generateCustomLayout`) that renders a header and a summary.
- To implement a fully custom layout with the CLI, consult the `playwright-slack-report` documentation for passing a layout or template. Alternatively, integrate Slack reporting inside tests and call your layout helper directly.

### Triggering CI with Parameters

- The workflow accepts inputs for environment and filters:
  - `test_env` (default `dev`), `grep` (optional filter), `headed` (`true`/`false`).
- Manually trigger via GitHub UI (Actions → API ScopeX CI → Run workflow) or using `gh`:
  - `gh workflow run ci.yml -f test_env=staging -f grep="Smoke" -f headed=true`

### Troubleshooting

- No Slack message appears:
  - Verify `SLACK_BOT_USER_OAUTH_TOKEN` is set and valid in repo Secrets.
  - Confirm `cli_config.json` includes at least one valid channel and the bot is a member.
- "not_in_channel" errors:
  - Invite the bot to the target channel or use a public channel name.
- CLI fails with non-zero exit:
  - Ensure `test-results/results.json` exists; the workflow uploads `test-results` as an artifact and uses this path for the CLI.
- Duplicate posts:
  - The workflow disables in-test Slack posting via `SLACK_SEND_RESULTS=off`. If you enable in-test reporting, remove or adjust the CLI step to avoid double posts.
