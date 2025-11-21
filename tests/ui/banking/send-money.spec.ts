import { test } from "../../../utils/fixtures";
import { expect } from "../../../utils/custom-expect";
test.describe("Send Money Flow", async () => {
  test("Send Money", async ({ page }) => {
    // The page fixture now logs in automatically; start from the app home
    await expect(page).toHaveTitle("aifinyo Banking");
    await page.getByRole('link', { name: 'Transfer' }).click();
    await page.getByRole('dialog', { name: 'Send Money' }).waitFor({ state: 'visible' });
    await page.getByText('Select PDF or image file').click();
  });
});

