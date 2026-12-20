// PARA-16 View accounts overview, AC1 to AC3 (UI). Every test registers its own customer (D1).
// A problem while creating the data is reported as SETUP ERROR by the helpers, not as a result of the test.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { toCents } from '../utils/amount.js';
import { buildDs2, buildDs6 } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';

// overviewPage.readTable() returns the account rows (number, balance and available amount as text), the Total
// as text, and the rows that are neither an account row nor the Total row (V1).
const numbersOf = (table) => table.accounts.map((row) => row.number);
const sorted = (list) => [...list].sort();

test.describe('PARA-16 AC1 and AC2: a customer with one account (DS1)', () => {
  test('TC-PARA-16-01 A customer with one account sees exactly one account', async ({ homePage, menu, overviewPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();

    expect.soft(table.accounts, 'number of account rows').toHaveLength(1);
    expect.soft(table.unclassified, 'rows that are neither an account row nor the Total row (V1)').toEqual([]);
  });

  test('TC-PARA-16-02 The account row shows number, balance and available amount', async ({ homePage, menu, overviewPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();

    expect(table.accounts, 'number of account rows').toHaveLength(1);
    const [row] = table.accounts;
    expect.soft(row.number.trim(), 'account number is not empty').not.toBe('');
    expect.soft(() => toCents(row.balanceText), `balance "${row.balanceText}" can be read as an amount`).not.toThrow();
    expect.soft(() => toCents(row.availableText), `available amount "${row.availableText}" can be read as an amount`).not.toThrow();
  });

  test('TC-PARA-16-06 Total equals the balance when there is one account', async ({ homePage, menu, overviewPage, registerCustomer }) => {
    const customer = generateCustomer();
    await registerCustomer(customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();

    expect(table.accounts, 'number of account rows').toHaveLength(1);
    expect(toCents(table.totalText), 'Total in cents').toBe(toCents(table.accounts[0].balanceText));
  });
});

test.describe('PARA-16 AC1 to AC3: a customer with three accounts (DS2)', () => {
  // Registration, two new accounts and three transfers, one customer per test.
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-16-03 A customer with several accounts sees exactly their accounts', async ({ browser, baseURL, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();

    expect.soft(table.accounts, 'number of account rows').toHaveLength(3);
    expect.soft(sorted(numbersOf(table)), 'account numbers on the page: A, S and K, each once').toEqual(sorted([ds.A.number, ds.S.number, ds.K.number]));
    expect.soft(table.unclassified, 'rows that are neither an account row nor the Total row (V1)').toEqual([]);
  });

  test('TC-PARA-16-04 Available amount equals balance on every row', async ({ browser, baseURL, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();

    expect(table.accounts, 'number of account rows').toHaveLength(3);
    for (const row of table.accounts) {
      expect.soft(toCents(row.availableText), `available amount in cents of account ${row.number}`).toBe(toCents(row.balanceText));
    }
  });

  test('TC-PARA-16-07 Total equals the sum of the balances of several accounts', async ({ browser, baseURL, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();

    expect(table.accounts, 'number of account rows').toHaveLength(3);
    const sum = table.accounts.reduce((total, row) => total + toCents(row.balanceText), 0);
    expect(toCents(table.totalText), 'Total in cents').toBe(sum);
  });

  test('TC-PARA-16-08 Each account number opens the activity page of that account', async ({ browser, baseURL, homePage, menu, overviewPage, activityPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs2(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const numbers = numbersOf(await overviewPage.readTable());
    expect(sorted(numbers), 'account numbers on the page').toEqual(sorted([ds.A.number, ds.S.number, ds.K.number]));

    for (const number of numbers) {
      await overviewPage.open();
      await overviewPage.accountLink(number).click();
      await expect.soft(activityPage.accountDetails, `account details are shown after clicking ${number}`).toBeVisible();
      await expect.soft(activityPage.accountActivity, `transaction filter is shown after clicking ${number}`).toBeVisible();
      await expect.soft(activityPage.accountNumber, `the page opened by account ${number} shows that account`).toHaveText(number);
    }
  });
});

test.describe('PARA-16 AC1: an account with a balance of exactly zero (DS6)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-16-05 An account emptied to exactly zero shows zero balance and zero available amount', async ({ browser, baseURL, homePage, menu, overviewPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs6(browser, baseURL, customer);

    await logInToOverview({ homePage, menu, overviewPage }, customer);
    const table = await overviewPage.readTable();

    const row = table.accounts.find((account) => account.number === ds.W.number);
    expect(row, `the overview lists account W (${ds.W.number})`).toBeDefined();
    expect.soft(toCents(row.balanceText), 'balance of W in cents').toBe(0);
    expect.soft(toCents(row.availableText), 'available amount of W in cents').toBe(0);
  });
});
