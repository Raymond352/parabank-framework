// Steps shared by the PARA-19 tests. They read and act, and make no assertion about the feature: the tests do that.
import { expect } from '@playwright/test';
import { toCents } from './amount.js';

/**
 * Opens the transfer page, submits the form and waits until the page shows a result or an error. The outcome is
 * judged by the test. Never use this for setup (D15): a failure here is a result of the test.
 */
export async function makeTransfer(transferPage, amount, from, to) {
  await transferPage.open();
  await transferPage.transfer(amount, from, to);
  await expect(transferPage.outcome, 'the page shows a result or an error').toBeVisible();
}

// What an account gained, in cents, between two readings of Accounts Overview (see lossOf in open-account-flow.js).
export function gainOf(before, after, number) {
  const was = before.balances[number];
  const is = after.balances[number];
  if (was === undefined || is === undefined) throw new Error(`Account ${number} is missing from Accounts Overview before or after.`);
  return is - was;
}

// D5, D16: every account whose balance differs between two readings, or that is missing from one of them.
// Returns [{ number, was, is }] in cents, so a test can expect an empty list and see what moved when it is not.
export function changedAccounts(before, after) {
  const numbers = new Set([...Object.keys(before.balances), ...Object.keys(after.balances)]);
  return [...numbers]
    .filter((number) => before.balances[number] !== after.balances[number])
    .map((number) => ({ number, was: before.balances[number], is: after.balances[number] }));
}

// D12: the TRANSACTION rows that are in `rowsAfter` and whose row ID was not in `rowsBefore`.
export function newRowsOf(rowsBefore, rowsAfter) {
  const known = new Set(rowsBefore.map((row) => row.id));
  return rowsAfter.filter((row) => !known.has(row.id));
}

// Whole cents as text with a point and two decimals, for example 2549 -> "25.49" (the way an amount is typed).
export function amountText(cents) {
  if (!Number.isInteger(cents) || cents < 0) throw new Error(`${cents} is not a number of cents.`);
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
}

// D2: the amount the confirmation shows, in cents. The display format is not asserted, text that is no amount throws.
export async function readShownAmount(transferPage) {
  return toCents(await transferPage.amountResult.innerText());
}
