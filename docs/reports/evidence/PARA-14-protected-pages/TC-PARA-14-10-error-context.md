# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: para-14-login.spec.js >> PARA-14 AC4: log out and protected pages >> TC-PARA-14-10 Open New Account redirects to login after logout
- Location: tests\para-14-login.spec.js:106:5

# Error details

```
Error: 1. NOT REDIRECTED: the browser is still on openaccount.htm (now http://localhost:8080/parabank/openaccount.htm)

expect(page).not.toHaveURL(expected) failed

Expected pattern: not /\/openaccount\.htm(;[^?#]*)?([?#].*)?$/
Received string: "http://localhost:8080/parabank/openaccount.htm"
Timeout: 5000ms

Call log:
  - 1. NOT REDIRECTED: the browser is still on openaccount.htm (now http://localhost:8080/parabank/openaccount.htm) with timeout 5000ms
    14 × locator resolved to <html>…</html>
       - unexpected value "http://localhost:8080/parabank/openaccount.htm"

```

```yaml
- link:
  - /url: admin.htm
  - img
- link "ParaBank":
  - /url: index.htm
  - img "ParaBank"
- paragraph: Experience the difference
- list:
  - listitem: Solutions
  - listitem:
    - link "About Us":
      - /url: about.htm
  - listitem:
    - link "Services":
      - /url: services.htm
  - listitem:
    - link "Products":
      - /url: http://www.parasoft.com/jsp/products.jsp
  - listitem:
    - link "Locations":
      - /url: http://www.parasoft.com/jsp/pr/contacts.jsp
  - listitem:
    - link "Admin Page":
      - /url: admin.htm
- list:
  - listitem:
    - link "home":
      - /url: index.htm
  - listitem:
    - link "about":
      - /url: about.htm
  - listitem:
    - link "contact":
      - /url: contact.htm
- heading "Customer Login" [level=2]
- paragraph: Username
- textbox
- paragraph: Password
- textbox
- button "Log In"
- paragraph:
  - link "Forgot login info?":
    - /url: lookup.htm
- paragraph:
  - link "Register":
    - /url: register.htm
- heading "Error!" [level=1]
- paragraph: An internal error has occurred and has been logged.
- list:
  - listitem:
    - link "Home":
      - /url: index.htm
    - text: "|"
  - listitem:
    - link "About Us":
      - /url: about.htm
    - text: "|"
  - listitem:
    - link "Services":
      - /url: services.htm
    - text: "|"
  - listitem:
    - link "Products":
      - /url: http://www.parasoft.com/jsp/products.jsp
    - text: "|"
  - listitem:
    - link "Locations":
      - /url: http://www.parasoft.com/jsp/pr/contacts.jsp
    - text: "|"
  - listitem:
    - link "Site Map":
      - /url: sitemap.htm
    - text: "|"
  - listitem:
    - link "Contact Us":
      - /url: contact.htm
- paragraph: © Parasoft. All rights reserved.
- list:
  - listitem: "Visit us at:"
  - listitem:
    - link "www.parasoft.com":
      - /url: http://www.parasoft.com/
```

```
Error: 3. INTERNAL ERROR: the page shows an internal error message

expect(locator).not.toBeVisible() failed

Locator:  getByText(/internal error/i)
Expected: not visible
Received: visible
Timeout:  5000ms

Call log:
  - 3. INTERNAL ERROR: the page shows an internal error message getByText(/internal error/i) with timeout 5000ms
  - waiting for getByText(/internal error/i)
    14 × locator resolved to <p class="error">An internal error has occurred and has been logge…</p>
       - unexpected value "visible"

```

```yaml
- paragraph: An internal error has occurred and has been logged.
```

# Test source

```ts
  35  |     await expect(homePage.loginError, 'login error in the main content area').toBeVisible();
  36  |     await expect(homePage.loginError, 'the error says the login was refused').toContainText(LOGIN_REFUSED);
  37  |     await expect(menu.logOutLink, 'visitor is logged out').not.toBeVisible();
  38  |   });
  39  | 
  40  |   test('TC-PARA-14-04 Unknown username is refused', async ({ homePage, menu }) => {
  41  |     const unknown = generateCustomer();
  42  | 
  43  |     await homePage.open();
  44  |     await homePage.login(unknown.username, unknown.password);
  45  | 
  46  |     await expect(homePage.loginError, 'login error in the main content area').toBeVisible();
  47  |     await expect(homePage.loginError, 'the error says the login was refused').toContainText(LOGIN_REFUSED);
  48  |     await expect(menu.logOutLink, 'visitor is logged out').not.toBeVisible();
  49  |   });
  50  | });
  51  | 
  52  | test.describe('PARA-14 AC3: empty fields', () => {
  53  |   const MESSAGE = 'Please enter a username and password.';
  54  | 
  55  |   // Exact text comes from Jira. The place (main content area) comes from decision D3.
  56  |   async function expectEmptyFieldsMessage(homePage) {
  57  |     await expect(homePage.messageOnPage(MESSAGE), `"${MESSAGE}" is not shown anywhere on the page`).toBeVisible();
  58  |     await expect(
  59  |       homePage.messageInMainContent(MESSAGE),
  60  |       `"${MESSAGE}" is on the page but not in the main content area. The place comes from D3, not Jira: report to the user to decide.`,
  61  |     ).toBeVisible();
  62  |   }
  63  | 
  64  |   test('TC-PARA-14-06 Both fields empty', async ({ homePage }) => {
  65  |     await homePage.open();
  66  |     await homePage.login('', '');
  67  | 
  68  |     await expectEmptyFieldsMessage(homePage);
  69  |   });
  70  | 
  71  |   test('TC-PARA-14-07 Username empty, password filled', async ({ homePage }) => {
  72  |     const customer = generateCustomer();
  73  | 
  74  |     await homePage.open();
  75  |     await homePage.login('', customer.password);
  76  | 
  77  |     await expectEmptyFieldsMessage(homePage);
  78  |   });
  79  | 
  80  |   test('TC-PARA-14-08 Password empty, username filled', async ({ homePage }) => {
  81  |     const customer = generateCustomer();
  82  | 
  83  |     await homePage.open();
  84  |     await homePage.login(customer.username, '');
  85  | 
  86  |     await expectEmptyFieldsMessage(homePage);
  87  |   });
  88  | });
  89  | 
  90  | test.describe('PARA-14 AC4: log out and protected pages', () => {
  91  |   test('TC-PARA-14-09 Log Out returns to the home page', async ({ homePage, menu, registerCustomer, page }) => {
  92  |     const customer = generateCustomer();
  93  |     await registerCustomer(customer);
  94  | 
  95  |     await homePage.open();
  96  |     await homePage.login(customer.username, customer.password);
  97  |     await expect(menu.logOutLink, 'SETUP ERROR: login did not succeed').toBeVisible();
  98  |     await menu.logOut();
  99  | 
  100 |     await expect(page).toHaveURL(/\/index\.htm/);
  101 |     await expect(homePage.loginHeading).toBeVisible();
  102 |   });
  103 | 
  104 |   // Set C. The identifying element identifies the page, it is not a requirement.
  105 |   for (const { id, title, address, identifier } of PROTECTED_PAGES) {
  106 |     test(`${id} ${title} redirects to login after logout`, async ({
  107 |       homePage,
  108 |       menu,
  109 |       page,
  110 |       protectedPage,
  111 |       registerCustomer,
  112 |     }) => {
  113 |       const customer = generateCustomer();
  114 |       await registerCustomer(customer);
  115 | 
  116 |       await homePage.open();
  117 |       await homePage.login(customer.username, customer.password);
  118 |       await expect(menu.logOutLink, 'SETUP ERROR: login did not succeed').toBeVisible();
  119 | 
  120 |       // Proves the address is right: while logged in the page content is there.
  121 |       await protectedPage.open(address);
  122 |       await expect(protectedPage.content(identifier), `SETUP ERROR: ${address} shows no ${identifier} while logged in`).toBeVisible();
  123 | 
  124 |       await menu.logOut();
  125 |       await expect(menu.logOutLink).not.toBeVisible();
  126 | 
  127 |       // Directly by address, not through the menu.
  128 |       await protectedPage.open(address);
  129 | 
  130 |       // User decision of 2026-12-19 (N3 rejected): all four checks are required. They are soft, so every
  131 |       // check is reported even when an earlier one fails. Jira names no landing address or status code.
  132 |       await expect.soft(page, `1. NOT REDIRECTED: the browser is still on ${address} (now ${page.url()})`).not.toHaveURL(protectedPage.addressPattern(address));
  133 |       await expect.soft(homePage.username, '2a. NO LOGIN FORM: the username field is not offered on the page it landed on').toBeVisible();
  134 |       await expect.soft(homePage.loginButton, '2b. NO LOGIN FORM: the Log In button is not offered on the page it landed on').toBeVisible();
> 135 |       await expect.soft(protectedPage.internalError, '3. INTERNAL ERROR: the page shows an internal error message').not.toBeVisible();
      |                                                                                                                         ^ Error: 3. INTERNAL ERROR: the page shows an internal error message
  136 |       await expect.soft(protectedPage.content(identifier), `4. PROTECTED CONTENT: ${address} still shows its content after logout`).not.toBeVisible();
  137 |     });
  138 |   }
  139 | });
  140 | 
  141 | test.describe('PARA-14 AC5: login API', () => {
  142 |   test('TC-PARA-14-17 Valid credentials return the customer', async ({ request, registerCustomer }) => {
  143 |     const customer = generateCustomer();
  144 |     await registerCustomer(customer);
  145 | 
  146 |     const { status, body } = await loginViaApi(request, customer.username, customer.password);
  147 | 
  148 |     expect(body, `the response (status ${status}) has no first name`).toContain(customer.firstName);
  149 |     expect(body, `the response (status ${status}) has no last name`).toContain(customer.lastName);
  150 |   });
  151 | 
  152 |   test('TC-PARA-14-18 Wrong password returns an error', async ({ request, registerCustomer }) => {
  153 |     const customer = generateCustomer();
  154 |     await registerCustomer(customer);
  155 | 
  156 |     // Control: the valid password must return the customer, otherwise this is a setup error.
  157 |     const control = await loginViaApi(request, customer.username, customer.password);
  158 |     const setupMessage = `SETUP ERROR: valid credentials did not return the customer (status ${control.status})`;
  159 |     expect(control.body, setupMessage).toContain(customer.firstName);
  160 |     expect(control.body, setupMessage).toContain(customer.lastName);
  161 | 
  162 |     const { status, body } = await loginViaApi(request, customer.username, generateWrongPassword(customer.password));
  163 | 
  164 |     expect(body.trim(), `the response (status ${status}) is empty`).not.toBe('');
  165 |     expect(body, `the response (status ${status}) does not say the login was invalid`).toMatch(LOGIN_REFUSED);
  166 |     expect(body, `the response (status ${status}) contains a customer record`).not.toMatch(CUSTOMER_RECORD);
  167 |   });
  168 | 
  169 |   test('TC-PARA-14-19 Unknown username returns an error', async ({ request }) => {
  170 |     const unknown = generateCustomer();
  171 | 
  172 |     const { status, body } = await loginViaApi(request, unknown.username, unknown.password);
  173 | 
  174 |     expect(body.trim(), `the response (status ${status}) is empty`).not.toBe('');
  175 |     expect(body, `the response (status ${status}) does not say the login was invalid`).toMatch(LOGIN_REFUSED);
  176 |     expect(body, `the response (status ${status}) contains a customer record`).not.toMatch(CUSTOMER_RECORD);
  177 |   });
  178 | });
  179 | 
```