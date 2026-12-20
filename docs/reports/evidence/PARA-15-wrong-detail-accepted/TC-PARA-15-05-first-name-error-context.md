# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: para-15-lookup.spec.js >> PARA-15 AC2 Set D: details that match nobody are refused >> TC-PARA-15-05 Wrong first name is refused
- Location: tests\para-15-lookup.spec.js:87:5

# Error details

```
Error: not-found error in the main content area

expect(locator).toBeVisible() failed

Locator: locator('#rightPanel').locator('.error')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - not-found error in the main content area locator('#rightPanel').locator('.error') with timeout 5000ms
  - waiting for locator('#rightPanel').locator('.error')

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
- paragraph: Welcome Fnwbvlba Lnmxv3fn092a9864
- heading "Account Services" [level=2]
- list:
  - listitem:
    - link "Open New Account":
      - /url: openaccount.htm
  - listitem:
    - link "Accounts Overview":
      - /url: overview.htm
  - listitem:
    - link "Transfer Funds":
      - /url: transfer.htm
  - listitem:
    - link "Bill Pay":
      - /url: billpay.htm
  - listitem:
    - link "Find Transactions":
      - /url: findtrans.htm
  - listitem:
    - link "Update Contact Info":
      - /url: updateprofile.htm
  - listitem:
    - link "Request Loan":
      - /url: requestloan.htm
  - listitem:
    - link "Log Out":
      - /url: logout.htm
- heading "Customer Lookup" [level=1]
- paragraph: Your login information was located successfully. You are now logged in.
- paragraph: "Username: umxv3fn092a9864 Password: Pw1y21n4qy"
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

# Test source

```ts
  1   | // PARA-15 Recover forgotten login info. Every test creates its own customer, registered through the UI
  2   | // in a separate browser session (registerCustomer), so the test's own page starts logged out.
  3   | // None of these tests submits the registration form with an empty username, so they cannot disturb TC-PARA-13-26.
  4   | import { test, expect } from '../fixtures/test.js';
  5   | import { generateCustomer, generateWrongDetail } from '../utils/customer.js';
  6   | import { LOOKUP_FIELDS } from '../pages/lookup.page.js';
  7   | 
  8   | // Decision D3: the meaning is checked, not exact text.
  9   | const NOT_FOUND_ERROR = /not be found|not found|couldn'?t be found|wasn'?t found|no customer/i;
  10  | const REQUIRED_ERROR = /required|empty|blank/i;
  11  | 
  12  | const LABELS = {
  13  |   firstName: 'first name',
  14  |   lastName: 'last name',
  15  |   address: 'address',
  16  |   city: 'city',
  17  |   state: 'state',
  18  |   zip: 'zip',
  19  |   ssn: 'SSN',
  20  | };
  21  | 
  22  | test.describe('PARA-15 AC1: matching details show the credentials and log in', () => {
  23  |   test('TC-PARA-15-01 Username is shown', async ({ lookupPage, registerCustomer }) => {
  24  |     const customer = generateCustomer();
  25  |     await registerCustomer(customer);
  26  | 
  27  |     await lookupPage.openFromHome();
  28  |     await lookupPage.lookup(customer);
  29  | 
  30  |     await expect(lookupPage.mainContent).toContainText(customer.username);
  31  |   });
  32  | 
  33  |   test('TC-PARA-15-02 Password is shown', async ({ lookupPage, registerCustomer }) => {
  34  |     const customer = generateCustomer();
  35  |     await registerCustomer(customer);
  36  | 
  37  |     await lookupPage.openFromHome();
  38  |     await lookupPage.lookup(customer);
  39  | 
  40  |     // Assumption Q11: shown in full.
  41  |     await expect(lookupPage.mainContent).toContainText(customer.password);
  42  |   });
  43  | 
  44  |   test('TC-PARA-15-03 Customer is logged in after the lookup', async ({ lookupPage, menu, registerCustomer }) => {
  45  |     const customer = generateCustomer();
  46  |     await registerCustomer(customer);
  47  | 
  48  |     await lookupPage.openFromHome();
  49  |     await lookupPage.lookup(customer);
  50  | 
  51  |     await expect(menu.logOutLink).toBeVisible();
  52  |   });
  53  | });
  54  | 
  55  | test.describe('PARA-15 AC2 Set D: details that match nobody are refused', () => {
  56  |   // Outcome "refused": wait for the error first, then check nothing leaked and the visitor is logged out.
  57  |   async function expectRefused({ lookupPage, menu }, customer) {
> 58  |     await expect(lookupPage.errorInMainContent, 'not-found error in the main content area').toBeVisible();
      |                                                                                             ^ Error: not-found error in the main content area
  59  |     await expect(lookupPage.errorInMainContent).toContainText(NOT_FOUND_ERROR);
  60  |     await expect(lookupPage.mainContent, 'username is not shown').not.toContainText(customer.username);
  61  |     await expect(lookupPage.mainContent, 'password is not shown').not.toContainText(customer.password);
  62  |     await expect(menu.logOutLink, 'visitor is logged out').not.toBeVisible();
  63  |   }
  64  | 
  65  |   test('TC-PARA-15-04 Unknown details are refused', async ({ lookupPage, menu, registerCustomer }) => {
  66  |     const customer = generateCustomer();
  67  |     await registerCustomer(customer);
  68  |     const unknown = generateCustomer();
  69  | 
  70  |     await lookupPage.openFromHome();
  71  |     await lookupPage.lookup(unknown);
  72  | 
  73  |     await expectRefused({ lookupPage, menu }, customer);
  74  |   });
  75  | 
  76  |   const WRONG_ROWS = [
  77  |     { id: 'TC-PARA-15-05', field: 'firstName' },
  78  |     { id: 'TC-PARA-15-06', field: 'lastName' },
  79  |     { id: 'TC-PARA-15-07', field: 'address' },
  80  |     { id: 'TC-PARA-15-08', field: 'city' },
  81  |     { id: 'TC-PARA-15-09', field: 'state' },
  82  |     { id: 'TC-PARA-15-10', field: 'zip' },
  83  |     { id: 'TC-PARA-15-11', field: 'ssn' },
  84  |   ];
  85  | 
  86  |   for (const { id, field } of WRONG_ROWS) {
  87  |     test(`${id} Wrong ${LABELS[field]} is refused`, async ({ lookupPage, menu, registerCustomer }) => {
  88  |       const customer = generateCustomer();
  89  |       await registerCustomer(customer);
  90  |       const details = { ...customer, [field]: generateWrongDetail(customer, field) };
  91  | 
  92  |       await lookupPage.openFromHome();
  93  |       await lookupPage.lookup(details);
  94  | 
  95  |       await expectRefused({ lookupPage, menu }, customer);
  96  |     });
  97  |   }
  98  | });
  99  | 
  100 | test.describe('PARA-15 AC3 Set F: error next to the empty field', () => {
  101 |   const EMPTY_ROWS = [
  102 |     { id: 'TC-PARA-15-20', field: 'firstName' },
  103 |     { id: 'TC-PARA-15-21', field: 'lastName' },
  104 |     { id: 'TC-PARA-15-22', field: 'address' },
  105 |     { id: 'TC-PARA-15-23', field: 'city' },
  106 |     { id: 'TC-PARA-15-24', field: 'state' },
  107 |     { id: 'TC-PARA-15-25', field: 'zip' },
  108 |     { id: 'TC-PARA-15-26', field: 'ssn' },
  109 |   ];
  110 | 
  111 |   for (const { id, field } of EMPTY_ROWS) {
  112 |     test(`${id} Empty ${LABELS[field]} shows a required error next to the ${LABELS[field]} field`, async ({ lookupPage, registerCustomer }) => {
  113 |       const customer = generateCustomer();
  114 |       await registerCustomer(customer);
  115 | 
  116 |       await lookupPage.openFromHome();
  117 |       await lookupPage.lookup(customer, { leaveEmpty: [field] });
  118 | 
  119 |       await expect(lookupPage.errorFor(field)).toContainText(REQUIRED_ERROR);
  120 |     });
  121 |   }
  122 | 
  123 |   test('TC-PARA-15-27 All 7 fields empty show a required error next to each field', async ({ lookupPage, registerCustomer }) => {
  124 |     const customer = generateCustomer();
  125 |     await registerCustomer(customer);
  126 | 
  127 |     await lookupPage.openFromHome();
  128 |     await lookupPage.lookup(customer, { leaveEmpty: LOOKUP_FIELDS });
  129 | 
  130 |     // Soft, so one missing error does not hide the others.
  131 |     for (const field of LOOKUP_FIELDS) {
  132 |       await expect.soft(lookupPage.errorFor(field), `required error next to the ${LABELS[field]} field`).toContainText(REQUIRED_ERROR);
  133 |     }
  134 |   });
  135 | });
  136 | 
```