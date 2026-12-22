// PARA-19 AC5 (DB): both ACCOUNT balances and two new TRANSACTION rows match. Read-only: SELECT only, through
// utils/db.js. The transfer is made through the page, in the test, never in setup (D14, D15). "Match" means exactly
// two new TRANSACTION rows, one Debit in the source and one Credit in the destination, each for the amount, and both
// ACCOUNT balances equal to Accounts Overview to the cent (D12). Every test registers its own customer with DS-T3.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDsT3 } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { readAccounts } from '../utils/open-account-flow.js';
import { makeTransfer, newRowsOf } from '../utils/transfer-flow.js';
import { findAccountBalancesByUsername } from '../utils/accounts-db.js';
import { findTransactionsByUsername } from '../utils/transactions-db.js';

test.describe('PARA-19 AC5: ACCOUNT and TRANSACTION rows', () => {
  // Registration, setup, the page, and up to three queries (SqlTool can take up to 60 s each).
  test.describe.configure({ timeout: 240_000 });

  test('TC-PARA-19-18 The transfer adds one Debit in the source and one Credit in the destination, each for the amount', async ({ browser, baseURL, pages, transferPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsT3(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    await readAccounts(pages.overviewPage);
    const rowsBefore = await findTransactionsByUsername(customer.username);

    await makeTransfer(transferPage, '26.40', ds.A.number, ds.B.number);
    await readAccounts(pages.overviewPage);
    const added = newRowsOf(rowsBefore, await findTransactionsByUsername(customer.username));
    const inA = added.filter((row) => row.accountId === ds.A.number);
    const inB = added.filter((row) => row.accountId === ds.B.number);

    // D12, user decision 2026-12-20
    expect.soft(inA.map((row) => row.kind), 'new rows in A: exactly one, a Debit').toEqual(['Debit']);
    expect.soft(inB.map((row) => row.kind), 'new rows in B: exactly one, a Credit').toEqual(['Credit']);
    expect.soft(added, 'the two new rows are all the new rows (nothing in C, nothing else)').toHaveLength(2);
    expect.soft(added.map((row) => row.amountCents), 'each new row has the amount, in cents').toEqual([2640, 2640]);
  });

  test('TC-PARA-19-19 Both ACCOUNT balances equal Accounts Overview after a transfer from an account that is not the first', async ({ browser, baseURL, pages, transferPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsT3(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    await makeTransfer(transferPage, '13.15', ds.B.number, ds.C.number);
    const after = await readAccounts(pages.overviewPage);
    const rows = await findAccountBalancesByUsername(customer.username);
    const balanceOf = (number) => rows.find((row) => row.number === number)?.balanceCents;

    // D12, user decision 2026-12-20
    expect.soft(balanceOf(ds.B.number), 'the ACCOUNT balance of B equals the overview, in cents').toBe(after.balances[ds.B.number]);
    expect.soft(balanceOf(ds.C.number), 'the ACCOUNT balance of C equals the overview, in cents').toBe(after.balances[ds.C.number]);
    expect.soft(before.balances[ds.B.number] - balanceOf(ds.B.number), 'B\'s ACCOUNT balance is lower than before by the amount, in cents').toBe(1315);
    expect.soft(balanceOf(ds.C.number) - before.balances[ds.C.number], 'C\'s ACCOUNT balance is higher than before by the amount, in cents').toBe(1315);
  });

  test('TC-PARA-19-20 The ACCOUNT balance of the third account is unchanged after a transfer (user decision D16)', async ({ browser, baseURL, pages, transferPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsT3(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    await makeTransfer(transferPage, '6.30', ds.A.number, ds.B.number);
    const after = await readAccounts(pages.overviewPage);
    const rows = await findAccountBalancesByUsername(customer.username);
    const balanceC = rows.find((row) => row.number === ds.C.number)?.balanceCents;

    // D16, user decision 2026-12-20
    expect.soft(balanceC, 'the ACCOUNT balance of C equals its balance before, from the page, in cents').toBe(before.balances[ds.C.number]);
    expect.soft(balanceC, 'the ACCOUNT balance of C equals its balance after, from the page, in cents').toBe(after.balances[ds.C.number]);
  });
});
