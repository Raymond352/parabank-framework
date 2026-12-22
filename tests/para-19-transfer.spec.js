// PARA-19 AC1 to AC3 (UI): transfer money between my accounts. Every test registers its own customer with three
// accounts A, B and C (DS-T3) and no setup transfer (D15, R9): the transfer under test is made by the test itself,
// through the page. A problem while creating the data is reported as SETUP ERROR by the helpers.
// Expected results come from the acceptance criteria and the user decisions D1 to D17, N1 (docs/test-plans/PARA-7.md).
// No fixed balance is expected anywhere: balances are read before the transfer. No date is asserted (D10).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDsT3 } from '../utils/accounts-setup.js';
import { logInToOverview, openActivity } from '../utils/session.js';
import { readAccounts, lossOf } from '../utils/open-account-flow.js';
import { makeTransfer, gainOf, amountText, readShownAmount } from '../utils/transfer-flow.js';
import { parseRows } from '../utils/activity-list.js';

const CONFIRMATION = 'Transfer Complete!';
const SENT = 'Funds Transfer Sent';
const RECEIVED = 'Funds Transfer Received';

// Registers a DS-T3 customer, logs in and reads "before". Returns { ds, before }.
async function start(browser, baseURL, pages) {
  const customer = generateCustomer();
  const ds = await buildDsT3(browser, baseURL, customer);
  await logInToOverview(pages, customer);
  const before = await readAccounts(pages.overviewPage);
  return { ds, before };
}

// The checks of AC1 that every confirmation has, each reported on its own (D2, R5).
async function expectConfirmation(transferPage) {
  await expect.soft(transferPage.resultTitle, 'the confirmation is visible').toBeVisible();
  await expect.soft(transferPage.resultTitle, 'the confirmation text, word for word').toHaveText(CONFIRMATION);
  await expect.soft(transferPage.error, 'the error section is not visible').not.toBeVisible();
}

test.describe('PARA-19 AC1: "Transfer Complete!" with the amount and both account numbers', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-19-01 A transfer of an amount with two decimals from the first account shows "Transfer Complete!"', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '25.50', ds.A.number, ds.B.number);

    await expectConfirmation(transferPage);
  });

  test('TC-PARA-19-02 The confirmation shows the amount and both account numbers', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '25.50', ds.A.number, ds.B.number);

    await expect.soft(transferPage.result, 'the confirmation is visible').toBeVisible();
    expect.soft(await readShownAmount(transferPage), 'the amount shown, in cents, equals the amount typed').toBe(2550);
    await expect.soft(transferPage.result, 'the source number is shown inside the confirmation').toContainText(ds.A.number);
    await expect.soft(transferPage.result, 'the destination number is shown inside the confirmation').toContainText(ds.B.number);
    // N1, user decision 2026-12-20. P1: the page labels the roles ("from account #..." and "to account #..."), so they are asserted.
    await expect.soft(transferPage.fromResult, 'the source number is shown as the "from" number (N1)').toHaveText(ds.A.number);
    await expect.soft(transferPage.toResult, 'the destination number is shown as the "to" number (N1)').toHaveText(ds.B.number);
  });

  test('TC-PARA-19-03 A transfer from a source that is not the first account shows "Transfer Complete!" with the amount and both numbers', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    expect(before.balances[ds.B.number], 'SETUP ERROR: Account B holds at least the amount').toBeGreaterThanOrEqual(1050);

    await makeTransfer(transferPage, '10.5', ds.B.number, ds.C.number);

    await expectConfirmation(transferPage);
    expect.soft(await readShownAmount(transferPage), 'the amount shown, in cents, equals the amount typed').toBe(1050);
    await expect.soft(transferPage.result, 'B is shown inside the confirmation').toContainText(ds.B.number);
    await expect.soft(transferPage.result, 'C is shown inside the confirmation').toContainText(ds.C.number);
  });

  test('TC-PARA-19-04 The smallest valid amount, 0.01, shows "Transfer Complete!"', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds } = await start(browser, baseURL, pages);

    await makeTransfer(transferPage, '0.01', ds.B.number, ds.A.number);

    await expectConfirmation(transferPage);
    expect.soft(await readShownAmount(transferPage), 'the amount shown, in cents, equals the amount typed').toBe(1);
  });

  test('TC-PARA-19-05 An amount of one cent below the source balance shows "Transfer Complete!"', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    expect(before.balances[ds.A.number], 'SETUP ERROR: Account A holds more than 0.01').toBeGreaterThan(1);
    const cents = before.balances[ds.A.number] - 1;

    await makeTransfer(transferPage, amountText(cents), ds.A.number, ds.C.number);

    await expectConfirmation(transferPage);
    expect.soft(await readShownAmount(transferPage), 'the amount shown, in cents, equals the computed amount').toBe(cents);
  });
});

test.describe('PARA-19 AC2: the balances change by the amount', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-19-06 The source balance decreases by exactly the amount (first account)', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    await makeTransfer(transferPage, '25.50', ds.A.number, ds.B.number);
    const after = await readAccounts(pages.overviewPage);

    expect(lossOf(before, after, ds.A.number), 'the source dropped by the amount, in cents').toBe(2550);
  });

  test('TC-PARA-19-07 The destination balance increases by exactly the amount (first account as source)', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    await makeTransfer(transferPage, '12.34', ds.A.number, ds.B.number);
    const after = await readAccounts(pages.overviewPage);

    expect(gainOf(before, after, ds.B.number), 'the destination rose by the amount, in cents').toBe(1234);
  });

  test('TC-PARA-19-08 Source and destination both change by the amount when the source is not the first account', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    await makeTransfer(transferPage, '20.75', ds.B.number, ds.C.number);
    const after = await readAccounts(pages.overviewPage);

    const dropB = lossOf(before, after, ds.B.number);
    const riseC = gainOf(before, after, ds.C.number);
    expect.soft(dropB, 'B dropped by the amount, in cents').toBe(2075);
    expect.soft(riseC, 'C rose by the amount, in cents').toBe(2075);
    expect.soft(dropB, 'the two changes are equal').toBe(riseC);
  });

  test('TC-PARA-19-09 A transfer of one cent changes both balances by exactly one cent', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    await makeTransfer(transferPage, '0.01', ds.C.number, ds.A.number);
    const after = await readAccounts(pages.overviewPage);

    expect.soft(lossOf(before, after, ds.C.number), 'C dropped by one cent').toBe(1);
    expect.soft(gainOf(before, after, ds.A.number), 'A rose by one cent').toBe(1);
  });

  test('TC-PARA-19-10 The third account keeps its balance after a transfer (user decision D16)', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    await makeTransfer(transferPage, '7', ds.A.number, ds.B.number);
    const after = await readAccounts(pages.overviewPage);

    // D16, user decision 2026-12-20
    expect.soft(after.balances[ds.C.number], 'C keeps its balance, in cents (D16)').toBe(before.balances[ds.C.number]);
    expect.soft(gainOf(before, after, ds.B.number), 'B rose by 7, a whole-number amount, in cents').toBe(700);
    expect.soft(lossOf(before, after, ds.A.number), 'A dropped by 7, in cents').toBe(700);
  });
});

// AC3: the activity list of one account, month and type "All", as { description, debitCents, creditCents } rows.
async function readActivityRows(pages, number) {
  await pages.overviewPage.open();
  await openActivity(pages, number);
  await pages.activityPage.filter('All', 'All');
  return parseRows(await pages.activityPage.readRows());
}

// How many rows have this description and pass `test` (no date is read, D10).
const countRows = (rows, description, test = () => true) => rows.filter((row) => row.description === description && test(row)).length;

// Reads the activity lists of both accounts, makes the transfer, reads them again. Returns { sBefore, sAfter, tBefore, tAfter }.
async function transferAndReadActivity(pages, transferPage, amount, from, to) {
  const sBefore = await readActivityRows(pages, from);
  const tBefore = await readActivityRows(pages, to);
  await makeTransfer(transferPage, amount, from, to);
  const sAfter = await readActivityRows(pages, from);
  const tAfter = await readActivityRows(pages, to);
  return { sBefore, sAfter, tBefore, tAfter };
}

test.describe('PARA-19 AC3: each account shows a new transaction', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-19-11 The source shows a new "Funds Transfer Sent" row with the amount under Debit', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds } = await start(browser, baseURL, pages);
    const { sBefore, sAfter } = await transferAndReadActivity(pages, transferPage, '31.25', ds.A.number, ds.B.number);

    const rows = (rowsOf, test) => countRows(rowsOf, SENT, test);
    expect.soft(rows(sAfter) - rows(sBefore), 'one more "Funds Transfer Sent" row in the source').toBe(1);
    expect.soft(rows(sAfter, (r) => r.debitCents === 3125) - rows(sBefore, (r) => r.debitCents === 3125), 'one more such row shows 31.25 under Debit, in cents').toBe(1);
    expect.soft(rows(sAfter, (r) => r.creditCents !== null) - rows(sBefore, (r) => r.creditCents !== null), 'no such row shows an amount under Credit').toBe(0);
  });

  test('TC-PARA-19-12 The destination shows a new "Funds Transfer Received" row with the amount under Credit', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds } = await start(browser, baseURL, pages);
    const { tBefore, tAfter } = await transferAndReadActivity(pages, transferPage, '31.25', ds.A.number, ds.B.number);

    const rows = (rowsOf, test) => countRows(rowsOf, RECEIVED, test);
    expect.soft(rows(tAfter) - rows(tBefore), 'one more "Funds Transfer Received" row in the destination').toBe(1);
    expect.soft(rows(tAfter, (r) => r.creditCents === 3125) - rows(tBefore, (r) => r.creditCents === 3125), 'one more such row shows 31.25 under Credit, in cents').toBe(1);
    expect.soft(rows(tAfter, (r) => r.debitCents !== null) - rows(tBefore, (r) => r.debitCents !== null), 'no such row shows an amount under Debit').toBe(0);
  });

  test('TC-PARA-19-13 Both rows appear when the source is not the first account', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds } = await start(browser, baseURL, pages);
    const { sBefore, sAfter, tBefore, tAfter } = await transferAndReadActivity(pages, transferPage, '14.40', ds.B.number, ds.C.number);

    const sent = (rowsOf) => countRows(rowsOf, SENT, (r) => r.debitCents === 1440);
    const received = (rowsOf) => countRows(rowsOf, RECEIVED, (r) => r.creditCents === 1440);
    expect.soft(sent(sAfter) - sent(sBefore), 'B shows one new "Funds Transfer Sent" row with 14.40 under Debit').toBe(1);
    expect.soft(received(tAfter) - received(tBefore), 'C shows one new "Funds Transfer Received" row with 14.40 under Credit').toBe(1);
  });

  test('TC-PARA-19-14 The descriptions are not swapped', async ({ browser, baseURL, pages, transferPage }) => {
    const { ds } = await start(browser, baseURL, pages);
    const sBefore = await readActivityRows(pages, ds.B.number);
    const tBefore = await readActivityRows(pages, ds.A.number);
    await makeTransfer(transferPage, '9.99', ds.B.number, ds.A.number);
    // Check (1) is made while the result is still on the page, before the activity lists are opened.
    await expect.soft(transferPage.resultTitle, '(1) the confirmation is visible in the result section').toBeVisible();
    await expect.soft(transferPage.resultTitle, '(1) the confirmation text, word for word').toHaveText(CONFIRMATION);
    const sAfter = await readActivityRows(pages, ds.B.number);
    const tAfter = await readActivityRows(pages, ds.A.number);

    const delta = (before, after, description, test) => countRows(after, description, test) - countRows(before, description, test);
    expect.soft(delta(sBefore, sAfter, RECEIVED), '(2) the source has no new "Funds Transfer Received" row').toBe(0);
    expect.soft(sAfter.filter((r) => r.creditCents === 999).length - sBefore.filter((r) => r.creditCents === 999).length, '(2) the source has no new 9.99 under Credit').toBe(0);
    expect.soft(delta(tBefore, tAfter, SENT), '(3) the destination has no new "Funds Transfer Sent" row').toBe(0);
    expect.soft(tAfter.filter((r) => r.debitCents === 999).length - tBefore.filter((r) => r.debitCents === 999).length, '(3) the destination has no new 9.99 under Debit').toBe(0);
  });
});
