import { expect, type Page } from "@playwright/test";
import apiConfig from "../framework.config";

type UiLoginConfig = {
  titleBefore?: string;
  titleAfter?: string;
  emailLabel?: string;
  passwordLabel?: string;
  submitButtonName?: string;
};

export async function performLogin(page: Page): Promise<void> {
  const cfg = apiConfig.config;
  const uiLogin: UiLoginConfig | undefined = (cfg as any).uiLogin;
  // Ensure UI language is set via localStorage before any page scripts run
  const lang = cfg.uiLang || "en-GB";
  await page.addInitScript((preferredLang: string) => {
    try {
      window.localStorage.setItem("i18nextLng", preferredLang);
    } catch {}
  }, lang);

  await page.goto(cfg.uiUrl);
  if (uiLogin?.titleBefore) {
    await expect(page).toHaveTitle(uiLogin.titleBefore);
  }

  const emailLabel = uiLogin?.emailLabel ?? "Email address";
  const passwordLabel = uiLogin?.passwordLabel ?? "Password";
  const submitName = uiLogin?.submitButtonName ?? "Sign in";

  await page.getByLabel(emailLabel).fill(cfg.userEmail);
  await page.getByLabel(passwordLabel).fill(cfg.userPassword);
  await page.getByRole("button", { name: new RegExp(submitName, "i") }).click();

  if (uiLogin?.titleAfter) {
    await expect(page).toHaveTitle(uiLogin.titleAfter);
  }
}
