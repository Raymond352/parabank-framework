# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: para-15-lookup.spec.js >> PARA-15 AC1: matching details show the credentials and log in >> TC-PARA-15-01 Username is shown
- Location: tests\para-15-lookup.spec.js:23:3

# Error details

```
Error: SETUP ERROR: could not register the customer "umxv3srnp8769c3" through the UI (expect(locator).toBeVisible() failed). This is not a result of the test itself.
```

# Test source

```ts
  1  | import { expect } from '@playwright/test';
  2  | import { RegisterPage } from '../pages/register.page.js';
  3  | import { Menu } from '../pages/menu.js';
  4  | 
  5  | /**
  6  |  * Registers a customer through the UI in its own browser session, checks the customer is logged in
  7  |  * (Log Out is available), then closes the session. If anything fails, the error starts with
  8  |  * "SETUP ERROR", so it is not mistaken for a failure of the feature the test is about.
  9  |  */
  10 | export async function registerCustomerViaUi(browser, baseURL, customer) {
  11 |   const context = await browser.newContext({ baseURL });
  12 |   try {
  13 |     const page = await context.newPage();
  14 |     const registerPage = new RegisterPage(page);
  15 |     await registerPage.openFromHome();
  16 |     await registerPage.fill(customer);
  17 |     await registerPage.submit();
  18 |     await expect(new Menu(page).logOutLink).toBeVisible({ timeout: 10_000 });
  19 |   } catch (error) {
  20 |     const reason = String(error.message).split('\n')[0];
> 21 |     throw new Error(`SETUP ERROR: could not register the customer "${customer.username}" through the UI (${reason}). This is not a result of the test itself.`);
     |           ^ Error: SETUP ERROR: could not register the customer "umxv3srnp8769c3" through the UI (expect(locator).toBeVisible() failed). This is not a result of the test itself.
  22 |   } finally {
  23 |     await context.close();
  24 |   }
  25 | }
  26 | 
```