// PARA-17 View account activity with filters, AC1 to AC5 (UI). Every test registers its own customer (D1).
// A problem while creating the data is reported as SETUP ERROR by the helpers, not as a result of the test.
// Expected results come from the acceptance criteria and the recorded decisions D5, D6, D8 (plan section 1).
// TC-PARA-17-11 (P8) has no test: no suitable demo data exists (outcome B, see docs/rtm/PARA-5.md).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { toCents } from '../utils/amount.js';
import { buildDs2, buildDs3, buildDs4, buildDs5 } from '../utils/accounts-setup.js';
import { logInToOverview, openActivity } from '../utils/session.js';
import { transactionsViaApi } from '../utils/transactions-api.js';
import { parseRows, keysOf, monthOfDate, monthOfDay,monthBefore, monthAfter } from '../utils/activity-list.js';

const NO_TRANSACTIONS = 'No transactions found.';

// Logs in as the customer, opens the activity page of `number` and reads the list for All months and All types
// (the reference list R(T)). Returns the parsed rows.
async function openAndReadAll(pages, customer, number) {
  await logInToOverview(pages, customer);
  await openActivity(pages, number);
  await pages.activityPage.filter('All', 'All');
  return parseRows(await pages.activityPage.readRows());
}

// The month of a transaction's real date: the day the API gives for the first transaction of this kind ('Credit' or
// 'Debit', optionally with this amount in cents) in the account, read in UTC, the server's zone (V3, N5). It is not
// read from the page, which shows the day before in browsers west of UTC (PARA-34), nor from this computer's clock.
async function realMonth(request, number, kind, cents) {
  const api = await transactionsViaApi(request, number);
  const found = api.filter((item) => item.kind === kind && (cents === undefined || item.cents === cents));
  expect(found.length, `the API lists a ${kind} for account ${number}`).toBeGreaterThanOrEqual(1);
  return monthOfDay(found[0].day);
}

// DS3: opens account T and returns { ds, reference (R(T)), mt (month name of the transaction's real date, from the API) }.
async function prepareT({ browser, baseURL, request, pages }) {
  const customer = generateCustomer();
  const ds = await buildDs3(browser, baseURL, customer);
  const reference = await openAndReadAll(pages, customer, ds.T.number);
  const credits = reference.filter((row) => row.creditCents === toCents(ds.X));
  const debits = reference.filter((row) => row.debitCents === toCents(ds.Y));
  expect(credits, `R(T) lists the credit ${ds.X} once`).toHaveLength(1);
  expect(debits, `R(T) lists the debit ${ds.Y} once`).toHaveLength(1);
  return { ds, reference, mt: await realMonth(request, ds.T.number, 'Credit', toCents(ds.X)) };
}

const creditRows = (rows) => rows.filter((row) => row.creditCents !== null);
const debitRows = (rows) => rows.filter((row) => row.debitCents !== null);

test.describe('PARA-17 AC1: account number, type, balance and available amount (DS2)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-17-01 The activity page of a savings account shows number, type, balance and available amount', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDs2(browser, baseURL, customer);
    const { overviewPage, activityPage } = pages;

    await logInToOverview(pages, customer);
    const table = await overviewPage.readTable();
    const row = table.accounts.find((account) => account.number === ds.S.number);
    expect(row, `the overview lists account S (${ds.S.number})`).toBeDefined();
    await openActivity(pages, ds.S.number);

    // The balance and the type are filled in after the page has loaded, so wait for them first.
    await expect(activityPage.balance).toHaveText(/\d/);
    await expect(activityPage.accountType).not.toBeEmpty();
    const type = (await activityPage.accountType.innerText()).trim();
    const balance = toCents(await activityPage.balance.innerText());
    const available = toCents(await activityPage.availableAmount.innerText());

    await expect.soft(activityPage.accountNumber, 'number shown equals the number of S').toHaveText(ds.S.number);
    // V2 (assumption): the type shown has the same meaning as the type chosen, here the text contains it, ignoring case.
    expect.soft(type.toLowerCase(), `type shown "${type}" contains the savings type chosen`).toContain(ds.S.type.toLowerCase());
    expect.soft(type.toLowerCase(), `type shown "${type}" does not have the meaning of K's type`).not.toContain(ds.K.type.toLowerCase());
    expect.soft(balance, 'balance shown equals the balance of S on the overview, in cents').toBe(toCents(row.balanceText));
    expect.soft(available, 'available amount shown equals the balance shown, in cents').toBe(balance);
  });

  test('TC-PARA-17-02 The activity page of a checking account shows its type', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDs2(browser, baseURL, customer);
    const { activityPage } = pages;

    await logInToOverview(pages, customer);
    await openActivity(pages, ds.K.number);

    await expect(activityPage.accountType).not.toBeEmpty();
    const type = (await activityPage.accountType.innerText()).trim().toLowerCase();
    expect.soft(type, `type shown "${type}" contains the checking type chosen`).toContain(ds.K.type.toLowerCase());
    expect.soft(type, `type shown "${type}" does not have the meaning of S's type`).not.toContain(ds.S.type.toLowerCase());
  });
});

test.describe('PARA-17 AC2: date, description, debit and credit (DS3)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-17-03 Every transaction shows a date and a description', async ({ browser, baseURL, request, pages }) => {
    const { reference } = await prepareT({ browser, baseURL, request, pages });

    expect.soft(reference.length, 'number of rows').toBeGreaterThanOrEqual(2);
    for (const row of reference) {
      expect.soft(row.description, `description of the row dated "${row.date}" is not empty`).not.toBe('');
      expect.soft(() => monthOfDate(row.date), `date "${row.date}" can be read as a calendar day (MM-DD-YYYY, V3)`).not.toThrow();
    }
  });

  test('TC-PARA-17-04 Credit and debit amounts are shown in their own columns', async ({ browser, baseURL, request, pages }) => {
    const { ds, reference } = await prepareT({ browser, baseURL, request, pages });
    const x = toCents(ds.X);
    const y = toCents(ds.Y);

    expect.soft(reference.filter((row) => row.creditCents === x), `rows with ${ds.X} in the credit column`).toHaveLength(1);
    expect.soft(reference.filter((row) => row.debitCents === y), `rows with ${ds.Y} in the debit column`).toHaveLength(1);
    expect.soft(reference.filter((row) => row.debitCents === x), `rows with ${ds.X} in the debit column`).toHaveLength(0);
    expect.soft(reference.filter((row) => row.creditCents === y), `rows with ${ds.Y} in the credit column`).toHaveLength(0);
  });
});

test.describe('PARA-17 AC3: month and type filter (DS3)', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-17-05 Current month and Credit', async ({ browser, baseURL, request, pages }) => {
    const { ds, reference, mt } = await prepareT({ browser, baseURL, request, pages });
    await pages.activityPage.filter(mt, 'Credit');
    const list = parseRows(await pages.activityPage.readRows());

    expect.soft(keysOf(list), 'rows shown are exactly the credit rows of R(T)').toEqual(keysOf(creditRows(reference)));
    expect.soft(list.filter((row) => row.creditCents === toCents(ds.X)), `credit ${ds.X} is listed`).toHaveLength(1);
    expect.soft(debitRows(list), 'no row with a debit amount, in particular not the debit ' + ds.Y).toHaveLength(0);
  });

  test('TC-PARA-17-06 Current month and Debit', async ({ browser, baseURL, request, pages }) => {
    const { ds, reference, mt } = await prepareT({ browser, baseURL, request, pages });
    await pages.activityPage.filter(mt, 'Debit');
    const list = parseRows(await pages.activityPage.readRows());

    expect.soft(keysOf(list), 'rows shown are exactly the debit rows of R(T)').toEqual(keysOf(debitRows(reference)));
    expect.soft(list.filter((row) => row.debitCents === toCents(ds.Y)), `debit ${ds.Y} is listed`).toHaveLength(1);
    expect.soft(creditRows(list), 'no row with a credit amount, in particular not the credit ' + ds.X).toHaveLength(0);
  });

  test('TC-PARA-17-07 Current month and All types, after a narrower filter', async ({ browser, baseURL, request, pages }) => {
    const { ds, reference, mt } = await prepareT({ browser, baseURL, request, pages });
    await pages.activityPage.filter(mt, 'Credit');
    const narrowed = parseRows(await pages.activityPage.readRows());
    expect(debitRows(narrowed), `the debit ${ds.Y} is no longer listed after Credit`).toHaveLength(0);

    await pages.activityPage.filter(mt, 'All');
    const list = parseRows(await pages.activityPage.readRows());

    expect.soft(list, 'number of rows equals the number of rows of R(T)').toHaveLength(reference.length);
    expect.soft(keysOf(list), 'rows shown are exactly the rows of R(T)').toEqual(keysOf(reference));
  });

  test('TC-PARA-17-08 All months and Credit', async ({ browser, baseURL, request, pages }) => {
    const { ds, reference } = await prepareT({ browser, baseURL, request, pages });
    await pages.activityPage.filter('All', 'Credit');
    const list = parseRows(await pages.activityPage.readRows());

    expect.soft(keysOf(list), 'rows shown are exactly the credit rows of R(T)').toEqual(keysOf(creditRows(reference)));
    expect.soft(list.filter((row) => row.creditCents === toCents(ds.X)), `credit ${ds.X} is listed`).toHaveLength(1);
    expect.soft(list.filter((row) => row.debitCents === toCents(ds.Y)), `debit ${ds.Y} is not listed`).toHaveLength(0);
  });

  test('TC-PARA-17-09 All months and Debit', async ({ browser, baseURL, request, pages }) => {
    const { ds, reference } = await prepareT({ browser, baseURL, request, pages });
    await pages.activityPage.filter('All', 'Debit');
    const list = parseRows(await pages.activityPage.readRows());

    expect.soft(keysOf(list), 'rows shown are exactly the debit rows of R(T)').toEqual(keysOf(debitRows(reference)));
    expect.soft(list.filter((row) => row.debitCents === toCents(ds.Y)), `debit ${ds.Y} is listed`).toHaveLength(1);
    expect.soft(list.filter((row) => row.creditCents === toCents(ds.X)), `credit ${ds.X} is not listed`).toHaveLength(0);
  });

  test('TC-PARA-17-10 All months and All types list every transaction, also after a narrower filter', async ({ browser, baseURL, request, pages }) => {
    const { ds, reference, mt } = await prepareT({ browser, baseURL, request, pages });
    await pages.activityPage.filter(mt, 'Credit');
    const narrowed = parseRows(await pages.activityPage.readRows());
    expect(debitRows(narrowed), `the debit ${ds.Y} is no longer listed after Credit`).toHaveLength(0);

    await pages.activityPage.filter('All', 'All');
    const list = parseRows(await pages.activityPage.readRows());

    expect.soft(keysOf(list), 'rows shown are exactly the rows of R(T)').toEqual(keysOf(reference));
    expect.soft(list.filter((row) => row.creditCents === toCents(ds.X)), `credit ${ds.X} is listed`).toHaveLength(1);
    expect.soft(list.filter((row) => row.debitCents === toCents(ds.Y)), `debit ${ds.Y} is listed`).toHaveLength(1);
  });
});

test.describe('PARA-17 AC4: "No transactions found."', () => {
  test.describe.configure({ timeout: 90_000 });

  // A month other than the transaction's own, with each type (D5, D6, D8). These also prove the month half of AC3.
  for (const [id, title, monthOf, type] of [
    ['TC-PARA-17-12', 'Month before, All types', monthBefore, 'All'],
    ['TC-PARA-17-13', 'Month before, Credit', monthBefore, 'Credit'],
    ['TC-PARA-17-14', 'Month before, Debit', monthBefore, 'Debit'],
    ['TC-PARA-17-15', 'Month after, All types', monthAfter, 'All'],
  ]) {
    test(`${id} ${title}`, async ({ browser, baseURL, request, pages }) => {
      const { mt } = await prepareT({ browser, baseURL, request, pages });
      const { activityPage } = pages;
      await activityPage.filter(monthOf(mt), type);

      await expect.soft(activityPage.noTransactions, 'the message is visible').toBeVisible();
      await expect.soft(activityPage.noTransactions, 'the message text').toHaveText(NO_TRANSACTIONS);
      expect.soft(await activityPage.readRows(), 'no transaction row is listed').toEqual([]);
    });
  }

  test('TC-PARA-17-16 Right month, a type with no transactions (credits only)', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDs4(browser, baseURL, customer);
    const { activityPage } = pages;
    const reference = await openAndReadAll(pages, customer, ds.U.number);
    expect(creditRows(reference).length, 'U has at least one credit').toBeGreaterThanOrEqual(1);
    expect(debitRows(reference), 'U has no debit row').toHaveLength(0);

    const mu = await realMonth(request, ds.U.number, 'Credit');
    // Guard: the same month with the type that has transactions must list them, so an empty month cannot pass.
    await activityPage.filter(mu, 'Credit');
    expect(keysOf(parseRows(await activityPage.readRows())), `${mu} with Credit lists the credit rows of U`).toEqual(keysOf(creditRows(reference)));
    await activityPage.filter(mu, 'Debit');

    await expect.soft(activityPage.noTransactions, 'the message is visible').toBeVisible();
    await expect.soft(activityPage.noTransactions, 'the message text').toHaveText(NO_TRANSACTIONS);
    expect.soft(await activityPage.readRows(), 'no transaction row is listed').toEqual([]);
  });

  test('TC-PARA-17-17 Right month, a type with no transactions (debits only)', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDs4(browser, baseURL, customer);
    const { activityPage } = pages;
    const reference = await openAndReadAll(pages, customer, ds.A.number);
    expect(debitRows(reference).length, 'A has at least one debit').toBeGreaterThanOrEqual(1);
    expect(creditRows(reference), 'A has no credit row (P2)').toHaveLength(0);

    const ma = await realMonth(request, ds.A.number, 'Debit');
    // Guard: the same month with the type that has transactions must list them, so an empty month cannot pass.
    await activityPage.filter(ma, 'Debit');
    expect(keysOf(parseRows(await activityPage.readRows())), `${ma} with Debit lists the debit rows of A`).toEqual(keysOf(debitRows(reference)));
    await activityPage.filter(ma, 'Credit');

    await expect.soft(activityPage.noTransactions, 'the message is visible').toBeVisible();
    await expect.soft(activityPage.noTransactions, 'the message text').toHaveText(NO_TRANSACTIONS);
    expect.soft(await activityPage.readRows(), 'no transaction row is listed').toEqual([]);
  });

  test('TC-PARA-17-18 An account with no transactions shows the message', async ({ browser, baseURL, request, pages }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    const { activityPage } = pages;
    await logInToOverview(pages, customer);
    await openActivity(pages, ds.A.number);
    await activityPage.filter('All', 'All');

    await expect.soft(activityPage.noTransactions, 'the message is visible').toBeVisible();
    await expect.soft(activityPage.noTransactions, 'the message text').toHaveText(NO_TRANSACTIONS);
    expect.soft(await activityPage.readRows(), 'no transaction row is listed').toEqual([]);
  });

  test('TC-PARA-17-19 The message goes away when the next filter matches', async ({ browser, baseURL, request, pages }) => {
    const { reference, mt } = await prepareT({ browser, baseURL, request, pages });
    const { activityPage } = pages;
    await activityPage.filter(monthBefore(mt), 'All');
    await expect(activityPage.noTransactions, 'the message is visible after a filter with no match').toBeVisible();

    await activityPage.filter('All', 'All');
    const list = parseRows(await activityPage.readRows());

    expect.soft(keysOf(list), 'the rows of R(T) are listed again').toEqual(keysOf(reference));
    // One-time check, after the rows are read: a message that disappears late is noticed, not waited for.
    expect.soft(await activityPage.noTransactions.isVisible(), 'the message is not visible while transactions are listed').toBe(false);
  });
});

test.describe('PARA-17 AC5: clicking a transaction opens its details page (DS3)', () => {
  test.describe.configure({ timeout: 90_000 });

  for (const [id, title, kind, pick, other] of [
    ['TC-PARA-17-20', 'Clicking a credit opens the details of that credit', 'Credit', 'X', 'Y'],
    ['TC-PARA-17-21', 'Clicking a debit opens the details of that debit', 'Debit', 'Y', 'X'],
  ]) {
    test(`${id} ${title}`, async ({ browser, baseURL, request, pages }) => {
      const { ds } = await prepareT({ browser, baseURL, request, pages });
      const { activityPage, transactionPage } = pages;

      await activityPage.rowWithAmount(kind, ds[pick]).getByRole('link').click();

      // The page shows the Type and the Amount, so V5 is asserted (it is not only a recorded limit).
      await expect.soft(transactionPage.heading, 'the details page is shown').toBeVisible();
      await expect.soft(transactionPage.amount, 'amount on the page is the clicked transaction\'s').toHaveText(new RegExp(`^\\$?${ds[pick].replace('.', '\\.')}$`));
      await expect.soft(transactionPage.amount, `amount on the page is not ${ds[other]}`).not.toHaveText(new RegExp(`${ds[other].replace('.', '\\.')}`));
      await expect.soft(transactionPage.type, `the page shows a ${kind.toLowerCase()} (V5)`).toHaveText(kind, { ignoreCase: true });
    });
  }
});
