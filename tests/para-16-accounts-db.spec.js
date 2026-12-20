// PARA-16 AC5: the accounts and balances on the page match the ACCOUNT table (D3, to the cent).
// Read-only: one SELECT per test through utils/db.js (D9). The data is read after money has moved.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { toCents } from '../utils/amount.js';
import { buildDs2 } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { findAccountBalancesByUsername } from '../utils/accounts-db.js';

const sorted = (list) => [...list].sort();

test.describe('PARA-16 AC5: three accounts (DS2) against the ACCOUNT table', () => {
  // Registration, two new accounts, three transfers and one database query (SqlTool can take up to 60 s).
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-16-12 The accounts on the page are the accounts in the ACCOUNT table', async ({ browser, baseURL, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();
    const pageNumbers = table.accounts.map((row) => row.number);

    const rows = await findAccountBalancesByUsername(customer.username);
    const tableNumbers = rows.map((row) => row.number);

    // Sorted lists are equal only if every number occurs as often on one side as on the other.
    expect.soft(pageNumbers, 'number of accounts on the page').toHaveLength(3);
    expect.soft(tableNumbers, 'number of accounts in the ACCOUNT table').toHaveLength(3);
    expect.soft(sorted(tableNumbers), 'account numbers in the ACCOUNT table and on the page, repeats counted').toEqual(sorted(pageNumbers));
  });

  test('TC-PARA-16-13 Each balance on the page matches the ACCOUNT table to the cent', async ({ browser, baseURL, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();
    expect(table.accounts, 'number of accounts on the page').toHaveLength(3);

    const rows = await findAccountBalancesByUsername(customer.username);

    for (const row of table.accounts) {
      const match = rows.filter((entry) => entry.number === row.number);
      expect.soft(match, `the ACCOUNT table has account ${row.number} once`).toHaveLength(1);
      expect.soft(toCents(row.balanceText), `balance in cents of account ${row.number} on the page`).toBe(match[0]?.balanceCents);
    }
  });
});
