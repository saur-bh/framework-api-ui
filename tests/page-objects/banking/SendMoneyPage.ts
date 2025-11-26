import { Page, Locator } from "@playwright/test";
import { expect } from "../../../utils/custom-expect";

export class SendMoneyPage {
  readonly page: Page;

  // Locators
  readonly transferLink: Locator;
  readonly sendMoneyDialog: Locator;
  readonly fileInput: Locator;
  readonly loader: Locator;
  readonly amountInput: Locator;
  readonly nameInput: Locator;
  readonly ibanInput: Locator;
  readonly currencyInput: Locator;
  readonly errorContent: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators
    this.transferLink = page.getByRole("link", { name: "Transfer" });
    this.sendMoneyDialog = page.getByRole("dialog", { name: "Send Money" });
    this.fileInput = page.locator('input[type="file"]');
    this.loader = page.locator(".lucide.lucide-loader-circle").first();
    this.amountInput = page.getByRole("textbox", { name: "Amount Amount" });
    this.nameInput = page.getByRole("textbox", { name: "Name" });
    this.ibanInput = page.getByRole("textbox", { name: "IBAN" });
    this.currencyInput = page.getByRole("textbox", {
      name: "Currency Currency",
    });
    this.errorContent = page.getByTestId("inputFooter-errorContent");
  }

  async goto() {
    await expect(this.page).toHaveTitle("aifinyo Banking");
  }

  async openSendMoneyDialog() {
    await this.transferLink.click();
    await this.sendMoneyDialog.waitFor({ state: "visible" });
  }

  async uploadFile(filePath: string) {
    await this.fileInput.setInputFiles(filePath);
  }

  async waitForLoader() {
    try {
      await this.loader.waitFor({ state: "visible", timeout: 30000 });
      await this.loader.waitFor({ state: "hidden" });
    } catch (error) {
      // Loader may be fast; continue
    }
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
    if (data.name) {
      await expect(this.nameInput).toHaveValue(data.name);
    }
    if (data.iban) {
      await expect(this.ibanInput).toHaveValue(data.iban);
    }
    if (data.currency) {
      await expect(this.currencyInput).toHaveValue(data.currency);
    }
  }

  async verifyErrorMessage(errorText: string, options?: { timeout?: number }) {
    const timeout = options?.timeout || 10000;
    const error = this.errorContent.filter({ hasText: errorText });

    // Wait for error to appear with custom timeout
    await expect(error).toBeVisible({ timeout });
    await expect(error).toContainText(errorText);
  }

  async waitForErrorToDisappear(errorText: string, options?: { timeout?: number }) {
    const timeout = options?.timeout || 5000;
    const error = this.errorContent.filter({ hasText: errorText });

    try {
      await expect(error).toBeHidden({ timeout });
    } catch (error) {
      // Error already hidden or never appeared
    }
  }

  async fillIban(iban: string) {
    await this.ibanInput.clear();
    await this.ibanInput.fill(iban);
    // Wait for validation to trigger
    await this.page.waitForTimeout(500);
  }

  async fillAmount(amount: string) {
    await this.amountInput.fill(amount);
    // Wait for validation to trigger
    await this.page.waitForTimeout(500);
  }

  async fillIbanAndWaitForValidation(iban: string) {
    await this.ibanInput.clear();
    await this.ibanInput.fill(iban);
    // Trigger blur event to ensure validation
    await this.ibanInput.blur();
    // Wait for validation to complete
    await this.page.waitForTimeout(500);
  }

  async fillAmountAndWaitForValidation(amount: string) {
    await this.amountInput.fill(amount);
    // Trigger blur event to ensure validation
    await this.amountInput.blur();
    // Wait for validation to complete
    await this.page.waitForTimeout(500);
  }

  async verifyErrorMessageContains(
    partialText: string,
    options?: { timeout?: number }
  ) {
    const timeout = options?.timeout || 10000;
    const error = this.page
      .getByTestId("inputFooter-errorContent")
      .getByText(partialText, { exact: false });

    await expect(error).toBeVisible({ timeout });
  }

  async verifyNoErrorMessage() {
    const errors = await this.errorContent.all();
    for (const error of errors) {
      await expect(error).toBeHidden();
    }
  }

  async uploadFileAndWait(filePath: string) {
    await this.uploadFile(filePath);
    await this.waitForLoader();
  }
}