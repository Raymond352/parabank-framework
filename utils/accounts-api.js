import { loginViaApi } from './login-api.js';
import { toCents } from './amount.js';

// Addresses are relative to the base address in playwright.config.js. P1, verified 2026-12-19: the app answers
// GET services/bank/customers/{customerId}/accounts without a session, in XML unless JSON is asked for.
// Status code and format are not asserted (Q11). A response that cannot be read as a list of accounts throws an error.

// P7: the customerId is in the response of the login API for the customer's own username and password.
export async function customerIdViaApi(request, customer) {
  const { body } = await loginViaApi(request, customer.username, customer.password);
  const match = /<customer>\s*<id>(\d+)<\/id>/.exec(body);
  if (!match) throw new Error('The login API response does not hold the customer ID.');
  return match[1];
}

// Every account of the customer as { number, type, balanceCents }. The text is read as it is, so no decimal rounding happens.
export async function accountsViaApi(request, customerId) {
  const response = await request.get(`services/bank/customers/${customerId}/accounts`);
  const body = await response.text();
  if (!/<accounts(\s*\/>|>)/.test(body)) {
    throw new Error(`The accounts API (status ${response.status()}) did not return a list of accounts.`);
  }
  return [...body.matchAll(/<account>([\s\S]*?)<\/account>/g)].map(([, xml]) => {
    const field = (name) => new RegExp(`<${name}>([^<]*)</${name}>`).exec(xml)?.[1];
    const number = field('id');
    const balance = field('balance');
    if (number === undefined || balance === undefined) throw new Error('An account in the API response has no id or no balance.');
    return { number, type: field('type'), balanceCents: toCents(balance) };
  });
}
