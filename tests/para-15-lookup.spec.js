// PARA-15 Recover forgotten login info. Every test creates its own customer, registered through the UI
// in a separate browser session (registerCustomer), so the test's own page starts logged out.
// None of these tests submits the registration form with an empty username, so they cannot disturb TC-PARA-13-26.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer, generateWrongDetail } from '../utils/customer.js';
import { LOOKUP_FIELDS } from '../pages/lookup.page.js';

// Decision D3: the meaning is checked, not exact text.
const NOT_FOUND_ERROR = /not be found|not found|couldn'?t be found|wasn'?t found|no customer/i;
const REQUIRED_ERROR = /required|empty|blank/i;

const LABELS = {
  firstName: 'first name',
  lastName: 'last name',
  address: 'address',
  city: 'city',
  state: 'state',
  zip: 'zip',
  ssn: 'SSN',
};

test.describe('PARA-15 AC1: matching details show the credentials and log in', () => {
  test('TC-PARA-15-01 Username is shown', async ({ lookupPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await lookupPage.openFromHome();
    await lookupPage.lookup(customer);

    await expect(lookupPage.mainContent).toContainText(customer.username);
  });

  test('TC-PARA-15-02 Password is shown', async ({ lookupPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await lookupPage.openFromHome();
    await lookupPage.lookup(customer);

    // Assumption Q11: shown in full.
    await expect(lookupPage.mainContent).toContainText(customer.password);
  });

  test('TC-PARA-15-03 Customer is logged in after the lookup', async ({ lookupPage, menu, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await lookupPage.openFromHome();
    await lookupPage.lookup(customer);

    await expect(menu.logOutLink).toBeVisible();
  });
});

test.describe('PARA-15 AC2 Set D: details that match nobody are refused', () => {
  // Outcome "refused": wait for the error first, then check nothing leaked and the visitor is logged out.
  // All checks are soft: a missing error must not hide whether credentials were shown or the visitor was logged in.
  async function expectRefused({ lookupPage, menu }, customer) {
    await expect.soft(lookupPage.errorInMainContent, 'not-found error in the main content area').toBeVisible();
    await expect.soft(lookupPage.errorInMainContent, 'the error says the customer was not found').toContainText(NOT_FOUND_ERROR);
    await expect.soft(lookupPage.mainContent, 'username is not shown').not.toContainText(customer.username);
    await expect.soft(lookupPage.mainContent, 'password is not shown').not.toContainText(customer.password);
    await expect.soft(menu.logOutLink, 'visitor is logged out').not.toBeVisible();
  }

  test('TC-PARA-15-04 Unknown details are refused', async ({ lookupPage, menu, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);
    const unknown = generateCustomer();

    await lookupPage.openFromHome();
    await lookupPage.lookup(unknown);

    await expectRefused({ lookupPage, menu }, customer);
  });

  const WRONG_ROWS = [
    { id: 'TC-PARA-15-05', field: 'firstName' },
    { id: 'TC-PARA-15-06', field: 'lastName' },
    { id: 'TC-PARA-15-07', field: 'address' },
    { id: 'TC-PARA-15-08', field: 'city' },
    { id: 'TC-PARA-15-09', field: 'state' },
    { id: 'TC-PARA-15-10', field: 'zip' },
    { id: 'TC-PARA-15-11', field: 'ssn' },
  ];

  for (const { id, field } of WRONG_ROWS) {
    test(`${id} Wrong ${LABELS[field]} is refused`, async ({ lookupPage, menu, registerCustomer }) => {
      const customer = generateCustomer();
      await registerCustomer(customer);
      const details = { ...customer, [field]: generateWrongDetail(customer, field) };

      await lookupPage.openFromHome();
      await lookupPage.lookup(details);

      await expectRefused({ lookupPage, menu }, customer);
    });
  }
});

test.describe('PARA-15 AC3 Set F: error next to the empty field', () => {
  const EMPTY_ROWS = [
    { id: 'TC-PARA-15-20', field: 'firstName' },
    { id: 'TC-PARA-15-21', field: 'lastName' },
    { id: 'TC-PARA-15-22', field: 'address' },
    { id: 'TC-PARA-15-23', field: 'city' },
    { id: 'TC-PARA-15-24', field: 'state' },
    { id: 'TC-PARA-15-25', field: 'zip' },
    { id: 'TC-PARA-15-26', field: 'ssn' },
  ];

  for (const { id, field } of EMPTY_ROWS) {
    test(`${id} Empty ${LABELS[field]} shows a required error next to the ${LABELS[field]} field`, async ({ lookupPage, registerCustomer }) => {
      const customer = generateCustomer();
      await registerCustomer(customer);

      await lookupPage.openFromHome();
      await lookupPage.lookup(customer, { leaveEmpty: [field] });

      await expect(lookupPage.errorFor(field)).toContainText(REQUIRED_ERROR);
    });
  }

  test('TC-PARA-15-27 All 7 fields empty show a required error next to each field', async ({ lookupPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await lookupPage.openFromHome();
    await lookupPage.lookup(customer, { leaveEmpty: LOOKUP_FIELDS });

    // Soft, so one missing error does not hide the others.
    for (const field of LOOKUP_FIELDS) {
      await expect.soft(lookupPage.errorFor(field), `required error next to the ${LABELS[field]} field`).toContainText(REQUIRED_ERROR);
    }
  });
});
