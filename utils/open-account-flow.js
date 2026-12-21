// Steps shared by the PARA-18 tests. They read and act, and make no assertion about the feature: the tests do that.
import { expect } from '@playwright/test';
import { toCents } from './amount.js';
import { openActivity } from './session.js';

export const sorted = (list) => [...list].sort();

/**
 * Opens Accounts Overview anew and reads it. Returns { numbers: [number], balances: { number: cents } }.
 * A row that is neither an account row nor the Total row throws an error, it is never skipped.
 */
export async function readAccounts(overviewPage) {
  await overviewPage.open();
  const table = await overviewPage.readTable();
  if (table.unclassified.length) {
    throw new Error(`Accounts Overview has rows that are neither an account nor Total: ${table.unclassified.join(' ; ')}`);
  }
  return {
    numbers: table.accounts.map((row) => row.number),
    balances: Object.fromEntries(table.accounts.map((row) => [row.number, toCents(row.balanceText)])),
  };
}

// What the funding account lost, in cents, between two readings of Accounts Overview.
export function lossOf(before, after, number) {
  const was = before.balances[number];
  const is = after.balances[number];
  if (was === undefined || is === undefined) throw new Error(`Account ${number} is missing from Accounts Overview before or after.`);
  return was - is;
}

// Opens the Open New Account page and submits the form. The result is checked by the test.
export async function openThroughPage(openAccountPage, type, from) {
  await openAccountPage.open();
  await openAccountPage.openAccount(type, from);
}

// N3 / P7: from Accounts Overview, clicks the account and returns the type the activity page shows, in lower case.
export async function readTypeShown(pages, number) {
  await openActivity(pages, number);
  // The type is filled in after the page has loaded, so wait until it is there.
  await expect(pages.activityPage.accountType, `the activity page shows a type for ${number}`).not.toBeEmpty();
  return (await pages.activityPage.accountType.innerText()).trim().toLowerCase();
}
