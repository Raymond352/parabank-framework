// PARA-18 Open a checking or savings account, AC1 to AC3 (UI). Every test registers its own customer (D7).
// The opening under test is made by the test itself, never by runSetup. A problem while creating the data is
// reported as SETUP ERROR by the helpers, not as a result of the test.
// Expected results come from the acceptance criteria and the user decisions D1 to D7, N1 to N3
// (docs/test-plans/PARA-6.md). No fixed amount is expected anywhere (D1).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDs5, buildDsB } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { readAccounts, openThroughPage, readTypeShown, sorted, lossOf } from '../utils/open-account-flow.js';

const CONFIRMATION = 'Account Opened!';

// Opens an account through the page and waits for the result (or the error).
async function openOnly(openAccountPage, type, from) {
  await openThroughPage(openAccountPage, type, from);
  await expect(openAccountPage.outcome, 'the page shows a result or an error').toBeVisible();
}

// Same, and returns the number shown.
async function open(openAccountPage, type, from) {
  await openOnly(openAccountPage, type, from);
  return openAccountPage.shownNumber();
}

// The checks of AC1 for one opening (D4, R8), each reported on its own. The soft checks on the heading and the
// error section run before the number is read, so an error from the app fails fast and every check is reported.
// Returns the number shown.
async function expectConfirmation(openAccountPage, knownNumbers, label = '') {
  const prefix = label ? `${label}: ` : '';
  await expect.soft(openAccountPage.confirmation, `${prefix}the confirmation is visible`).toBeVisible();
  await expect.soft(openAccountPage.confirmation, `${prefix}the confirmation text, word for word`).toHaveText(CONFIRMATION);
  await expect.soft(openAccountPage.error, `${prefix}the error section is not visible`).not.toBeVisible();
  const number = await openAccountPage.shownNumber();
  expect.soft(number, `${prefix}a new account number is shown`).not.toBe('');
  expect.soft(knownNumbers, `${prefix}the number shown (${number}) is not one the customer had already`).not.toContain(number);
  return number;
}

test.describe('PARA-18 AC1: "Account Opened!" with the new account number', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-18-01 CHECKING opened from the first account shows "Account Opened!" and a new number', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    expect(before.numbers, 'before: exactly Account A').toEqual([ds.A.number]);

    await openOnly(openAccountPage, 'CHECKING', ds.A.number);
    await expectConfirmation(openAccountPage, before.numbers);
  });

  test('TC-PARA-18-02 SAVINGS opened from the first account shows "Account Opened!" and a new number', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    expect(before.numbers, 'before: exactly Account A').toEqual([ds.A.number]);

    await openOnly(openAccountPage, 'SAVINGS', ds.A.number);
    await expectConfirmation(openAccountPage, before.numbers);
  });

  test('TC-PARA-18-03 CHECKING opened from a second account shows "Account Opened!" and a new number', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    expect(sorted(before.numbers), 'before: exactly A and B').toEqual(sorted([ds.A.number, ds.B.number]));

    await openOnly(openAccountPage, 'CHECKING', ds.B.number);
    await expectConfirmation(openAccountPage, before.numbers);
  });

  test('TC-PARA-18-04 Two openings in a row each show a new number', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    await openOnly(openAccountPage, 'CHECKING', ds.A.number);
    const first = await expectConfirmation(openAccountPage, before.numbers, 'first opening');

    await openOnly(openAccountPage, 'SAVINGS', ds.A.number);
    const second = await expectConfirmation(openAccountPage, before.numbers, 'second opening');
    expect.soft(second, 'second opening: not the number of the first opening').not.toBe(first);
  });
});

test.describe('PARA-18 AC2: the new account in Accounts Overview', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-18-05 The new CHECKING account appears in Accounts Overview with a balance equal to the funding account\'s loss', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    const number = await open(openAccountPage, 'CHECKING', ds.A.number);
    const after = await readAccounts(pages.overviewPage);

    expect.soft(after.numbers.filter((n) => n === number), `Accounts Overview lists the new number ${number} once`).toHaveLength(1);
    expect.soft(after.balances[number], 'the new account has a balance greater than zero, in cents').toBeGreaterThan(0);
    expect.soft(before.numbers, 'the new number was not in the list before').not.toContain(number);
    expect.soft(after.balances[number], 'new balance equals what Account A lost, in cents').toBe(lossOf(before, after, ds.A.number));
  });

  test('TC-PARA-18-06 A SAVINGS account funded from a second account appears in Accounts Overview with a balance equal to the funding account\'s loss', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    const number = await open(openAccountPage, 'SAVINGS', ds.B.number);
    const after = await readAccounts(pages.overviewPage);

    expect.soft(after.numbers.filter((n) => n === number), `Accounts Overview lists the new number ${number} once`).toHaveLength(1);
    expect.soft(after.balances[number], 'the new account has a balance greater than zero, in cents').toBeGreaterThan(0);
    expect.soft(before.numbers, 'the new number was not in the list before (not A, not B)').not.toContain(number);
    expect.soft(after.balances[number], 'new balance equals what Account B lost, in cents').toBe(lossOf(before, after, ds.B.number));
  });

  test('TC-PARA-18-07 Exactly one account is added (user decision N2, 2026-12-20)', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    const number = await open(openAccountPage, 'SAVINGS', ds.A.number);
    const after = await readAccounts(pages.overviewPage);

    expect(sorted(after.numbers), 'the accounts after are the accounts before plus the new number, repeats counted').toEqual(sorted([...before.numbers, number]));
  });

  test('TC-PARA-18-08 The new accounts have the chosen types (user decision N3, 2026-12-20)', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    await logInToOverview(pages, customer);

    const checking = await open(openAccountPage, 'CHECKING', ds.A.number);
    const savings = await open(openAccountPage, 'SAVINGS', ds.A.number);
    await readAccounts(pages.overviewPage);
    const checkingType = await readTypeShown(pages, checking);
    await pages.overviewPage.open();
    const savingsType = await readTypeShown(pages, savings);

    expect.soft(checkingType, `type shown for ${checking} contains checking`).toContain('checking');
    expect.soft(checkingType, `type shown for ${checking} does not contain savings`).not.toContain('savings');
    expect.soft(savingsType, `type shown for ${savings} contains savings`).toContain('savings');
    expect.soft(savingsType, `type shown for ${savings} does not contain checking`).not.toContain('checking');
  });
});

test.describe('PARA-18 AC3: the funding account drops by the same amount', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-18-09 The first account drops by exactly the new account\'s balance', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    expect(before.balances[ds.A.number], 'SETUP ERROR: Account A has a balance above zero').toBeGreaterThan(0);

    const number = await open(openAccountPage, 'SAVINGS', ds.A.number);
    const after = await readAccounts(pages.overviewPage);
    const loss = lossOf(before, after, ds.A.number);

    expect.soft(loss, 'Account A dropped (loss in cents)').toBeGreaterThan(0);
    expect.soft(after.balances[number], `new balance equals the loss of Account A, in cents`).toBe(loss);
  });

  test('TC-PARA-18-10 A second account drops by exactly the new account\'s balance, and the first account does not', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    expect(before.balances[ds.A.number], 'SETUP ERROR: Account A has a balance above zero').toBeGreaterThan(0);
    expect(before.balances[ds.B.number], 'SETUP ERROR: Account B has a balance above zero').toBeGreaterThan(0);

    const number = await open(openAccountPage, 'CHECKING', ds.B.number);
    const after = await readAccounts(pages.overviewPage);
    const loss = lossOf(before, after, ds.B.number);

    expect.soft(loss, 'Account B dropped (loss in cents)').toBeGreaterThan(0);
    expect.soft(after.balances[number], 'new balance equals the loss of Account B, in cents').toBe(loss);
    // N1, user decision 2026-12-20
    expect.soft(after.balances[ds.A.number], 'Account A keeps its balance, in cents (N1)').toBe(before.balances[ds.A.number]);
  });

  test('TC-PARA-18-11 No other account of the customer changes (user decision N1, 2026-12-20)', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    await open(openAccountPage, 'CHECKING', ds.A.number);
    const after = await readAccounts(pages.overviewPage);

    expect(after.balances[ds.B.number], 'Account B keeps its balance, in cents').toBe(before.balances[ds.B.number]);
  });
});
