import { runSqlTool, sqlString } from './db.js';
import { toCents } from './amount.js';

// Read-only (D9): one SELECT through runSqlTool(), which refuses anything else.
// ACCOUNT.ID is an INTEGER and ACCOUNT.BALANCE a DECIMAL (P4, read from INFORMATION_SCHEMA.COLUMNS on 2026-12-19).
// SqlTool prints a table: a header line, a line of dashes, then one line per row, for example "76836  390.0000".

// How many ACCOUNT rows have this ID, in the whole table (the number is checked as digits, so it cannot hold SQL).
export async function countAccountsById(number) {
  if (!/^\d+$/.test(String(number))) throw new Error('Database helper: an account number is made of digits only.');
  const output = await runSqlTool(`SELECT COUNT(*) AS N FROM ACCOUNT WHERE ID = ${number}`);
  const lines = output.split('\n').map((line) => line.trim()).filter((line) => /^\d+$/.test(line));
  if (lines.length !== 1) throw new Error('Database helper: could not read the account count from the query output.');
  return Number(lines[0]);
}

// Every account of the customer with this username as { number, balanceCents }.
// A line that cannot be read as a row throws an error. It is never skipped.
export async function findAccountBalancesByUsername(username) {
  const output = await runSqlTool(
    'SELECT a.ID, a.BALANCE FROM ACCOUNT a JOIN CUSTOMER c ON a.CUSTOMER_ID = c.ID ' + `WHERE c.USERNAME = ${sqlString(username)}`,
  );
  const lines = output.split('\n').map((line) => line.trim()).filter(Boolean);
  const header = lines.findIndex((line) => /^ID\s+BALANCE$/.test(line));
  if (header === -1 || !/^-+\s+-+$/.test(lines[header + 1] ?? '')) {
    throw new Error('Database helper: could not find the ID and BALANCE columns in the query output.');
  }
  return lines.slice(header + 2).map((line) => {
    const match = /^(\d+)\s+(-?\d+(?:\.\d+)?)$/.exec(line);
    if (!match) throw new Error('Database helper: a row of the query output could not be read as an account number and a balance.');
    return { number: match[1], balanceCents: toCents(match[2]) };
  });
}
