// PARA-16 AC4: GET /customers/{customerId}/accounts returns the same accounts and balances as the page (D7).
// The page is read first, in the same test, for the same customer. The customerId comes from the login API
// response of the same customer (P7). Status code and format of the response are not asserted (Q11).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { toCents } from '../utils/amount.js';
import { buildDs2 } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { customerIdViaApi, accountsViaApi } from '../utils/accounts-api.js';

const sorted = (list) => [...list].sort();

// The accounts of the customer as the API returns them.
async function apiAccounts(request, customer) {
  const customerId = await customerIdViaApi(request, customer);
  return accountsViaApi(request, customerId);
}

test.describe('PARA-16 AC4: one account (DS1)', () => {
  test('TC-PARA-16-09 One account: API and page agree', async ({ request, homePage, menu, overviewPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();
    expect(table.accounts, 'number of account rows on the page').toHaveLength(1);
    const [row] = table.accounts;

    const accounts = await apiAccounts(request, customer);

    expect.soft(accounts, 'number of accounts in the response').toHaveLength(1);
    expect.soft(accounts[0]?.number, 'account number in the response').toBe(row.number);
    expect.soft(accounts[0]?.balanceCents, 'balance in cents in the response').toBe(toCents(row.balanceText));
  });
});

test.describe('PARA-16 AC4: three accounts (DS2)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-16-10 Several accounts: same accounts in the API and on the page', async ({ browser, baseURL, request, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();
    const pageNumbers = table.accounts.map((row) => row.number);

    const accounts = await apiAccounts(request, customer);
    const apiNumbers = accounts.map((account) => account.number);

    // Sorted lists are equal only if every number occurs as often on one side as on the other.
    expect.soft(pageNumbers, 'number of accounts on the page').toHaveLength(3);
    expect.soft(apiNumbers, 'number of accounts in the response').toHaveLength(3);
    expect.soft(sorted(apiNumbers), 'account numbers in the response and on the page, repeats counted').toEqual(sorted(pageNumbers));
  });

  test('TC-PARA-16-11 Several accounts: each balance in the API equals the page balance of the same account', async ({ browser, baseURL, request, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();
    expect(table.accounts, 'number of accounts on the page').toHaveLength(3);

    const accounts = await apiAccounts(request, customer);

    for (const row of table.accounts) {
      const match = accounts.filter((account) => account.number === row.number);
      expect.soft(match, `the response lists account ${row.number} once`).toHaveLength(1);
      expect.soft(match[0]?.balanceCents, `balance in cents of account ${row.number} in the response`).toBe(toCents(row.balanceText));
    }
  });
});
