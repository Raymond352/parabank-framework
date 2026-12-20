import { toCents } from './amount.js';

// The filter offers these months (P6). Names are the option texts.
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// V3, read from the page's own script and an unambiguous date (11-12-2026 next to 1794441600000, a Nov 12): MM-DD-YYYY.
function splitDate(text) {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(text).trim());
  if (!match) throw new Error(`Cannot read "${text}" as a date (MM-DD-YYYY).`);
  const [, month, day, year] = match.map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) throw new Error(`"${text}" is not a calendar day.`);
  return { month, day, year };
}

// The month name of a date shown by the app, never read from the clock of this computer.
export const monthOfDate = (text) => MONTHS[splitDate(text).month - 1];

// The month name of a calendar day written YYYY-MM-DD, as the transactions API helper gives it (the server's day, V3, N5).
export function monthOfDay(day) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day));
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) throw new Error(`Cannot read "${day}" as a day (YYYY-MM-DD).`);
  return MONTHS[Number(match[2]) - 1];
}

// The calendar day as YYYY-MM-DD.
export function dayOfDate(text) {
  const { month, day, year } = splitDate(text);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const monthBefore = (name) => MONTHS[(MONTHS.indexOf(name) + 11) % 12];
export const monthAfter = (name) => MONTHS[(MONTHS.indexOf(name) + 1) % 12];

// Rows as read from the page (text) to { date, description, debitCents, creditCents }.
// An empty cell is null (what an empty cell looks like is not asserted, D11). Any other text must be an amount.
export function parseRows(rows) {
  const cents = (text) => (text.trim() === '' ? null : toCents(text));
  return rows.map((row) => ({
    date: row.date,
    description: row.description,
    debitCents: cents(row.debit),
    creditCents: cents(row.credit),
  }));
}

// One text per row, sorted. Two lists are the same, repeats counted, in both directions, if these arrays are equal.
export const keysOf = (rows) => rows.map((row) => `${row.date}|${row.description}|debit:${row.debitCents}|credit:${row.creditCents}`).sort();
