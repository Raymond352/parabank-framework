import { toCents } from './amount.js';

// P1, verified 2026-12-20: GET services/bank/accounts/{id}/transactions answers without a session. JSON is asked
// for with the Accept header. Status code and format are not asserted (Q11), but a response that is not a list
// of transactions throws an error, so it never counts as an empty list.
// V3: the date is an epoch in milliseconds at midnight UTC, and the app server (container) runs in UTC.
// The calendar day is therefore taken in UTC, never in the zone of this computer.
const SERVER_ZONE = 'UTC';

export async function transactionsViaApi(request, accountId) {
  const response = await request.get(`services/bank/accounts/${accountId}/transactions`, { headers: { Accept: 'application/json' } });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`The transactions API (status ${response.status()}) did not return JSON.`);
  }
  if (!Array.isArray(data)) throw new Error(`The transactions API (status ${response.status()}) did not return a list.`);
  return data.map((item) => {
    if (typeof item.amount !== 'number' || typeof item.date !== 'number' || !['Credit', 'Debit'].includes(item.type)) {
      throw new Error('A transaction in the API response has no readable amount, date or type.');
    }
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: SERVER_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(item.date));
    return { cents: toCents(String(item.amount)), kind: item.type, description: String(item.description ?? ''), day: parts };
  });
}
