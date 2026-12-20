import { test, expect } from '../fixtures/test.js';

test('TC-SMOKE-01 the home page opens and offers customer login', async ({ page, homePage }) => {
  await homePage.open();

  await expect(page).toHaveTitle(/ParaBank/);
  await expect(homePage.loginHeading).toBeVisible();
  await expect(homePage.username).toBeEditable();
  await expect(homePage.password).toBeEditable();
  await expect(homePage.loginButton).toBeEnabled();
});
