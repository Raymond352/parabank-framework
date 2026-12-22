// PARA-20 AC4 (API): the same invalid inputs return an error status, not 200. Every test registers its own customer
// with three accounts A, B and C (DS-T3) and no setup transfer (D15): the attempt under test is the API call itself.
// Two checks per case, each reported on its own (D13, D16): (1) the status is 4xx or 5xx, and 200 or any other status
// fails (N4); (2) no balance of A, B or C changed. No response body is asserted. If the app answers an invalid call
// with a success status or moves money, the checks fail and stay failing (D8).
import { test, expect } from '../fixtures/test.js';
import { generateCustomer } from '../utils/customer.js';
import { buildDsT3 } from '../utils/accounts-setup.js';
import { logInToOverview } from '../utils/session.js';
import { readAccounts } from '../utils/open-account-flow.js';
import { amountText, changedAccounts } from '../utils/transfer-flow.js';
import { transferViaApi, isErrorStatus } from '../utils/transfer-api.js';

// Registers a DS-T3 customer, logs in and reads "before". Returns { ds, before }.
async function start(browser, baseURL, pages) {
  const customer = generateCustomer();
  const ds = await buildDsT3(browser, baseURL, customer);
  await logInToOverview(pages, customer);
  const before = await readAccounts(pages.overviewPage);
  return { ds, before };
}

// Makes the one invalid call, then judges the status and the balances on a freshly opened Accounts Overview.
async function expectRejected(request, overviewPage, before, from, to, amount) {
  const { status, body } = await transferViaApi(request, from, to, amount);
  // Evidence only, no check: what was sent and what the app answered (account numbers masked, also in the body).
  const masked = String(body).replaceAll(from, '<source>').replaceAll(to, '<destination>');
  await test.info().attach('api-call', {
    body: `POST services/bank/transfer?fromAccountId=<source>&toAccountId=<${from === to ? 'same as source' : 'destination'}>&amount=${amount}\nstatus: ${status}\nbody: ${masked}`,
    contentType: 'text/plain',
  });
  const after = await readAccounts(overviewPage);
  expect.soft(isErrorStatus(status), `check 1: the status is 4xx or 5xx (actual status ${status})`).toBe(true);
  expect.soft(changedAccounts(before, after), 'check 2: no balance of A, B or C changed (before, after, in cents)').toEqual([]);
}

test.describe('PARA-20 AC4: POST transfer with an invalid input returns an error status', () => {
  test.describe.configure({ timeout: 90_000 });

  // N5: "empty" is amount= with an empty value.
  test('TC-PARA-20-11 POST transfer with an empty amount returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await expectRejected(request, pages.overviewPage, before, ds.A.number, ds.B.number, '');
  });

  test('TC-PARA-20-12 POST transfer with the amount 0 returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await expectRejected(request, pages.overviewPage, before, ds.A.number, ds.B.number, '0');
  });

  test('TC-PARA-20-13 POST transfer with the amount 0.00 returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await expectRejected(request, pages.overviewPage, before, ds.B.number, ds.C.number, '0.00');
  });

  test('TC-PARA-20-14 POST transfer with the amount -0.01 returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await expectRejected(request, pages.overviewPage, before, ds.A.number, ds.B.number, '-0.01');
  });

  test('TC-PARA-20-15 POST transfer with the amount -25.50 returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await expectRejected(request, pages.overviewPage, before, ds.B.number, ds.C.number, '-25.50');
  });

  test('TC-PARA-20-16 POST transfer with a non-numeric amount returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await expectRejected(request, pages.overviewPage, before, ds.A.number, ds.C.number, 'abc');
  });

  // N7: the balance is the one read on Accounts Overview just before the call. D6: one cent over.
  test('TC-PARA-20-17 POST transfer with an amount one cent over the source balance returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);
    const balance = before.balances[ds.B.number];
    if (!(balance > 0)) throw new Error(`SETUP ERROR: B's balance is ${balance}, it must be greater than zero.`);

    await expectRejected(request, pages.overviewPage, before, ds.B.number, ds.C.number, amountText(balance + 1));
  });

  test('TC-PARA-20-18 POST transfer with the same account as source and destination returns an error status', async ({ browser, baseURL, request, pages }) => {
    const { ds, before } = await start(browser, baseURL, pages);

    await expectRejected(request, pages.overviewPage, before, ds.A.number, ds.A.number, '15.20');
  });
});
