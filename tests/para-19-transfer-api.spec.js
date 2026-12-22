// PARA-19 AC4 (API): POST /transfer?fromAccountId&toAccountId&amount moves the money. Per D11 no status code is
// asserted: the call counts as successful when the balances on Accounts Overview change by the amount (and, for
// TC-PARA-19-17, the two TRANSACTION rows of D12 exist). Every test registers its own customer with DS-T3 and no setup
// transfer (D15): the transfer under test is the API call itself. The database is read-only (SELECT only).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDsT3 } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { readAccounts, lossOf } from '../utils/open-account-flow.js';
import { gainOf, newRowsOf } from '../utils/transfer-flow.js';
import { transferViaApi } from '../utils/transfer-api.js';
import { findTransactionsByUsername } from '../utils/transactions-db.js';

test.describe('PARA-19 AC4: POST transfer', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-19-15 POST transfer from the first account moves the amount', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDsT3(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    await transferViaApi(request, ds.A.number, ds.B.number, '17.25');
    const after = await readAccounts(pages.overviewPage);

    expect.soft(lossOf(before, after, ds.A.number), 'A dropped by the amount, in cents').toBe(1725);
    expect.soft(gainOf(before, after, ds.B.number), 'B rose by the amount, in cents').toBe(1725);
  });

  test('TC-PARA-19-16 POST transfer from an account that is not the first moves the amount, and the other account is unchanged', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDsT3(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);

    await transferViaApi(request, ds.B.number, ds.C.number, '5.05');
    const after = await readAccounts(pages.overviewPage);

    expect.soft(lossOf(before, after, ds.B.number), 'B dropped by the amount, in cents').toBe(505);
    expect.soft(gainOf(before, after, ds.C.number), 'C rose by the amount, in cents').toBe(505);
    // D16, user decision 2026-12-20
    expect.soft(after.balances[ds.A.number], 'A keeps its balance, in cents (D16)').toBe(before.balances[ds.A.number]);
  });
});

test.describe('PARA-19 AC4: POST transfer, TRANSACTION rows', () => {
  // Registration, setup, the page, and two queries (SqlTool can take up to 60 s each).
  test.describe.configure({ timeout: 240_000 });

  test('TC-PARA-19-17 POST transfer creates exactly one Debit in the source and one Credit in the destination', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDsT3(browser, baseURL, customer);
    await logInToOverview(pages, customer);
    await readAccounts(pages.overviewPage);
    const rowsBefore = await findTransactionsByUsername(customer.username);

    await transferViaApi(request, ds.C.number, ds.A.number, '8.60');
    const rowsAfter = await findTransactionsByUsername(customer.username);
    const added = newRowsOf(rowsBefore, rowsAfter);
    const inC = added.filter((row) => row.accountId === ds.C.number);
    const inA = added.filter((row) => row.accountId === ds.A.number);

    // D12, user decision 2026-12-20
    expect.soft(inC.map((row) => row.kind), 'new rows in C: exactly one, a Debit').toEqual(['Debit']);
    expect.soft(inA.map((row) => row.kind), 'new rows in A: exactly one, a Credit').toEqual(['Credit']);
    expect.soft(added.map((row) => row.amountCents), 'the two new rows are all the new rows, each for the amount, in cents').toEqual([860, 860]);
  });
});
