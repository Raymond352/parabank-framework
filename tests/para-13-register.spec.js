// PARA-13 Register a new customer. All cases live in this one file on purpose:
// tests in a file run one after another, and TC-PARA-13-26 counts every customer with an empty
// username, so it must never overlap another test that submits an empty username.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { countCustomersWithEmptyUsername, findCustomersByUsername } from '../utils/db.js';
import { LOGIN_REFUSED } from '../utils/messages.js';

test.describe('PARA-13 AC1: valid registration logs in and welcomes by username', () => {
  test('TC-PARA-13-01 Welcome message shows the username after valid registration', async ({ registerPage }) => {
    const customer = generateCustomer();

    await registerPage.openFromHome();
    await registerPage.fill(customer);
    await registerPage.submit();

    await expect(registerPage.welcomeMessage).toContainText(customer.username);
  });

  test('TC-PARA-13-02 Customer is logged in after valid registration', async ({ registerPage, menu }) => {
    const customer = generateCustomer();

    await registerPage.openFromHome();
    await registerPage.fill(customer);
    await registerPage.submit();

    await expect(menu.logOutLink).toBeVisible();
  });
});

// Decision D3: the meaning "required / must not be empty" is checked, not exact text.
// "Passwords did not match." does not match this, so it can never satisfy a required-field check.
const REQUIRED_ERROR = /required|empty|blank/i;

const EMPTY_FIELD_ROWS = [
  { id: 'TC-PARA-13-03', field: 'firstName', label: 'first name' },
  { id: 'TC-PARA-13-04', field: 'lastName', label: 'last name' },
  { id: 'TC-PARA-13-05', field: 'address', label: 'address' },
  { id: 'TC-PARA-13-06', field: 'city', label: 'city' },
  { id: 'TC-PARA-13-07', field: 'state', label: 'state' },
  { id: 'TC-PARA-13-08', field: 'zip', label: 'zip' },
  { id: 'TC-PARA-13-09', field: 'phone', label: 'phone' },
  { id: 'TC-PARA-13-10', field: 'ssn', label: 'SSN' },
  { id: 'TC-PARA-13-11', field: 'username', label: 'username' },
  { id: 'TC-PARA-13-12', field: 'password', label: 'password' },
  { id: 'TC-PARA-13-13', field: 'confirmation', label: 'confirmation' },
];

test.describe('PARA-13 AC2 Set A: error next to the empty field', () => {
  for (const { id, field, label } of EMPTY_FIELD_ROWS) {
    test(`${id} Empty ${label} shows a required error next to the ${label} field`, async ({ registerPage }) => {
      const customer = generateCustomer();

      await registerPage.openFromHome();
      await registerPage.register(customer, { leaveEmpty: [field] });

      await expect(registerPage.errorFor(field)).toContainText(REQUIRED_ERROR);
    });
  }

  test('TC-PARA-13-14 All 11 fields empty show a required error next to each field', async ({ registerPage }) => {
    const customer = generateCustomer();

    await registerPage.openFromHome();
    await registerPage.register(customer, { leaveEmpty: EMPTY_FIELD_ROWS.map((row) => row.field) });

    // Soft, so one missing error does not hide the others.
    for (const { field, label } of EMPTY_FIELD_ROWS) {
      await expect.soft(registerPage.errorFor(field), `required error next to the ${label} field`).toContainText(REQUIRED_ERROR);
    }
  });
});

test.describe('PARA-13 AC2 Set B: no account is created', () => {
  // Check L: log in with the submitted username and password. Rows 23 and 24 (username or password empty)
  // use the customer lookup instead (next group). Row 26 uses the database (see below).
  const LOGIN_CHECK_ROWS = [
    { id: 'TC-PARA-13-15', field: 'firstName', label: 'first name' },
    { id: 'TC-PARA-13-16', field: 'lastName', label: 'last name' },
    { id: 'TC-PARA-13-17', field: 'address', label: 'address' },
    { id: 'TC-PARA-13-18', field: 'city', label: 'city' },
    { id: 'TC-PARA-13-19', field: 'state', label: 'state' },
    { id: 'TC-PARA-13-20', field: 'zip', label: 'zip' },
    { id: 'TC-PARA-13-21', field: 'phone', label: 'phone' },
    { id: 'TC-PARA-13-22', field: 'ssn', label: 'SSN' },
    { id: 'TC-PARA-13-25', field: 'confirmation', label: 'confirmation' },
  ];

  for (const { id, field, label } of LOGIN_CHECK_ROWS) {
    test(`${id} Empty ${label} creates no account`, async ({ registerPage, homePage, menu }) => {
      const customer = generateCustomer();

      // Steps 1 and 2: submit, wait for the error, then check the visitor is not logged in.
      // Soft checks: a missing error fails the test but does not hide whether an account was created.
      await registerPage.openFromHome();
      await registerPage.register(customer, { leaveEmpty: [field] });
      await expect.soft(registerPage.errorFor(field), `required error next to the ${label} field`).toContainText(REQUIRED_ERROR);
      await expect.soft(menu.logOutLink, 'visitor is not logged in after the submission').not.toBeVisible();

      // Steps 3 and 4: fresh session, log in with the submitted credentials, expect a login error and no login.
      await homePage.openFresh();
      await homePage.login(customer.username, customer.password);
      await expect.soft(homePage.loginError, 'login error in the main content area').toBeVisible();
      // The app's internal error page uses the same element, so the message must also mean "login refused".
      await expect.soft(homePage.loginError, 'the error says the login was refused').toContainText(LOGIN_REFUSED);
      await expect.soft(menu.logOutLink, 'visitor is logged out after the login attempt').not.toBeVisible();
    });
  }
});

test.describe('PARA-13 AC2 Set B: no account is created, checked with the customer lookup (check F)', () => {
  // Login cannot be tried when the username or the password is the empty field, so the lookup is used instead.
  // It depends on PARA-15 working: if it fails, investigate PARA-15 before calling a registration defect.
  // These two submit an empty username or password, so they stay in this file next to TC-PARA-13-26.
  const NOT_FOUND_ERROR = /not be found|not found|couldn'?t be found|wasn'?t found|no customer/i;

  const LOOKUP_CHECK_ROWS = [
    // Only the value that was NOT left empty at registration is checked for leaks.
    { id: 'TC-PARA-13-23', field: 'username', label: 'username', checked: 'password' },
    { id: 'TC-PARA-13-24', field: 'password', label: 'password', checked: 'username' },
  ];

  for (const { id, field, label, checked } of LOOKUP_CHECK_ROWS) {
    test(`${id} Empty ${label} creates no account`, async ({ registerPage, homePage, lookupPage, menu }) => {
      const customer = generateCustomer();

      // Steps 1 and 2: submit, then check the error and that the visitor is not logged in.
      // Soft checks: a missing error does not hide whether an account was created.
      await registerPage.openFromHome();
      await registerPage.register(customer, { leaveEmpty: [field] });
      await expect.soft(registerPage.errorFor(field), `required error next to the ${label} field`).toContainText(REQUIRED_ERROR);
      await expect.soft(menu.logOutLink, 'visitor is not logged in after the submission').not.toBeVisible();

      // Steps 3 and 4: fresh session, look up the 7 personal details, expect "not found" and nothing leaked.
      await homePage.openFresh();
      await lookupPage.openFromHome();
      await lookupPage.lookup(customer);
      await expect.soft(lookupPage.errorInMainContent, 'not-found error in the main content area').toBeVisible();
      await expect.soft(lookupPage.errorInMainContent).toContainText(NOT_FOUND_ERROR);
      await expect.soft(lookupPage.mainContent, `${checked} is not shown`).not.toContainText(customer[checked]);
      await expect.soft(menu.logOutLink, 'visitor is logged out after the lookup').not.toBeVisible();
    });
  }
});

test.describe('PARA-13 AC2 Set B, database check', () => {
  // Must stay in this file: it counts every customer with an empty username, so it must not overlap
  // another test that submits an empty username (13-11, 13-14 and 13-23, which are in this file and run one after another).
  test('TC-PARA-13-26 All 11 fields empty create no customer with an empty username', async ({ registerPage, menu }) => {
    const customer = generateCustomer();
    const before = await countCustomersWithEmptyUsername();

    await registerPage.openFromHome();
    await registerPage.register(customer, { leaveEmpty: EMPTY_FIELD_ROWS.map((row) => row.field) });

    // Soft, so a missing error does not hide the not-logged-in check or the database check.
    for (const { field, label } of EMPTY_FIELD_ROWS) {
      await expect.soft(registerPage.errorFor(field), `required error next to the ${label} field`).toContainText(REQUIRED_ERROR);
    }
    await expect.soft(menu.logOutLink, 'visitor is not logged in after the submission').not.toBeVisible();

    const after = await countCustomersWithEmptyUsername();
    expect.soft(after, `customers with an empty username: ${before} before, ${after} after`).toBeLessThanOrEqual(before);
  });
});

test.describe('PARA-13 AC5: database rows', () => {
  test('TC-PARA-13-30 A CUSTOMER row exists for the registered customer', async ({ registerPage, menu }) => {
    const customer = generateCustomer();
    expect(await findCustomersByUsername(customer.username), 'no CUSTOMER row before registration').toHaveLength(0);

    await registerPage.openFromHome();
    await registerPage.register(customer);
    // Registration failure, not an AC5 defect, if this never happens.
    await expect(menu.logOutLink, 'registration failed: customer is not logged in').toBeVisible();

    expect(await findCustomersByUsername(customer.username)).toHaveLength(1);
  });

  test('TC-PARA-13-31 Exactly one ACCOUNT row exists for the registered customer', async ({ registerPage, menu }) => {
    const customer = generateCustomer();
    expect(await findCustomersByUsername(customer.username), 'no CUSTOMER row before registration').toHaveLength(0);

    await registerPage.openFromHome();
    await registerPage.register(customer);
    await expect(menu.logOutLink, 'registration failed: customer is not logged in').toBeVisible();

    const rows = await findCustomersByUsername(customer.username);
    expect(rows, 'one CUSTOMER row to take the ID from').toHaveLength(1);
    expect(rows[0].accountCount, 'ACCOUNT rows whose CUSTOMER_ID equals the CUSTOMER ID').toBe(1);
  });
});

test.describe('PARA-13 AC3: passwords do not match', () => {
  const mismatches = [
    { id: 'TC-PARA-13-27', title: 'Clearly different passwords are refused', confirmation: 'different' },
    { id: 'TC-PARA-13-28', title: 'Passwords that differ by one character are refused', confirmation: 'one-char' },
  ];

  for (const { id, title, confirmation } of mismatches) {
    test(`${id} ${title}`, async ({ registerPage }) => {
      const customer = generateCustomer({ confirmation });

      await registerPage.openFromHome();
      await registerPage.fill(customer);
      await registerPage.submit();

      await expect(registerPage.messageOnPage('Passwords did not match.')).toBeVisible();
    });
  }
});

test.describe('PARA-13 AC4: username already exists', () => {
  test('TC-PARA-13-29 Registering an existing username is refused', async ({ registerPage, registerCustomer }) => {
    const message = 'This username already exists.';
    const customerC = generateCustomer();
    await registerCustomer(customerC);
    const customerD = generateCustomer({ username: customerC.username });

    await registerPage.openFromHome();
    await registerPage.fill(customerD);
    await registerPage.submit();

    await expect(registerPage.messageOnPage(message), `"${message}" is not shown anywhere on the page`).toBeVisible();
    // The place comes from decision D3, not from Jira.
    await expect(
      registerPage.errorFor('username'),
      `"${message}" is on the page but not in the username row. The place comes from D3, not Jira: report to the user to decide.`,
    ).toHaveText(message);
  });
});
