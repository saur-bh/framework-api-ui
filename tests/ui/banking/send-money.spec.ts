import { test } from "../../../utils/fixtures";
import fs from "fs";
import { SendMoneyPage } from "../../page-objects/banking/SendMoneyPage";
import {
  SUPPORTED_FILES,
  INVALID_FILES,
  EXPECTED_FORM_VALUES,
  TEST_IBANS,
  ERROR_MESSAGES,
  TEST_AMOUNTS,
  getFilePath,
} from "../../test-data/banking/send-money.data";

function ensureFixtureExists(file: string) {
  if (!fs.existsSync(file)) {
    throw new Error(
      `Missing test fixture: ${file}. Please run python-script/test-invoice.py`,
    );
  }
}

test.describe("Send Money Flow - Money Transafer - SEPA start screen ", () => {
  test.setTimeout(60000);

  test("Send Money - Upload file fomat PDF", async ({ page }) => {
    const sendMoneyPage = new SendMoneyPage(page);
    const pdfFile = getFilePath(SUPPORTED_FILES.PDF);

    ensureFixtureExists(pdfFile);

    await sendMoneyPage.goto();
    await sendMoneyPage.openSendMoneyDialog();
    await sendMoneyPage.uploadFileAndWait(pdfFile);
    await sendMoneyPage.verifyFormValues(EXPECTED_FORM_VALUES);
  });

  test("Send Money - Upload file size above limit 50MB", async ({ page }) => {
    const sendMoneyPage = new SendMoneyPage(page);
    const oversizedFile = getFilePath(INVALID_FILES.OVERSIZED);

    ensureFixtureExists(oversizedFile);

    await sendMoneyPage.goto();
    await sendMoneyPage.openSendMoneyDialog();
    await sendMoneyPage.uploadFile(oversizedFile);
    await sendMoneyPage.verifyErrorMessage(ERROR_MESSAGES.FILE_TOO_LARGE);
  });

  test("Send Money - Upload file format not supported", async ({ page }) => {
    const sendMoneyPage = new SendMoneyPage(page);
    const unsupportedFile = getFilePath(INVALID_FILES.UNSUPPORTED);

    ensureFixtureExists(unsupportedFile);

    await sendMoneyPage.goto();
    await sendMoneyPage.openSendMoneyDialog();
    await sendMoneyPage.uploadFile(unsupportedFile);
    await sendMoneyPage.verifyErrorMessage(ERROR_MESSAGES.INVALID_FILE_TYPE);
  });

  // test other supported file formats = images
  Object.entries(SUPPORTED_FILES)
    .filter(([key]) => key !== "PDF")
    .forEach(([key, fileName]) => {
      test(`Send Money - Upload file fomat ${key}`, async ({ page }) => {
        const sendMoneyPage = new SendMoneyPage(page);
        const fileToUpload = getFilePath(fileName);

        ensureFixtureExists(fileToUpload);

        await sendMoneyPage.goto();
        await sendMoneyPage.openSendMoneyDialog();
        await sendMoneyPage.uploadFileAndWait(fileToUpload);
        await sendMoneyPage.verifyFormValues(EXPECTED_FORM_VALUES);
      });
    });

  test("Send Money - SEPA start screen - Transfer amount", async ({ page }) => {
    const sendMoneyPage = new SendMoneyPage(page);

    await sendMoneyPage.goto();
    await sendMoneyPage.openSendMoneyDialog();

    // Verify initial error for no IBAN format
    await sendMoneyPage.verifyErrorMessage(ERROR_MESSAGES.NO_IBAN_FORMAT);

    // Test invalid checksum
    await sendMoneyPage.fillIbanAndWaitForValidation(
      TEST_IBANS.INVALID_CHECKSUM,
    );
    await sendMoneyPage.verifyErrorMessage(
      ERROR_MESSAGES.IBAN_CHECKSUM_INCORRECT,
    );

    // Test missing country code
    await sendMoneyPage.fillIbanAndWaitForValidation(
      TEST_IBANS.MISSING_COUNTRY_CODE,
    );
    await sendMoneyPage.verifyErrorMessage(ERROR_MESSAGES.COUNTRY_CODE_MISSING);

    // Test transfer limit exceeded
    await sendMoneyPage.fillIbanAndWaitForValidation(TEST_IBANS.VALID);
    await sendMoneyPage.fillAmountAndWaitForValidation(
      TEST_AMOUNTS.EXCEEDS_LIMIT,
    );
    await sendMoneyPage.verifyErrorMessage(
      ERROR_MESSAGES.TRANSFER_LIMIT_EXCEEDED,
    );
  });
});