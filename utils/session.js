import { expect } from '@playwright/test';

/**
 * Opens the home page in the test's own browser session, logs in through the UI (Q12) and waits until
 * Accounts Overview is shown. If the login does not work, the error starts with "SETUP ERROR".
 */
export async function logInToOverview({ homePage, menu, overviewPage }, customer) {
  await homePage.open();
  await homePage.login(customer.username, customer.password);
  await expect(menu.logOutLink, 'SETUP ERROR: login did not succeed').toBeVisible();
  await expect(overviewPage.accountTable, 'Accounts Overview is shown after login').toBeVisible();
}

/**
 * From Accounts Overview, clicks the number of the account and waits until the activity page of that account
 * is shown (P5) and its first list has loaded. The page loads its list once by itself (All, All), so that
 * response is awaited here. Otherwise it could be taken for the answer to a later Go.
 */
export async function openActivity({ overviewPage, activityPage }, number) {
  const firstList = activityPage.waitForListResponse('All', 'All');
  await overviewPage.accountLink(number).click();
  await expect(activityPage.accountDetails, `account details are shown for ${number}`).toBeVisible();
  await expect(activityPage.accountActivity, `transaction filter is shown for ${number}`).toBeVisible();
  await activityPage.settle(await firstList);
  await expect(activityPage.accountNumber, 'the page shows the account that was clicked').toHaveText(number);
}
