// PARA-20 AC1 to AC3 (UI): invalid transfers are refused. Every test registers its own customer with three accounts
// A, B and C (DS-T3) and no setup transfer (D15): the attempt under test is made by the test itself, through the page.
// One invalid attempt per test. Expected results come from the acceptance criteria and the user decisions D4 to D8,
// D16, N2, N3, N7, N8 (docs/test-plans/PARA-7.md). Refused (D4, N2) = (a) "Transfer Complete!" is not visible,
// (b) an error is visible (wording not asserted), (c) no balance changed on A, B or C (D5, D16).
// If the app carries out an invalid transfer, the checks fail and stay failing (D8): they are never weakened.
// P3: both lists offer every account, so the same account can be picked in both (the N8 branch does not apply).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDsT3 } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { readAccounts } from '../utils/open-account-flow.js';
import { makeTransfer, amountText, changedAccounts } from '../utils/transfer-flow.js';

const CONFIRMATION = 'Transfer Complete!';

// Registers a DS-T3 customer, logs in and reads "before". Returns { ds, before }.
async function start(browser, baseURL, pages) {
  const customer = generateCustomer();
  const ds = await buildDsT3(browser, baseURL, customer);
  await logInToOverview(pages, customer);
  const before = await readAccounts(pages.overviewPage);
  return { ds, before };
}

// The three checks of a refusal, each reported on its own (D4, N2, D5, D16).
async function expectRefused(page, transferPage, overviewPage, before) {
  // Evidence only, no check: the page the customer sees right after the submit, before Accounts Overview is opened.
  await test.info().attach('after-submit', { body: await page.screenshot(), contentType: 'image/png' });
  await expect.soft(page.getByText(CONFIRMATION), 'check a: "Transfer Complete!" is not visible').not.toBeVisible();
  await expect.soft(transferPage.error.or(transferPage.fieldError).filter({ visible: true }), 'check b: an error is visible, in the error section or at the field (wording not asserted)').toBeVisible();
  const after = await readAccounts(overviewPage);
  expect.soft(changedAccounts(before, after), 'check c: no balance of A, B or C changed (before, after, in cents)').toEqual([]);
}

test.describe('PARA-20 AC1: empty, zero, negative or non-numeric amount is refused', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-20-01 An empty amount is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '', ds.A.number, ds.B.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });

  test('TC-PARA-20-02 The amount "0" is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '0', ds.A.number, ds.B.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });

  test('TC-PARA-20-03 The amount "0.00" is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '0.00', ds.B.number, ds.C.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });

  test('TC-PARA-20-04 The amount "-0.01" is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '-0.01', ds.A.number, ds.B.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });

  test('TC-PARA-20-05 The amount "-25.50" is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '-25.50', ds.B.number, ds.C.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });

  // N3: the text is typed and submitted like a customer would; P7: the field is a plain text input and holds it.
  test('TC-PARA-20-06 A non-numeric amount is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, 'abc', ds.A.number, ds.C.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });
});

test.describe('PARA-20 AC2: an amount larger than the source balance is refused', () => {
  test.describe.configure({ timeout: 90_000 });

  // N7: the balance is the one read on Accounts Overview just before the attempt. D6: one cent over.
  test('TC-PARA-20-07 An amount one cent over the first account\'s balance is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    const balance = before.balances[ds.A.number];
    if (!(balance > 0)) throw new Error(`SETUP ERROR: A's balance is ${balance}, it must be greater than zero.`);

    await makeTransfer(transferPage, amountText(balance + 1), ds.A.number, ds.B.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });

  test('TC-PARA-20-08 An amount one cent over the balance of an account that is not the first is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    const balance = before.balances[ds.B.number];
    if (!(balance > 0)) throw new Error(`SETUP ERROR: B's balance is ${balance}, it must be greater than zero.`);
    if (!(before.balances[ds.A.number] > balance)) throw new Error('SETUP ERROR: A\'s balance is not above B\'s, the case does not discriminate.');

    await makeTransfer(transferPage, amountText(balance + 1), ds.B.number, ds.C.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });
});

test.describe('PARA-20 AC3: the same account as source and destination is refused', () => {
  test.describe.configure({ timeout: 90_000 });

  // P3: the same account can be picked in both lists and submitted, so the normal refusal rule applies (D7), not N8.
  test('TC-PARA-20-09 A transfer from the first account to itself is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '15.20', ds.A.number, ds.A.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });

  test('TC-PARA-20-10 A transfer from an account that is not the first to itself is refused', async ({ browser, baseURL, page, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '4.75', ds.B.number, ds.B.number);

    await expectRefused(page, transferPage, pages.overviewPage, before);
  });
});
