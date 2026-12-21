// PARA-18 AC4 (API): POST createAccount creates the account. Per D3 no status code is asserted: the call counts as
// successful when the response holds the new account's number, and the account then passes the same checks on
// Accounts Overview as one opened through the page. Every test registers its own customer (D7); the account under
// test is created by the API call itself, never in setup.
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDs5, buildDsB } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { customerIdViaApi } from '../utils/accounts-api.js';
import { createAccountViaApi } from '../utils/create-account-api.js';
import { readAccounts, readTypeShown, sorted, lossOf } from '../utils/open-account-flow.js';

// P3: the value of newAccountType for a type is the value of its option in the page's type list.
async function typeValues(openAccountPage) {
  await openAccountPage.open();
  return { CHECKING: await openAccountPage.typeValue('CHECKING'), SAVINGS: await openAccountPage.typeValue('SAVINGS') };
}

test.describe('PARA-18 AC4: POST createAccount', () => {
  test.describe.configure({ timeout: 90_000 });

  test('TC-PARA-18-12 POST createAccount for CHECKING from the first account creates the account', async ({ browser, baseURL, request, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    const customerId = await customerIdViaApi(request, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    const types = await typeValues(openAccountPage);

    const number = await createAccountViaApi(request, customerId, types.CHECKING, ds.A.number);
    const after = await readAccounts(pages.overviewPage);

    expect.soft(number, 'the response holds an account number').not.toBe('');
    expect.soft(before.numbers, 'the new number was not in the list before').not.toContain(number);
    expect.soft(after.numbers.filter((n) => n === number), `Accounts Overview lists the new number ${number} once`).toHaveLength(1);
    expect.soft(after.balances[number], 'the new account has a balance greater than zero, in cents').toBeGreaterThan(0);
    expect.soft(lossOf(before, after, ds.A.number), 'Account A dropped by exactly the new balance, in cents').toBe(after.balances[number]);
  });

  test('TC-PARA-18-13 POST createAccount for SAVINGS from a second account uses that account', async ({ browser, baseURL, request, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    const customerId = await customerIdViaApi(request, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    const types = await typeValues(openAccountPage);

    const number = await createAccountViaApi(request, customerId, types.SAVINGS, ds.B.number);
    const after = await readAccounts(pages.overviewPage);

    expect.soft(number, 'the response holds an account number').not.toBe('');
    expect.soft(before.numbers, 'the new number was not in the list before').not.toContain(number);
    expect.soft(after.numbers.filter((n) => n === number), `Accounts Overview lists the new number ${number} once`).toHaveLength(1);
    expect.soft(after.balances[number], 'the new account has a balance greater than zero, in cents').toBeGreaterThan(0);
    expect.soft(lossOf(before, after, ds.B.number), 'Account B dropped by exactly the new balance, in cents').toBe(after.balances[number]);
    // N1, user decision 2026-12-20
    expect.soft(after.balances[ds.A.number], 'Account A keeps its balance, in cents (N1)').toBe(before.balances[ds.A.number]);
  });

  test('TC-PARA-18-14 The type value sent to the API is respected (user decision N3, 2026-12-20)', async ({ browser, baseURL, request, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDs5(browser, baseURL, customer);
    const customerId = await customerIdViaApi(request, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    const types = await typeValues(openAccountPage);

    const checking = await createAccountViaApi(request, customerId, types.CHECKING, ds.A.number);
    const savings = await createAccountViaApi(request, customerId, types.SAVINGS, ds.A.number);
    await readAccounts(pages.overviewPage);
    const checkingType = await readTypeShown(pages, checking);
    await pages.overviewPage.open();
    const savingsType = await readTypeShown(pages, savings);

    expect.soft(checkingType, `type shown for ${checking} contains checking`).toContain('checking');
    expect.soft(checkingType, `type shown for ${checking} does not contain savings`).not.toContain('savings');
    expect.soft(savingsType, `type shown for ${savings} contains savings`).toContain('savings');
    expect.soft(savingsType, `type shown for ${savings} does not contain checking`).not.toContain('checking');
    expect.soft(checking, 'the two calls gave two different numbers').not.toBe(savings);
    expect.soft(before.numbers, 'neither number was in the list before').not.toContain(checking);
    expect.soft(before.numbers, 'neither number was in the list before').not.toContain(savings);
  });

  test('TC-PARA-18-15 The API call adds exactly one account and changes nothing else (named checks, user decisions N1 and N2, 2026-12-20)', async ({ browser, baseURL, request, pages, openAccountPage }) => {
    const customer = generateCustomer();
    const ds = await buildDsB(browser, baseURL, customer);
    const customerId = await customerIdViaApi(request, customer);
    await logInToOverview(pages, customer);
    const before = await readAccounts(pages.overviewPage);
    const types = await typeValues(openAccountPage);

    const number = await createAccountViaApi(request, customerId, types.CHECKING, ds.A.number);
    const after = await readAccounts(pages.overviewPage);

    // N2
    expect.soft(sorted(after.numbers), 'the accounts after are the accounts before plus the returned number, repeats counted (N2)').toEqual(sorted([...before.numbers, number]));
    // N1
    expect.soft(after.balances[ds.B.number], 'Account B keeps its balance, in cents (N1)').toBe(before.balances[ds.B.number]);
  });
});
