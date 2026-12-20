// PARA-17 AC6: GET /accounts/{accountId}/transactions returns the same transactions as the page lists (D7).
// The page is read first, in the same test. accountId is the account number on the page (P7).
// Status code and format of the response are not asserted (Q11).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { toCents } from '../utils/amount.js';
import { buildDs3, buildDs5 } from '../utils/accounts-setup.js';
import { logInToOverview, openActivity } from '../utils/session.js';
import { transactionsViaApi } from '../utils/transactions-api.js';
import { parseRows, dayOfDate } from '../utils/activity-list.js';

// One entry per transaction as { cents, kind, description, day }, for the page and for the response alike.
const fromPage = (rows) =>
  rows.map((row) => ({
    cents: row.creditCents ?? row.debitCents,
    kind: row.creditCents !== null ? 'Credit' : 'Debit',
    description: row.description,
    day: dayOfDate(row.date),
  }));

// Lists are compared as sorted lists of text, so a value that occurs twice must occur twice on the other side.
const list = (items, pick) => items.map(pick).sort();

test.describe('PARA-17 AC6: transactions API against the page', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-17-22 The API returns the same transactions as the page lists', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDs3(browser, baseURL, customer);
    const { activityPage } = pages;

    await logInToOverview(pages, customer);
    await openActivity(pages, ds.T.number);
    await activityPage.filter('All', 'All');
    const page = fromPage(parseRows(await activityPage.readRows()));
    const api = await transactionsViaApi(request, ds.T.number);

    const x = toCents(ds.X);
    const y = toCents(ds.Y);
    const has = (items, cents, kind) => items.some((item) => item.cents === cents && item.kind === kind);

    expect.soft(api.length, 'number of transactions in the response equals the number of rows on the page').toBe(page.length);
    expect.soft(has(page, x, 'Credit') && has(page, y, 'Debit'), `the page holds the credit ${ds.X} and the debit ${ds.Y}`).toBe(true);
    expect.soft(has(api, x, 'Credit') && has(api, y, 'Debit'), `the response holds the credit ${ds.X} and the debit ${ds.Y}`).toBe(true);
    expect.soft(list(api, (t) => t.cents), 'amounts in cents, response against page').toEqual(list(page, (t) => t.cents));
    expect.soft(list(api, (t) => `${t.cents}|${t.kind}`), 'amount and credit or debit, response against page').toEqual(list(page, (t) => `${t.cents}|${t.kind}`));
    expect.soft(api.filter((t) => t.description === ''), 'no description in the response is empty').toEqual([]);
    expect.soft(list(api, (t) => `${t.cents}|${t.kind}|${t.description}`), 'amount, credit or debit and description, response against page').toEqual(
      list(page, (t) => `${t.cents}|${t.kind}|${t.description}`),
    );
    expect.soft(list(api, (t) => `${t.cents}|${t.kind}|${t.day}`), 'amount, credit or debit and calendar day, response against page').toEqual(
      list(page, (t) => `${t.cents}|${t.kind}|${t.day}`),
    );
  });

  test('TC-PARA-17-23 An account without transactions: the API returns an empty list', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    const { activityPage } = pages;

    await logInToOverview(pages, customer);
    await openActivity(pages, ds.A.number);
    await activityPage.filter('All', 'All');
    const rows = await activityPage.readRows();
    const api = await transactionsViaApi(request, ds.A.number);

    expect.soft(api, 'the response is a readable list of transactions and it is empty').toEqual([]);
    expect.soft(rows, 'the page lists no transaction row').toEqual([]);
  });
});
