import { expect } from '@playwright/test';
import { RegisterPage } from '../pages/register.page.js';
import { Menu } from '../pages/menu.js';

// The text of the error messages the app shows right now, or '' if there is none or the page cannot be read.
// allTextContents() does not wait for an element, so this adds no delay, and it never hides the original error.
async function visibleAppError(page) {
  try {
    const texts = await page.locator('.error:visible').allTextContents();
    return texts.map((text) => text.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' | ').slice(0, 300);
  } catch {
    return '';
  }
}

/**
 * Registers a customer through the UI in its own browser session, checks the customer is logged in
 * (Log Out is available), then closes the session. If anything fails, the error starts with
 * "SETUP ERROR", so it is not mistaken for a failure of the feature the test is about.
 */
export async function registerCustomerViaUi(browser, baseURL, customer) {
  const context = await browser.newContext({ baseURL });
  let page;
  try {
    page = await context.newPage();
    // Every wait in this helper must end before the test's own timeout, so a failure is reported as SETUP ERROR.
    page.setDefaultTimeout(10_000);
    const registerPage = new RegisterPage(page);
    await registerPage.openFromHome();
    await registerPage.fill(customer);
    await registerPage.submit();
    await expect(new Menu(page).logOutLink).toBeVisible({ timeout: 10_000 });
  } catch (error) {
    const reason = String(error.message).split('\n')[0];
    const appError = await visibleAppError(page);
    const shown = appError ? ` The app showed: "${appError}".` : '';
    throw new Error(`SETUP ERROR: could not register the customer "${customer.username}" through the UI (${reason}).${shown} This is not a result of the test itself.`);
  } finally {
    await context.close();
  }
}
