import { expect } from '@playwright/test';
import { HomePage } from '../pages/home.page.js';
import { Menu } from '../pages/menu.js';
import { OverviewPage } from '../pages/overview.page.js';
import { OpenAccountPage } from '../pages/open-account.page.js';
import { TransferPage } from '../pages/transfer.page.js';
import { registerCustomerViaUi } from './setup.js';
import { toCents } from './amount.js';

// Open New Account takes at least $100.00 from an existing account and has no amount field (P2, verified 2026-12-19).
export const OPENING_DEPOSIT = '100.00';

const firstLine = (error) => String(error.message).split('\n')[0];

// Every failure in a setup step starts with "SETUP ERROR", so it is not mistaken for a result of the feature
// under test. A failure of the registration itself can come from the known defects PARA-31 and PARA-32.
async function step(description, work) {
  try {
    return await work();
  } catch (error) {
    if (String(error.message).startsWith('SETUP ERROR')) throw error;
    throw new Error(`SETUP ERROR: ${description} failed (${firstLine(error)}). This is not a result of the test itself.`);
  }
}

/**
 * Registers the customer through the UI (own browser session), then logs in through the UI in a second
 * session and runs `script(helper)`. The helper offers:
 *   accountA                      number of the account that registration creates (read from the overview)
 *   openAccount(type, from)       opens "CHECKING" or "SAVINGS" paid from account `from`, returns the new number
 *   transfer(amount, from, to)    amount is text such as "25.50"
 *   readBalances()                { number: cents } for every account row on the overview
 * Returns what the script returns. The session is closed at the end.
 */
export async function runSetup(browser, baseURL, customer, script) {
  await registerCustomerViaUi(browser, baseURL, customer);
  const context = await browser.newContext({ baseURL });
  try {
    const page = await context.newPage();
    // Every wait here must end before the test's own time limit, so a failure is reported as SETUP ERROR.
    page.setDefaultTimeout(10_000);
    const home = new HomePage(page);
    const menu = new Menu(page);
    const overview = new OverviewPage(page);
    const openAccountPage = new OpenAccountPage(page);
    const transferPage = new TransferPage(page);

    const readOverview = () =>
      step('reading Accounts Overview', async () => {
        await overview.open();
        return overview.readTable();
      });

    await step('logging in the new customer', async () => {
      await home.open();
      await home.login(customer.username, customer.password);
      await expect(menu.logOutLink).toBeVisible();
      await expect(overview.accountTable).toBeVisible();
    });
    const first = await readOverview();
    if (first.accounts.length !== 1 || first.unclassified.length !== 0) {
      throw new Error(`SETUP ERROR: Accounts Overview should show exactly one account right after registration, but shows ${first.accounts.length} account row(s) and ${first.unclassified.length} other row(s).`);
    }

    const helper = {
      accountA: first.accounts[0].number,
      async openAccount(type, from) {
        return step(`opening a ${type} account from ${from}`, async () => {
          await openAccountPage.open();
          await openAccountPage.openAccount(type, from);
          await expect(openAccountPage.outcome).toBeVisible();
          await expect(openAccountPage.error, 'the app showed its error message').not.toBeVisible();
          const number = (await openAccountPage.newAccountLink.innerText()).trim();
          if (!/^\d+$/.test(number)) throw new Error(`the new account number "${number}" is not a number`);
          return number;
        });
      },
      async transfer(amount, from, to) {
        return step(`transferring ${amount} from ${from} to ${to}`, async () => {
          await transferPage.open();
          await transferPage.transfer(amount, from, to);
          await expect(transferPage.outcome).toBeVisible();
          await expect(transferPage.error, 'the app showed its error message').not.toBeVisible();
        });
      },
      async readBalances() {
        const table = await readOverview();
        return Object.fromEntries(table.accounts.map((row) => [row.number, toCents(row.balanceText)]));
      },
    };
    return await script(helper);
  } finally {
    await context.close();
  }
}

/**
 * DS2: Customer M with Account A, a savings account S and a checking account K, moves A to S 25.50,
 * A to K 12.25, S to K 3.10. Stops with SETUP ERROR if any two balances are equal.
 * Returns { A, S, K } (each { number }, S and K also { type }) and the moves.
 */
export async function buildDs2(browser, baseURL, customer) {
  return runSetup(browser, baseURL, customer, async (setup) => {
    const A = { number: setup.accountA };
    const S = { number: await setup.openAccount('SAVINGS', A.number), type: 'SAVINGS' };
    const K = { number: await setup.openAccount('CHECKING', A.number), type: 'CHECKING' };
    const moves = [
      { amount: '25.50', from: A.number, to: S.number },
      { amount: '12.25', from: A.number, to: K.number },
      { amount: '3.10', from: S.number, to: K.number },
    ];
    for (const move of moves) await setup.transfer(move.amount, move.from, move.to);

    const balances = await setup.readBalances();
    const values = [A, S, K].map((account) => balances[account.number]);
    if (values.some((value) => value === undefined) || new Set(values).size !== 3) {
      const shown = [A, S, K].map((account) => `${account.number}: ${balances[account.number]}`).join(', ');
      throw new Error(
        `SETUP ERROR: the balances of A, S and K must all differ after the moves (amounts moved: ${moves.map((m) => m.amount).join(', ')}; ` +
          `balances in cents read from the overview: ${shown}). If the amounts moved were different, this may be a defect (R1) to report to the user.`,
      );
    }
    return { A, S, K, moves, openingDeposit: OPENING_DEPOSIT };
  });
}

/**
 * DS6: Customer H opens an account W with the minimum deposit, then moves the whole balance of W back to A,
 * so that W holds exactly zero. Returns { A, W }.
 */
export async function buildDs6(browser, baseURL, customer) {
  return runSetup(browser, baseURL, customer, async (setup) => {
    const A = { number: setup.accountA };
    const W = { number: await setup.openAccount('SAVINGS', A.number), type: 'SAVINGS' };
    await setup.transfer(OPENING_DEPOSIT, W.number, A.number);
    return { A, W, openingDeposit: OPENING_DEPOSIT };
  });
}

/**
 * DS3: Customer P opens a checking account T, moves X = 40.75 from A to T (credit in T), then Y = 15.30 from T
 * to A (debit in T). T also holds the opening deposit as a credit. Returns { A, T, X, Y }.
 */
export async function buildDs3(browser, baseURL, customer) {
  return runSetup(browser, baseURL, customer, async (setup) => {
    const A = { number: setup.accountA };
    const T = { number: await setup.openAccount('CHECKING', A.number), type: 'CHECKING' };
    const X = '40.75';
    const Y = '15.30';
    await setup.transfer(X, A.number, T.number);
    await setup.transfer(Y, T.number, A.number);
    return { A, T, X, Y, openingDeposit: OPENING_DEPOSIT };
  });
}

/**
 * DS4: Customer Q opens a savings account U and moves Z = 8.40 from A to U. U has credits only (opening deposit
 * and Z). A has debits only (opening deposit and Z), since registration creates no transaction. Returns { A, U, Z }.
 */
export async function buildDs4(browser, baseURL, customer) {
  return runSetup(browser, baseURL, customer, async (setup) => {
    const A = { number: setup.accountA };
    const U = { number: await setup.openAccount('SAVINGS', A.number), type: 'SAVINGS' };
    const Z = '8.40';
    await setup.transfer(Z, A.number, U.number);
    return { A, U, Z, openingDeposit: OPENING_DEPOSIT };
  });
}

/**
 * PARA-18 DS-B: Account A, a second account B opened from A, then 150.25 moved from A to B so that both can fund
 * one opening. 150.25 is data, never an expected result (D1). The opening under test is not made here (D7).
 * Returns { A: { number }, B: { number } }.
 */
export async function buildDsB(browser, baseURL, customer) {
  return runSetup(browser, baseURL, customer, async (setup) => {
    const A = { number: setup.accountA };
    const B = { number: await setup.openAccount('CHECKING', A.number) };
    await setup.transfer('150.25', A.number, B.number);
    return { A, B };
  });
}

/**
 * PARA-19 DS-T3: Account A, then two checking accounts B and C opened from A. No transfer is made here (D15, R9),
 * so a defect in Transfer Funds is a failure of the test and never a SETUP ERROR.
 * Returns { A: { number }, B: { number }, C: { number } }.
 */
export async function buildDsT3(browser, baseURL, customer) {
  return runSetup(browser, baseURL, customer, async (setup) => {
    const A = { number: setup.accountA };
    const B = { number: await setup.openAccount('CHECKING', A.number) };
    const C = { number: await setup.openAccount('CHECKING', A.number) };
    return { A, B, C };
  });
}

// DS5: Customer R registers only. Account A has no transaction (P3).
export async function buildDs5(browser, baseURL, customer) {
  return runSetup(browser, baseURL, customer, async (setup) => ({ A: { number: setup.accountA } }));
}
