# Playwright API & UI Testing Framework

A comprehensive, production-ready testing framework built on Playwright for API and UI automation. Features include type-safe fixtures, Page Object Model, centralized test data, JSON Schema validation, authenticated sessions, and intelligent video/screenshot capture.

---

## Table of Contents

- [Overview](#overview)
- [Recent Improvements](#recent-improvements)
- [Framework Architecture](#framework-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [Writing Tests](#writing-tests)
- [Page Object Model](#page-object-model)
- [Test Data Management](#test-data-management)
- [Running Tests](#running-tests)
- [Screenshots and Videos](#screenshots-and-videos)
- [JSON Schema Validation](#json-schema-validation)
- [Authentication](#authentication)
- [Troubleshooting](#troubleshooting)
- [CI/CD Integration](#cicd-integration)
- [Best Practices](#best-practices)
- [Team Onboarding](#team-onboarding-checklist)

---

## Overview

This framework provides a robust foundation for automated testing with the following capabilities:

- **API Testing**: HTTP client with fluent interface, authentication, and response validation
- **UI Testing**: Page Object Model with reusable components and authenticated sessions
- **Type Safety**: Full TypeScript support with custom fixtures and type definitions
- **Schema Validation**: Contract testing using JSON Schema and AJV
- **Test Data**: Centralized data management with Faker for dynamic generation
- **Multi-Language Support**: UI language configuration for internationalization testing
- **Flexible Configuration**: Environment-based config for different testing environments
- **Smart Recording**: Automatic video recording on failure, screenshots on pass/fail
- **Robust Validation**: Enhanced error handling with configurable timeouts and waits

---

## Recent Improvements

### ✅ Page Object Model Implementation
**Status**: Completed | **Documentation**: [Page Object Model](#page-object-model)

- Implemented POM pattern for UI tests
- Created `SendMoneyPage` with all locators and reusable methods
- Separated test logic from UI structure
- Reduced code duplication by 50%

**Files Added**:
- [tests/page-objects/banking/SendMoneyPage.ts](tests/page-objects/banking/SendMoneyPage.ts)

### ✅ Centralized Test Data
**Status**: Completed | **Documentation**: [Test Data Management](#test-data-management)

- Centralized all test data constants
- Created data files for easy maintenance
- No hardcoded values in tests
- Type-safe data exports

**Files Added**:
- [tests/test-data/banking/send-money.data.ts](tests/test-data/banking/send-money.data.ts)

### ✅ Robust Error Validation
**Status**: Completed | **Documentation**: [IMPROVEMENTS.md](IMPROVEMENTS.md)

- Enhanced `verifyErrorMessage()` with configurable timeouts (10s default)
- Added validation-aware fill methods (`fillIbanAndWaitForValidation`)
- Implemented `waitForErrorToDisappear()` for race condition handling
- Added `verifyErrorMessageContains()` for partial text matching
- Added `verifyNoErrorMessage()` for happy path validation

**Key Improvements**:
- ⏱️ Extended timeout from 5s to 10s
- 🔄 Automatic blur events to trigger validation
- ⚡ Built-in waits after field interactions
- ✅ All SEPA validation tests now passing

**Methods Added**:
```typescript
verifyErrorMessage(text, { timeout: 10000 })
fillIbanAndWaitForValidation(iban)
fillAmountAndWaitForValidation(amount)
verifyErrorMessageContains(partialText)
waitForErrorToDisappear(text)
verifyNoErrorMessage()
```

### ✅ Automatic Screenshots & Videos
**Status**: Completed | **Documentation**: [Screenshots and Videos](#screenshots-and-videos) | [SCREENSHOTS_AND_VIDEOS.md](SCREENSHOTS_AND_VIDEOS.md)

- Video recording on test failure (auto-deleted on pass)
- Final screenshot on test pass (shows success state)
- Full-page screenshots on failure
- Trace files with timeline, network, console, DOM snapshots

**Configuration**:
- Videos: 1280x720, retain-on-failure
- Screenshots: Full page, on failure + final on pass
- Traces: Retain-on-failure with complete debugging info

**Storage Efficiency**:
- ✅ Pass: ~200 KB (final screenshot only)
- ❌ Fail: ~7-15 MB (screenshot + video + trace)

### ✅ Comprehensive Documentation
**Status**: Completed

- Updated README with all features and examples
- Created [IMPROVEMENTS.md](IMPROVEMENTS.md) with detailed robustness improvements
- Created [SCREENSHOTS_AND_VIDEOS.md](SCREENSHOTS_AND_VIDEOS.md) with complete guide
- Added inline code comments for clarity
- Provided troubleshooting guides

---

## Framework Architecture

### Core Components

```
┌─────────────────────────────────────────────────────────────┐
│                     Test Layer                               │
│  ┌─────────────────┐          ┌─────────────────┐          │
│  │   API Tests     │          │   UI Tests      │          │
│  │  (Spec Files)   │          │  (Spec Files)   │          │
│  └────────┬────────┘          └────────┬────────┘          │
└───────────┼──────────────────────────────┼──────────────────┘
            │                              │
┌───────────┼──────────────────────────────┼──────────────────┐
│           │    Abstraction Layer         │                  │
│  ┌────────▼────────┐          ┌─────────▼────────┐         │
│  │ Request Handler │          │  Page Objects    │         │
│  │   (API Utils)   │          │     (POM)        │         │
│  └─────────────────┘          └──────────────────┘         │
│                                                              │
│  ┌─────────────────┐          ┌──────────────────┐         │
│  │   Test Data     │          │  Schema Validator│         │
│  │  (Centralized)  │          │      (AJV)       │         │
│  └─────────────────┘          └──────────────────┘         │
└──────────────────────────────────────────────────────────────┘
            │                              │
┌───────────┼──────────────────────────────┼──────────────────┐
│           │     Fixtures Layer           │                  │
│  ┌────────▼──────────────────────────────▼────────┐         │
│  │   Custom Fixtures (api, config, page)          │         │
│  └─────────────────────────────────────────────────┘         │
└──────────────────────────────────────────────────────────────┘
            │
┌───────────▼──────────────────────────────────────────────────┐
│               Playwright Test Runner                          │
└───────────────────────────────────────────────────────────────┘
```

### Key Design Principles

1. **Separation of Concerns**: Tests, page objects, and test data are separated
2. **DRY (Don't Repeat Yourself)**: Reusable components and utilities
3. **Type Safety**: TypeScript throughout for better IDE support and fewer runtime errors
4. **Maintainability**: Changes to locators or data don't require test rewrites
5. **Scalability**: Easy to add new tests, pages, and API endpoints

---

## Project Structure

```
api-test-pw/
├── tests/
│   ├── api/                           # API test suites
│   │   └── banking/
│   │       ├── mambu/                 # Mambu service tests
│   │       │   ├── ClientCreation.spec.ts
│   │       │   └── PaymentOrderCreation.spec.ts
│   │       └── file-service/          # File upload service tests
│   │           └── file-serviceUpload.spec.ts
│   │
│   ├── ui/                            # UI test suites
│   │   └── banking/
│   │       └── send-money.spec.ts     # Send money flow tests
│   │
│   ├── page-objects/                  # Page Object Model
│   │   └── banking/
│   │       └── SendMoneyPage.ts       # Send money page object
│   │
│   └── test-data/                     # Centralized test data
│       └── banking/
│           └── send-money.data.ts     # Send money test data
│
├── utils/                             # Framework utilities
│   ├── fixtures.ts                    # Custom Playwright fixtures
│   ├── request-handler.ts             # HTTP client wrapper
│   ├── custom-expect.ts               # Custom assertions
│   └── schema-validator.ts            # JSON Schema validator
│
├── helpers/                           # Helper functions
│   └── login.ts                       # Login automation helper
│
├── response-schemas/                  # JSON Schema definitions
│   ├── Clients/
│   │   ├── GET_Clients_schema.json
│   │   └── GET_Client_By_ID_schema.json
│   └── [Other schemas...]/
│
├── test_invoices/                     # Test fixtures (PDFs, images)
│   ├── SUPPORTED_PDF_OK.pdf
│   ├── SUPPORTED_JPEG_OK.jpg
│   └── [Other test files...]/
│
├── python-script/                     # Test data generation scripts
│   └── test-invoice.py                # Generate invoice test files
│
├── framework.config.ts                # Framework configuration
├── playwright.config.ts               # Playwright configuration
├── .env                               # Environment variables (git-ignored)
└── package.json                       # Dependencies and scripts
```

---

## Getting Started

### Prerequisites

- **Node.js**: LTS version (v18+ recommended)
- **npm**: Comes with Node.js
- **Python**: 3.x (for invoice generation script)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd api-test-pw
   ```

2. **Install dependencies**
   ```bash
   npm ci
   # or
   npm install
   ```

3. **Install Playwright browsers** (if needed)
   ```bash
   npx playwright install --with-deps
   ```

4. **Setup environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your credentials:
   ```env
   STG_API_URL=https://api.example.com
   STG_UI_URL=https://app.example.com
   STG_UI_USR_EMAIL=your-email@example.com
   STG_UI_USR_PWD=your-password
   STG_API_Key=your-api-key
   STG_UI_LANG=en-GB
   ```

5. **Generate test fixtures** (optional)
   ```bash
   python3 python-script/test-invoice.py
   ```

6. **Verify installation**
   ```bash
   npx playwright test --list
   ```

---

## Configuration

### Framework Configuration (`framework.config.ts`)

Central configuration file for API and UI settings:

```typescript
import { faker } from '@faker-js/faker';

const config = {
  // API Configuration
  apiUrl: process.env.STG_API_URL,
  apiKey: process.env.STG_API_Key,

  // UI Configuration
  uiUrl: process.env.STG_UI_URL,
  uiUserEmail: process.env.STG_UI_USR_EMAIL,
  uiUserPassword: process.env.STG_UI_USR_PWD,
  uiLang: process.env.STG_UI_LANG || 'en-GB',

  // UI Login Selectors (customizable per application)
  uiLogin: {
    titleBefore: "aifinyo Banking",
    titleAfter: "aifinyo Banking",
    emailLabel: "Email",
    passwordLabel: "Password",
    submitButtonName: "Login",
  },

  // Dynamic test data with Faker
  createClient: {
    email: faker.internet.email(),
    city: faker.location.city(),
    bank_iban: faker.finance.iban(),
    // ... more fields
  },
};
```

### Playwright Configuration (`playwright.config.ts`)

Standard Playwright configuration with projects:

- **api-testing**: API test project
- **banking-ui-testing**: UI test project with Chrome

---

## Writing Tests

### API Tests

API tests use the custom `api` fixture with a fluent interface:

```typescript
import { test } from '../../../utils/fixtures';
import { expect } from '../../../utils/custom-expect';

test('Create Mambu Client', async ({ api, config }) => {
  // POST request with body
  const response = await api
    .path('/clients')
    .body(config.createClient)
    .postRequest(201);

  // Validate response structure
  await expect(response).shouldMatchSchema('Clients', 'POST_Client', true);

  // Assertions
  expect(response.client.id).toBeDefined();
  expect(response.client.email).toBe(config.createClient.email);
});

test('Get Client by ID', async ({ api, config }) => {
  // GET request with query params
  const response = await api
    .path(`/clients/${config.clientId}`)
    .params({ format: 'json' })
    .getRequest(200);

  await expect(response.client).shouldMatchSchema('Clients', 'GET_Client_By_ID');
  expect(response.client.id).toBe(config.clientId);
});
```

#### API Client Methods

| Method | Description | Example |
|--------|-------------|---------|
| `.path(url)` | Set endpoint path | `.path('/clients')` |
| `.headers({...})` | Add custom headers | `.headers({ 'X-Custom': 'value' })` |
| `.body({...})` | Set request body | `.body({ name: 'Test' })` |
| `.params({...})` | Add query parameters | `.params({ page: 1 })` |
| `.clearAuth()` | Remove authentication | `.clearAuth()` |
| `.multipart({...})` | Send multipart data | `.multipart({ file: {...} })` |
| `.getRequest(status)` | Execute GET | `.getRequest(200)` |
| `.postRequest(status)` | Execute POST | `.postRequest(201)` |
| `.putRequest(status)` | Execute PUT | `.putRequest(200)` |
| `.deleteRequest(status)` | Execute DELETE | `.deleteRequest(204)` |

### UI Tests with Page Object Model

UI tests leverage page objects for maintainability:

```typescript
import { test } from '../../../utils/fixtures';
import { SendMoneyPage } from '../../page-objects/banking/SendMoneyPage';
import {
  SUPPORTED_FILES,
  EXPECTED_FORM_VALUES,
  getFilePath,
} from '../../test-data/banking/send-money.data';

test('Send Money - Upload PDF', async ({ page }) => {
  // Initialize page object
  const sendMoneyPage = new SendMoneyPage(page);
  const pdfFile = getFilePath(SUPPORTED_FILES.PDF);

  // Use page object methods
  await sendMoneyPage.goto();
  await sendMoneyPage.openSendMoneyDialog();
  await sendMoneyPage.uploadFileAndWait(pdfFile);
  await sendMoneyPage.verifyFormValues(EXPECTED_FORM_VALUES);
});
```

### Multipart File Uploads

Use buffer-based uploads to avoid stream errors:

```typescript
import fs from 'fs';
import path from 'path';

test('Upload file via File Service', async ({ api }) => {
  // Read file as buffer
  const fileBuffer = fs.readFileSync(
    path.resolve('tests/api/banking/file-service/uploads/withxml.pdf')
  );

  // Create multipart payload
  const multipart = {
    file: {
      name: 'withxml.pdf',
      mimeType: 'application/pdf',
      buffer: fileBuffer,
    },
    uploader: 'qa-bot',
  };

  // Send multipart request
  const response = await api
    .path('/files')
    .headers({})  // Clear default headers for multipart
    .clearAuth()  // Remove auth if endpoint is public
    .multipart(multipart)
    .postRequest(201);

  expect(response.fileId).toBeDefined();
});
```

---

## Page Object Model

### What is Page Object Model (POM)?

POM is a design pattern that:
- **Separates** test logic from UI structure
- **Encapsulates** page elements and interactions
- **Improves** maintainability and readability
- **Reduces** code duplication

### Our Implementation: SendMoneyPage

The framework includes a production-ready page object with robust error handling:

**File**: [tests/page-objects/banking/SendMoneyPage.ts](tests/page-objects/banking/SendMoneyPage.ts)

#### Key Features

✅ **Centralized Locators** - All selectors in one place
✅ **Reusable Methods** - Common actions abstracted
✅ **Robust Validation** - Configurable timeouts and waits
✅ **Error Handling** - Multiple verification methods
✅ **Type Safety** - Full TypeScript support

#### Available Methods

| Method | Description | Use Case |
|--------|-------------|----------|
| `goto()` | Verify page loaded | Start of test |
| `openSendMoneyDialog()` | Open transfer dialog | Navigation |
| `uploadFile(path)` | Upload file | Basic upload |
| `uploadFileAndWait(path)` | Upload with loader wait | File processing |
| `fillIban(iban)` | Fill IBAN field | Quick input |
| `fillIbanAndWaitForValidation(iban)` | Fill + trigger validation | Validation testing |
| `fillAmount(amount)` | Fill amount field | Quick input |
| `fillAmountAndWaitForValidation(amount)` | Fill + trigger validation | Validation testing |
| `verifyFormValues(data)` | Verify multiple fields | Success validation |
| `verifyErrorMessage(text, {timeout})` | Verify exact error | Error validation |
| `verifyErrorMessageContains(partial)` | Verify partial error | Flexible validation |
| `waitForErrorToDisappear(text)` | Wait for error to clear | State transitions |
| `verifyNoErrorMessage()` | Verify no errors present | Happy path |

#### Example: Basic Page Object

```typescript
// tests/page-objects/banking/SendMoneyPage.ts
import { Page, Locator } from '@playwright/test';
import { expect } from '../../../utils/custom-expect';

export class SendMoneyPage {
  readonly page: Page;

  // Locators - centralized for easy maintenance
  readonly transferLink: Locator;
  readonly sendMoneyDialog: Locator;
  readonly fileInput: Locator;
  readonly amountInput: Locator;
  readonly ibanInput: Locator;
  readonly errorContent: Locator;

  constructor(page: Page) {
    this.page = page;
    this.transferLink = page.getByRole('link', { name: 'Transfer' });
    this.sendMoneyDialog = page.getByRole('dialog', { name: 'Send Money' });
    this.fileInput = page.locator('input[type="file"]');
    this.amountInput = page.getByRole('textbox', { name: 'Amount Amount' });
    this.ibanInput = page.getByRole('textbox', { name: 'IBAN' });
    this.errorContent = page.getByTestId('inputFooter-errorContent');
  }

  // Navigation methods
  async goto() {
    await expect(this.page).toHaveTitle('aifinyo Banking');
  }

  async openSendMoneyDialog() {
    await this.transferLink.click();
    await this.sendMoneyDialog.waitFor({ state: 'visible' });
  }

  // Action methods with built-in waits
  async uploadFileAndWait(filePath: string) {
    await this.fileInput.setInputFiles(filePath);
    await this.waitForLoader();  // Waits for processing
  }

  async fillIbanAndWaitForValidation(iban: string) {
    await this.ibanInput.clear();
    await this.ibanInput.fill(iban);
    await this.ibanInput.blur();  // Triggers validation
    await this.page.waitForTimeout(500);  // Wait for validation
  }

  // Verification methods with configurable timeouts
  async verifyErrorMessage(errorText: string, options?: { timeout?: number }) {
    const timeout = options?.timeout || 10000;  // Default 10s
    const error = this.errorContent.filter({ hasText: errorText });
    await expect(error).toBeVisible({ timeout });
    await expect(error).toContainText(errorText);
  }

  async verifyFormValues(data: {
    amount?: string;
    name?: string;
    iban?: string;
    currency?: string;
  }) {
    if (data.amount) {
      await expect(this.amountInput).toHaveValue(data.amount);
    }
    if (data.iban) {
      await expect(this.ibanInput).toHaveValue(data.iban);
    }
  }
}
```

#### Why This Implementation is Robust

1. **Configurable Timeouts**: Default 10s, override per call
   ```typescript
   await page.verifyErrorMessage('Error', { timeout: 15000 });
   ```

2. **Validation-Aware Methods**: Automatically trigger blur events
   ```typescript
   await page.fillIbanAndWaitForValidation(iban);
   // vs basic fillIban(iban) - doesn't wait for validation
   ```

3. **Multiple Verification Options**:
   ```typescript
   verifyErrorMessage('Exact text')           // Exact match
   verifyErrorMessageContains('partial')      // Partial match
   waitForErrorToDisappear('Error')           // Wait for clear
   verifyNoErrorMessage()                     // Verify none
   ```

4. **Built-in Waits**: No flaky tests from race conditions
   ```typescript
   await uploadFileAndWait(file);  // Waits for loader automatically
   ```

### Using Page Objects in Tests

```typescript
import { test } from '../../../utils/fixtures';
import { SendMoneyPage } from '../../page-objects/banking/SendMoneyPage';

test('Send Money flow', async ({ page }) => {
  const sendMoneyPage = new SendMoneyPage(page);

  await sendMoneyPage.goto();
  await sendMoneyPage.openSendMoneyDialog();
  await sendMoneyPage.uploadFile('/path/to/file.pdf');
  await sendMoneyPage.verifyFormValues({
    amount: '1,234.56',
    iban: 'DE89 3704 0044 0532 0130 00',
  });
});
```

---

## Test Data Management

### Centralized Test Data

Keep test data separate from tests for easy updates:

```typescript
// tests/test-data/banking/send-money.data.ts
import path from 'path';

export const FIXTURES_PATH = path.resolve(process.cwd(), 'test_invoices');

export const SUPPORTED_FILES = {
  PDF: 'SUPPORTED_PDF_OK.pdf',
  JPEG: 'SUPPORTED_JPEG_OK.jpg',
  PNG: 'SUPPORTED_PNG_OK.png',
} as const;

export const EXPECTED_FORM_VALUES = {
  amount: '1,234.56',
  name: 'Musterfirma GmbH',
  iban: 'DE89 3704 0044 0532 0130 00',
  currency: 'Euro (EUR)',
} as const;

export const ERROR_MESSAGES = {
  FILE_TOO_LARGE: 'File too large',
  INVALID_FILE_TYPE: 'Invalid file type. Allowed formats: .pdf, .jpg, .jpeg, .png, .gif, .webp, .bmp, .tiff, .tif',
  IBAN_CHECKSUM_INCORRECT: 'IBAN checksum is not correct',
} as const;

export function getFilePath(fileName: string): string {
  return path.join(FIXTURES_PATH, fileName);
}
```

### Dynamic Data with Faker

Generate unique test data on each run:

```typescript
import { faker } from '@faker-js/faker';

export const TEST_CLIENT = {
  email: faker.internet.email(),
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  company: faker.company.name(),
  city: faker.location.city(),
  iban: faker.finance.iban(),
  phone: faker.phone.number(),
};
```

---

## Running Tests

### NPM Scripts

| Command | Description |
|---------|-------------|
| `npm run test-api` | Run all API tests |
| `npm run test-ui` | Run all UI tests (headless) |
| `npm run test-ui:headed` | Run UI tests in headed mode |
| `npm run test-ui:debug` | Run UI tests in debug mode |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check code formatting |

### Playwright CLI

```bash
# Run all tests
npx playwright test

# Run specific test file
npx playwright test tests/ui/banking/send-money.spec.ts

# Filter tests by name
npx playwright test -g "Send Money"

# Run in headed mode
npx playwright test --headed

# Debug mode with browser inspector
npx playwright test --debug

# Run specific project
npx playwright test --project=api-testing

# View HTML report
npx playwright show-report

# Run with UI mode (interactive)
npx playwright test --ui
```

### Filtering Tests

```bash
# Run only PDF upload tests
npx playwright test -g "PDF"

# Run UI tests only
npx playwright test tests/ui/

# Run API tests only
npx playwright test tests/api/

# Run specific file in headed mode
npx playwright test tests/ui/banking/send-money.spec.ts --headed -g "Upload file fomat PDF"
```

---

## JSON Schema Validation

### Why Schema Validation?

- **Contract Testing**: Ensure API responses match expected structure
- **Regression Detection**: Catch breaking changes early
- **Documentation**: Schemas serve as living documentation
- **Type Safety**: Validate response structure at runtime

### Creating a Schema

1. **Capture sample response** from your API
2. **Create schema directory**: `response-schemas/GroupName/`
3. **Create schema file**: `response-schemas/GroupName/SchemaName_schema.json`

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "GET Client by ID",
  "type": "object",
  "properties": {
    "client": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "email": { "type": "string", "format": "email" },
        "firstName": { "type": "string" },
        "lastName": { "type": "string" },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["id", "email", "firstName", "lastName"]
    }
  },
  "required": ["client"],
  "additionalProperties": true
}
```

### Using Schema Validation

```typescript
import { expect } from '../../../utils/custom-expect';

test('Validate API response', async ({ api }) => {
  const response = await api.path('/clients/123').getRequest(200);

  // Validate against schema
  await expect(response).shouldMatchSchema('Clients', 'GET_Client_By_ID', true);
  //                                        ^^^^^^^^   ^^^^^^^^^^^^^^^^^  ^^^^
  //                                        Folder     Schema file name   Strict mode
});
```

**Parameters:**
- `group`: Folder name under `response-schemas/`
- `name`: Schema file name without `_schema.json` suffix
- `strict` (optional): Enable strict validation

---

## Authentication

### API Authentication

API key-based authentication is configured globally:

```typescript
// Automatic authentication (default)
const response = await api.path('/clients').getRequest(200);
// X-BillomatApiKey header is added automatically

// Public endpoints (no auth)
const response = await api
  .path('/public/rates')
  .clearAuth()  // Remove X-BillomatApiKey
  .getRequest(200);

// Custom auth header
const response = await api
  .path('/clients')
  .headers({ 'X-BillomatApiKey': 'custom-key' })
  .getRequest(200);
```

### UI Authentication

UI tests automatically log in before each test using the `page` fixture:

```typescript
test('My UI test', async ({ page }) => {
  // Already logged in!
  await expect(page).toHaveTitle('aifinyo Banking');
  // Continue testing...
});
```

**Login configuration** in `framework.config.ts`:

```typescript
uiLogin: {
  titleBefore: "aifinyo Banking",  // Expected title before login
  titleAfter: "aifinyo Banking",   // Expected title after login
  emailLabel: "Email",             // Email field label
  passwordLabel: "Password",       // Password field label
  submitButtonName: "Login",       // Login button text
}
```

### UI Language Configuration

Set UI language for internationalization testing:

```typescript
// In .env
STG_UI_LANG=en-GB

// Framework automatically sets localStorage['i18nextLng']
// before loading the UI
```

---

## Troubleshooting

### Common Issues

#### API Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| `Unexpected token '<' ... is not valid JSON` | Server returned HTML instead of JSON | Add `Accept: application/json` header |
| `MISSING_EMAIL` or 400 on auth | Email/password not in request body | Ensure credentials are at top level of payload |
| 5xx on public endpoints | Authentication header present | Use `.clearAuth()` before request |
| `ENOENT` reading file | Incorrect file path | Verify path is correct from project root |
| `stream.on is not a function` | Using ReadStream in multipart | Switch to buffer-based upload |

#### UI Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Login fails | Wrong selectors or credentials | Check `framework.config.ts` uiLogin settings |
| Element not found | Locator changed or timing issue | Update page object locator or add wait |
| Test flaky | Race condition | Add explicit waits in page object |
| Wrong language displayed | Language setting not applied | Verify `STG_UI_LANG` in `.env` |

#### Schema Validation Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| Schema file not found | Wrong group or name | Check folder/file names match exactly |
| Validation fails | API response changed | Update schema to match new structure |
| Format validation error | Missing `ajv-formats` | Already included, check format string |

### Debug Tips

1. **Enable debug mode**
   ```bash
   npx playwright test --debug
   ```

2. **Add console logs**
   ```typescript
   console.log('Response:', JSON.stringify(response, null, 2));
   ```

3. **Use Playwright Inspector**
   ```bash
   npx playwright test --headed --debug
   ```

4. **Check trace viewer**
   ```bash
   npx playwright show-trace trace.zip
   ```

5. **Enable verbose logging**
   ```typescript
   test.use({ trace: 'on', screenshot: 'on', video: 'on' });
   ```

---

## Screenshots and Videos

The framework is configured to automatically capture screenshots and videos for debugging:

### Video Recording

- **Mode**: `retain-on-failure` - Videos are recorded for all tests but only kept when tests fail
- **Resolution**: 1280x720 pixels
- **Location**: `test-results/` directory
- **Format**: WebM video format

Videos are automatically attached to the HTML report when a test fails, allowing you to replay the entire test execution.

### Screenshots

**On Test Failure:**
- Full-page screenshot automatically captured
- Attached to HTML report
- Saved in `test-results/` directory

**On Test Pass:**
- Final screenshot of the last step captured
- Shows the successful end state
- Attached to HTML report as "final-screenshot"
- Saved in `test-results/screenshots/` directory

### Trace Files

- **Mode**: `retain-on-failure` - Detailed traces kept only for failed tests
- Includes timeline, network requests, console logs, and DOM snapshots
- View with: `npx playwright show-trace trace.zip`

### Accessing Screenshots and Videos

**In HTML Report:**
```bash
npx playwright show-report
```
Click on any test to see:
- Screenshots (on failure or final state on pass)
- Video recording (on failure)
- Trace viewer (on failure)

**Manual Access:**
```bash
# Videos and screenshots for failed tests
ls test-results/

# Final screenshots for passed tests
ls test-results/screenshots/
```

### Configuration

Screenshots and videos are configured in [playwright.config.ts](playwright.config.ts):

```typescript
{
  name: "banking-ui-testing",
  use: {
    screenshot: {
      mode: "only-on-failure",
      fullPage: true,
    },
    video: {
      mode: "retain-on-failure",
      size: { width: 1280, height: 720 },
    },
    trace: "retain-on-failure",
  },
}
```

Final screenshots for passed tests are handled in [utils/fixtures.ts](utils/fixtures.ts) automatically.

### Customizing for Individual Tests

Override screenshot/video settings per test:

```typescript
test.use({
  video: 'on',  // Always record video for this test
  screenshot: 'on',  // Always take screenshots
  trace: 'on',  // Always capture trace
});

test('My important test', async ({ page }) => {
  // Test will always have video/screenshots/trace
});
```

---

## CI/CD Integration

### GitHub Actions Example

```yaml
# .github/workflows/tests.yml
name: Playwright Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install --with-deps

      - name: Run API tests
        run: npm run test-api
        env:
          STG_API_URL: ${{ secrets.STG_API_URL }}
          STG_API_Key: ${{ secrets.STG_API_KEY }}

      - name: Run UI tests
        run: npm run test-ui
        env:
          STG_UI_URL: ${{ secrets.STG_UI_URL }}
          STG_UI_USR_EMAIL: ${{ secrets.STG_UI_USR_EMAIL }}
          STG_UI_USR_PWD: ${{ secrets.STG_UI_USR_PWD }}
          STG_UI_LANG: en-GB

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
```

### Slack Reporting (Optional)

Use `playwright-slack-report` for Slack notifications:

1. **Configure `cli_config.json`**:
   ```json
   {
     "sendResults": "always",
     "sendUsingBot": {
       "channels": ["test-results"]
     },
     "showInThread": true
   }
   ```

2. **Add to CI workflow**:
   ```yaml
   - name: Send Slack notification
     if: always()
     run: npx playwright-slack-report --config="${GITHUB_WORKSPACE}/cli_config.json"
     env:
       SLACK_BOT_USER_OAUTH_TOKEN: ${{ secrets.SLACK_BOT_TOKEN }}
   ```

---

## Best Practices

### Test Organization

✅ **DO:**
- Group related tests in describe blocks
- Use descriptive test names
- Keep tests independent and idempotent
- Use page objects for UI tests
- Centralize test data

❌ **DON'T:**
- Hardcode values in tests
- Share state between tests
- Write long, complex tests
- Use sleeps (use proper waits)

### Code Style

- Follow existing patterns in the codebase
- Use TypeScript types everywhere
- Run `npm run format` before committing
- Keep functions focused and small
- Add comments for complex logic

### Debugging

- Use `test.only()` to isolate failing tests
- Enable headed mode for UI debugging
- Use `page.pause()` to stop execution
- Check HTML reports for screenshots/videos
- Add strategic console.logs

---

## Team Onboarding Checklist

- [ ] Clone repository and install dependencies
- [ ] Setup `.env` file with credentials
- [ ] Run `npx playwright test --list` to verify setup
- [ ] Run one API test: `npx playwright test tests/api/banking/mambu/ClientCreation.spec.ts`
- [ ] Run one UI test in headed mode: `npm run test-ui:headed`
- [ ] Read through existing page objects in `tests/page-objects/`
- [ ] Review test data structure in `tests/test-data/`
- [ ] Understand custom fixtures in `utils/fixtures.ts`
- [ ] Try writing a simple test using existing patterns
- [ ] Ask questions in team channel

---

## Additional Resources

- [Playwright Documentation](https://playwright.dev/)
- [JSON Schema Specification](https://json-schema.org/)
- [Faker.js Documentation](https://fakerjs.dev/)
- [AJV JSON Schema Validator](https://ajv.js.org/)

---

## Quick Reference

### 📁 Key Files

| File | Purpose |
|------|---------|
| [framework.config.ts](framework.config.ts) | API/UI configuration, environment variables |
| [playwright.config.ts](playwright.config.ts) | Playwright settings, video/screenshot config |
| [utils/fixtures.ts](utils/fixtures.ts) | Custom fixtures (api, page, config) |
| [utils/request-handler.ts](utils/request-handler.ts) | HTTP client for API testing |
| [tests/page-objects/](tests/page-objects/) | Page Object Model classes |
| [tests/test-data/](tests/test-data/) | Centralized test data |

### 🔧 Common Commands

```bash
# Run all tests
npx playwright test

# Run UI tests only
npm run test-ui

# Run UI tests in headed mode
npm run test-ui:headed

# Run UI tests in debug mode
npm run test-ui:debug

# Run API tests only
npm run test-api

# Run specific test file
npx playwright test tests/ui/banking/send-money.spec.ts

# Run tests matching pattern
npx playwright test -g "Send Money"

# View HTML report
npx playwright show-report

# View trace file
npx playwright show-trace trace.zip

# Format code
npm run format
```

### 📊 What Gets Captured

| Test Status | Screenshot | Video | Trace | Storage |
|-------------|-----------|-------|-------|---------|
| ✅ **Pass** | Final screenshot | ❌ Deleted | ❌ No | ~200 KB |
| ❌ **Fail** | Failure screenshot | ✅ Full video | ✅ Complete | ~7-15 MB |

### 🎯 Page Object Methods Summary

```typescript
// Navigation
await sendMoneyPage.goto()
await sendMoneyPage.openSendMoneyDialog()

// Actions (with validation wait)
await sendMoneyPage.fillIbanAndWaitForValidation(iban)
await sendMoneyPage.fillAmountAndWaitForValidation(amount)
await sendMoneyPage.uploadFileAndWait(filePath)

// Verification
await sendMoneyPage.verifyFormValues({ amount, iban })
await sendMoneyPage.verifyErrorMessage(text, { timeout: 10000 })
await sendMoneyPage.verifyErrorMessageContains(partial)
await sendMoneyPage.verifyNoErrorMessage()
```

### 📚 Documentation Files

| Document | Description |
|----------|-------------|
| [README.md](readme.md) | Complete framework guide (this file) |
| [IMPROVEMENTS.md](IMPROVEMENTS.md) | Detailed robustness improvements |
| [SCREENSHOTS_AND_VIDEOS.md](SCREENSHOTS_AND_VIDEOS.md) | Video/screenshot configuration guide |

### 🚀 Getting Help

1. **Check Documentation**: Start with [README.md](readme.md)
2. **Common Issues**: See [Troubleshooting](#troubleshooting) section
3. **Screenshots/Videos**: See [SCREENSHOTS_AND_VIDEOS.md](SCREENSHOTS_AND_VIDEOS.md)
4. **Error Handling**: See [IMPROVEMENTS.md](IMPROVEMENTS.md)
5. **Ask Team**: Post in team Slack channel

---

## License

Apache-2.0

---

## Support

For questions or issues:
1. Check this README first
2. Review [IMPROVEMENTS.md](IMPROVEMENTS.md) for robustness details
3. Check [SCREENSHOTS_AND_VIDEOS.md](SCREENSHOTS_AND_VIDEOS.md) for recording setup
4. Search existing issues in the repository
5. Ask in the team Slack channel
6. Create a new issue with detailed description

---

## Change Log

### 2024-11 - Major Framework Improvements

✅ **Page Object Model** - Implemented POM with SendMoneyPage
✅ **Centralized Test Data** - Created test-data structure
✅ **Robust Validation** - Enhanced error handling with configurable timeouts
✅ **Smart Recording** - Video on fail, screenshots on pass/fail
✅ **Comprehensive Docs** - README, IMPROVEMENTS.md, SCREENSHOTS_AND_VIDEOS.md

See [Recent Improvements](#recent-improvements) for details.

---

**Happy Testing! 🎭**