// PARA-18 AC5 (DB): a new ACCOUNT row and matching TRANSACTION rows exist. Read-only: SELECT only, through utils/db.js.
// The opening is made through the page, in the test, never in setup (D7). "Matching TRANSACTION rows" means exactly
// one credit in the new account and one debit in the funding account, for the same amount (D2). The amount is read
// from the page, never fixed (D1). Every test registers its own customer.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDsB } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { readAccounts, openThroughPage, sorted } from '../utils/open-account-flow.js';
import { findAccountBalancesByUsername, countAccountsById } from '../utils/accounts-db.js';
import { findTransactionsByUsername } from '../utils/transactions-db.js';

// Opens the account through the page and returns the number shown.
async function open(openAccountPage, type, from) {
  await openThroughPage(openAccountPage, type, from);
  await expect(openAccountPage.outcome, 'the page shows a result or an error').toBeVisible();
  return openAccountPage.shownNumber();
}

const newRowsOf = (rowsBefore, rowsAfter) => {
  const known = new Set(rowsBefore.map((row) => row.id));
  return rowsAfter.filter((row) => !known.has(row.id));
};

test.describe('PARA-18 AC5: ACCOUNT and TRANSACTION rows', () => {
  // Registration, setup, the page, and up to three queries (SqlTool can take up to 60 s each).
  test.describe.configure({ timeout: 240_000 });

  test('TC-PARA-18-16 A new ACCOUNT row exists for the shown number, with the shown balance', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    const number = await open(openAccountPage, 'SAVINGS', ds.B.number);
    const after = await readAccounts(pages.overviewPage);
    const rows = await findAccountBalancesByUsername(customer.username);
    const inTable = await countAccountsById(number);

    expect.soft(inTable, `the ACCOUNT table has exactly one row with ID ${number}`).toBe(1);
    expect.soft(before.numbers, 'the number was not in the list before, so the row is new').not.toContain(number);
    const mine = rows.filter((row) => row.number === number);
    expect.soft(mine, `the row ${number} belongs to the customer (returned for the username)`).toHaveLength(1);
    expect.soft(mine[0]?.balanceCents, 'the row balance equals the balance on Accounts Overview, in cents').toBe(after.balances[number]);
  });

  test('TC-PARA-18-17 The new TRANSACTION rows are one credit in the new account and one debit in the funding account, for the same amount', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    await readAccounts(pages.overviewPage);
    const rowsBefore = await findTransactionsByUsername(customer.username);

    const number = await open(openAccountPage, 'CHECKING', ds.B.number);
    const after = await readAccounts(pages.overviewPage);
    const rowsAfter = await findTransactionsByUsername(customer.username);
    const added = newRowsOf(rowsBefore, rowsAfter);
    const inNew = added.filter((row) => row.accountId === number);
    const inB = added.filter((row) => row.accountId === ds.B.number);
    const newBalance = after.balances[number];

    expect.soft(inNew.map((row) => row.kind), 'new rows in the new account: exactly one, a credit').toEqual(['Credit']);
    expect.soft(inB.map((row) => row.kind), 'new rows in Account B: exactly one, a debit').toEqual(['Debit']);
    expect.soft(inNew[0]?.amountCents, 'the credit amount equals the new balance on the page, in cents').toBe(newBalance);
    expect.soft(inB[0]?.amountCents, 'the debit amount equals the new balance on the page, in cents').toBe(newBalance);
  });

  test('TC-PARA-18-18 The opening adds no other ACCOUNT or TRANSACTION row (named checks, user decisions N1 and N2, 2026-12-20)', async ({ browser, baseURL, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    const rowsBefore = await findTransactionsByUsername(customer.username);

    const number = await open(openAccountPage, 'SAVINGS', ds.A.number);
    await readAccounts(pages.overviewPage);
    const accountRows = await findAccountBalancesByUsername(customer.username);
    const rowsAfter = await findTransactionsByUsername(customer.username);
    const added = newRowsOf(rowsBefore, rowsAfter);

    // N2
    expect.soft(sorted(accountRows.map((row) => row.number)), 'ACCOUNT rows after are the numbers before plus the new one, repeats counted (N2)').toEqual(sorted([...before.numbers, number]));
    // N1
    expect.soft(added.filter((row) => row.accountId === ds.B.number), 'no new TRANSACTION row belongs to Account B (N1)').toHaveLength(0);
    expect.soft(added.filter((row) => row.accountId !== number && row.accountId !== ds.A.number), 'no new TRANSACTION row belongs to an account other than the new one and Account A (N1)').toHaveLength(0);
  });
});
