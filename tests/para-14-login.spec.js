// PARA-14 Log in and log out. Every test creates its own customer, registered through the UI in a
// separate browser session (registerCustomer), so the test's own page starts logged out.
// None of these tests submits the registration form with an empty username, so they cannot disturb TC-PARA-13-26.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer, generateWrongPassword } from '../utils/customer.js';
import { PROTECTED_PAGES } from '../pages/protected.page.js';
import { loginViaApi } from '../utils/login-api.js';

import { LOGIN_REFUSED } from '../utils/messages.js';

// Anything that looks like a customer record in the response.
const CUSTOMER_RECORD = /<customer[\s>]|<firstName|<lastName|"firstName"|"lastName"/i;

test.describe('PARA-14 AC1: valid login lands on Accounts Overview', () => {
  test('TC-PARA-14-01 Valid credentials open Accounts Overview', async ({ homePage, overviewPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await homePage.open();
    await homePage.login(customer.username, customer.password);

    await expect(overviewPage.accountTable).toBeVisible();
  });
});

test.describe('PARA-14 AC2: wrong password or unknown username', () => {
  test('TC-PARA-14-02 Wrong password is refused', async ({ homePage, menu, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await homePage.open();
    await homePage.login(customer.username, generateWrongPassword(customer.password));

    // Wait for the error first, then check the visitor is logged out.
    await expect(homePage.loginError, 'login error in the main content area').toBeVisible();
    await expect(homePage.loginError, 'the error says the login was refused').toContainText(LOGIN_REFUSED);
    await expect(menu.logOutLink, 'visitor is logged out').not.toBeVisible();
  });

  test('TC-PARA-14-04 Unknown username is refused', async ({ homePage, menu }) => {
    const unknown = generateCustomer();

    await homePage.open();
    await homePage.login(unknown.username, unknown.password);

    await expect(homePage.loginError, 'login error in the main content area').toBeVisible();
    await expect(homePage.loginError, 'the error says the login was refused').toContainText(LOGIN_REFUSED);
    await expect(menu.logOutLink, 'visitor is logged out').not.toBeVisible();
  });
});

test.describe('PARA-14 AC3: empty fields', () => {
  const MESSAGE = 'Please enter a username and password.';

  // Exact text comes from Jira. The place (main content area) comes from decision D3.
  async function expectEmptyFieldsMessage(homePage) {
    await expect(homePage.messageOnPage(MESSAGE), `"${MESSAGE}" is not shown anywhere on the page`).toBeVisible();
    await expect(
      homePage.messageInMainContent(MESSAGE),
      `"${MESSAGE}" is on the page but not in the main content area. The place comes from D3, not Jira: report to the user to decide.`,
    ).toBeVisible();
  }

  test('TC-PARA-14-06 Both fields empty', async ({ homePage }) => {
    await homePage.open();
    await homePage.login('', '');

    await expectEmptyFieldsMessage(homePage);
  });

  test('TC-PARA-14-07 Username empty, password filled', async ({ homePage }) => {
    const customer = generateCustomer();

    await homePage.open();
    await homePage.login('', customer.password);

    await expectEmptyFieldsMessage(homePage);
  });

  test('TC-PARA-14-08 Password empty, username filled', async ({ homePage }) => {
    const customer = generateCustomer();

    await homePage.open();
    await homePage.login(customer.username, '');

    await expectEmptyFieldsMessage(homePage);
  });
});

test.describe('PARA-14 AC4: log out and protected pages', () => {
  test('TC-PARA-14-09 Log Out returns to the home page', async ({ homePage, menu, registerCustomer, page }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await homePage.open();
    await homePage.login(customer.username, customer.password);
    await expect(menu.logOutLink, 'SETUP ERROR: login did not succeed').toBeVisible();
    await menu.logOut();

    await expect(page).toHaveURL(/\/index\.htm/);
    await expect(homePage.loginHeading).toBeVisible();
  });

  // Set C. The identifying element identifies the page, it is not a requirement.
  for (const { id, title, address, identifier } of PROTECTED_PAGES) {
    test(`${id} ${title} redirects to login after logout`, async ({
      homePage,
      menu,
      page,
      protectedPage,
      registerCustomer,
    }) => {
      const customer = generateCustomer();
      await registerCustomer(customer);

      await homePage.open();
      await homePage.login(customer.username, customer.password);
      await expect(menu.logOutLink, 'SETUP ERROR: login did not succeed').toBeVisible();

      // Proves the address is right: while logged in the page content is there.
      await protectedPage.open(address);
      await expect(protectedPage.content(identifier), `SETUP ERROR: ${address} shows no ${identifier} while logged in`).toBeVisible();

      await menu.logOut();
      await expect(menu.logOutLink).not.toBeVisible();

      // Directly by address, not through the menu.
      await protectedPage.open(address);

      // User decision of 2026-12-19 (N3 rejected): all four checks are required. They are soft, so every
      // check is reported even when an earlier one fails. Jira names no landing address or status code.
      await expect.soft(page, `1. NOT REDIRECTED: the browser is still on ${address} (now ${page.url()})`).not.toHaveURL(protectedPage.addressPattern(address));
      await expect.soft(homePage.username, '2a. NO LOGIN FORM: the username field is not offered on the page it landed on').toBeVisible();
      await expect.soft(homePage.loginButton, '2b. NO LOGIN FORM: the Log In button is not offered on the page it landed on').toBeVisible();
      await expect.soft(protectedPage.internalError, '3. INTERNAL ERROR: the page shows an internal error message').not.toBeVisible();
      await expect.soft(protectedPage.content(identifier), `4. PROTECTED CONTENT: ${address} still shows its content after logout`).not.toBeVisible();
    });
  }
});

test.describe('PARA-14 AC5: login API', () => {
  test('TC-PARA-14-17 Valid credentials return the customer', async ({ request, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    const { status, body } = await loginViaApi(request, customer.username, customer.password);

    expect(body, `the response (status ${status}) has no first name`).toContain(customer.firstName);
    expect(body, `the response (status ${status}) has no last name`).toContain(customer.lastName);
  });

  test('TC-PARA-14-18 Wrong password returns an error', async ({ request, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    // Control: the valid password must return the customer, otherwise this is a setup error.
    const control = await loginViaApi(request, customer.username, customer.password);
    const setupMessage = `SETUP ERROR: valid credentials did not return the customer (status ${control.status})`;
    expect(control.body, setupMessage).toContain(customer.firstName);
    expect(control.body, setupMessage).toContain(customer.lastName);

    const { status, body } = await loginViaApi(request, customer.username, generateWrongPassword(customer.password));

    expect(body.trim(), `the response (status ${status}) is empty`).not.toBe('');
    expect(body, `the response (status ${status}) does not say the login was invalid`).toMatch(LOGIN_REFUSED);
    expect(body, `the response (status ${status}) contains a customer record`).not.toMatch(CUSTOMER_RECORD);
  });

  test('TC-PARA-14-19 Unknown username returns an error', async ({ request }) => {
    const unknown = generateCustomer();

    const { status, body } = await loginViaApi(request, unknown.username, unknown.password);

    expect(body.trim(), `the response (status ${status}) is empty`).not.toBe('');
    expect(body, `the response (status ${status}) does not say the login was invalid`).toMatch(LOGIN_REFUSED);
    expect(body, `the response (status ${status}) contains a customer record`).not.toMatch(CUSTOMER_RECORD);
  });
});
