import { runSqlTool, sqlString } from './db.js';
import { toCents } from './amount.js';

// Read-only (PARA-4 D5): one SELECT through runSqlTool(), which refuses anything else.
// P5, read from INFORMATION_SCHEMA.COLUMNS on 2026-12-20: TRANSACTION has ID, ACCOUNT_ID, TYPE (INTEGER), DATE,
// AMOUNT (DECIMAL) and DESCRIPTION. P6, checked against the transactions API on 2026-12-20: TYPE 0 is a
// "Credit" and TYPE 1 is a "Debit".
const KINDS = { 0: 'Credit', 1: 'Debit' };

// Every TRANSACTION row of every account of the customer with this username, as
// { id, accountId (text, like the account numbers on the page), kind: 'Credit' | 'Debit', amountCents }.
// A line that cannot be read, or a TYPE other than 0 or 1, throws an error. It is never skipped.
export async function findTransactionsByUsername(username) {
  const output = await runSqlTool(
    'SELECT t.ID, t.ACCOUNT_ID, t.TYPE, t.AMOUNT FROM TRANSACTION t JOIN ACCOUNT a ON t.ACCOUNT_ID = a.ID ' +
      `JOIN CUSTOMER c ON a.CUSTOMER_ID = c.ID WHERE c.USERNAME = ${sqlString(username)}`,
  );
  const lines = output.split('\n').map((line) => line.trim()).filter(Boolean);
  const header = lines.findIndex((line) => /^ID\s+ACCOUNT_ID\s+TYPE\s+AMOUNT$/.test(line));
  if (header === -1 || !/^-+(\s+-+)+$/.test(lines[header + 1] ?? '')) {
    throw new Error('Database helper: could not find the ID, ACCOUNT_ID, TYPE and AMOUNT columns in the query output.');
  }
  return lines.slice(header + 2).map((line) => {
    const match = /^(\d+)\s+(\d+)\s+(\d+)\s+(-?\d+(?:\.\d+)?)$/.exec(line);
    if (!match) throw new Error('Database helper: a row of the query output could not be read as a transaction.');
    const kind = KINDS[match[3]];
    if (!kind) throw new Error(`Database helper: a transaction has the unknown type ${match[3]}.`);
    return { id: match[1], accountId: match[2], kind, amountCents: toCents(match[4]) };
  });
}
