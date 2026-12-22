// Import test and expect from here, so every test gets ready-made page objects.
import { test as base, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page.js';
import { RegisterPage } from '../pages/register.page.js';
import { Menu } from '../pages/menu.js';
import { LookupPage } from '../pages/lookup.page.js';
import { OverviewPage } from '../pages/overview.page.js';
import { ProtectedPage } from '../pages/protected.page.js';
import { OpenAccountPage } from '../pages/open-account.page.js';
import { ActivityPage } from '../pages/activity.page.js';
import { TransactionPage } from '../pages/transaction.page.js';
import { TransferPage } from '../pages/transfer.page.js';
import { registerCustomerViaUi } from '../utils/setup.js';

// Resolves as soon as the browser has drawn the page. Not a timed wait.
const nextPaint = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));

export const test = base.extend({
  // Without this, a very fast test closes Chrome before its last page reaches the video.
  page: async ({ page }, use) => {
    await use(page);
    if (page.isClosed()) return;
    // All three steps are needed: with several Chromes running, fewer still gave blank videos.
    try {
      await page.evaluate(nextPaint);
      await page.screenshot();
      await page.evaluate(nextPaint);
    } catch {
      // The video is only evidence. It must never fail a test.
    }
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  lookupPage: async ({ page }, use) => {
    await use(new LookupPage(page));
  },
  menu: async ({ page }, use) => {
    await use(new Menu(page));
  },
  overviewPage: async ({ page }, use) => {
    await use(new OverviewPage(page));
  },
  openAccountPage: async ({ page }, use) => {
    await use(new OpenAccountPage(page));
  },
  activityPage: async ({ page }, use) => {
    await use(new ActivityPage(page));
  },
  transactionPage: async ({ page }, use) => {
    await use(new TransactionPage(page));
  },
  transferPage: async ({ page }, use) => {
    await use(new TransferPage(page));
  },
  // The page objects a PARA-17 test needs, in one object (passed to utils/session.js).
  pages: async ({ page, homePage, menu, overviewPage, activityPage, transactionPage }, use) => {
    await use({ page, homePage, menu, overviewPage, activityPage, transactionPage });
  },
  protectedPage: async ({ page }, use) => {
    await use(new ProtectedPage(page));
  },
  // Call registerCustomer(customer) to have a registered customer; the test's own browser session stays untouched.
  registerCustomer: async ({ browser, baseURL }, use) => {
    await use((customer) => registerCustomerViaUi(browser, baseURL, customer));
  },
});

export { expect };
