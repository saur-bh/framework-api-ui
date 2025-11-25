import { test } from "../../../utils/fixtures";
import { expect } from "../../../utils/custom-expect";
import path from "path";
import fs from "fs";
import { Buffer } from "buffer";

// Resolve generated invoices directory from project root
let filePath = path.resolve(process.cwd(), "test_invoices");

function ensureFixtureExists(file: string) {
  if (!fs.existsSync(file)) {
    throw new Error(`Missing test fixture: ${file}. Please run python-script/test-invoice.py`);
  }
}

test.describe("Send Money Flow", () => {
  test("Send Money - Upload file fomat PDF", async ({ page }) => {
    // The page fixture now logs in automatically; start from the app home

    await expect(page).toHaveTitle("aifinyo Banking");

    await page.getByRole("link", { name: "Transfer" }).click();

    await page
      .getByRole("dialog", { name: "Send Money" })
      .waitFor({ state: "visible" });
    const pdfFile = path.join(filePath, "SUPPORTED_PDF_OK.pdf");
    ensureFixtureExists(pdfFile);
    await page.locator('input[type="file"]').setInputFiles(pdfFile);

    try {
      const loader = page.locator(".lucide.lucide-loader-circle").first();
      await loader.waitFor({ state: "visible", timeout: 30000 });

      await loader.waitFor({ state: "hidden" });
    } catch (error) {
      // Loader may be fast; continue
    }
await expect(page.getByRole('textbox', { name: 'Amount Amount' })).toHaveValue('1,234.56');
await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Musterfirma GmbH');
await expect(page.getByRole('textbox', { name: 'IBAN' })).toHaveValue('DE89 3704 0044 0532 0130 00');
await expect(page.getByRole('textbox', { name: 'Currency Currency' })).toHaveValue('Euro (EUR)');

  });

   test("Send Money - Upload file size above limit 50MB", async ({ page }) => {
    // The page fixture now logs in automatically; start from the app home

    await expect(page).toHaveTitle("aifinyo Banking");

    await page.getByRole("link", { name: "Transfer" }).click();

    await page
      .getByRole("dialog", { name: "Send Money" })
      .waitFor({ state: "visible" });
    const oversizedFile = path.join(filePath, "OVERSIZED_BMP_TOO-LARGE.bmp");
    ensureFixtureExists(oversizedFile);
    await page.locator('input[type="file"]').setInputFiles(oversizedFile);
    // Using data-testid is best practice for test automation
const fileTooLargeError = page
  .getByTestId('inputFooter-errorContent')
  .filter({ hasText: 'File too large' });
await expect(fileTooLargeError).toBeVisible();
await expect(fileTooLargeError).toContainText('File too large');

  });

  test("Send Money - Upload file format not supported", async ({ page }) => {
    // The page fixture now logs in automatically; start from the app home

    await expect(page).toHaveTitle("aifinyo Banking");

    await page.getByRole("link", { name: "Transfer" }).click();

    await page
      .getByRole("dialog", { name: "Send Money" })
      .waitFor({ state: "visible" });
    const unsupportedFile = path.join(filePath, "UNSUPPORTED_DOCX_UNSUPPORTED.docx");
    ensureFixtureExists(unsupportedFile);
    await page.locator('input[type="file"]').setInputFiles(unsupportedFile);
    // Using data-testid is best practice for test automation
const fileFormatNotSupportedError = page
  .getByTestId('inputFooter-errorContent')
  .filter({ hasText: 'Invalid file type. Allowed formats: .pdf, .jpg, .jpeg, .png, .gif, .webp, .bmp, .tiff, .tif' });
await expect(fileFormatNotSupportedError).toBeVisible();
await expect(fileFormatNotSupportedError).toContainText('Invalid file type. Allowed formats: .pdf, .jpg, .jpeg, .png, .gif, .webp, .bmp, .tiff, .tif');
  });
});
