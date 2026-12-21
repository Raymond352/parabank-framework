// P2: POST services/bank/createAccount?customerId=..&newAccountType=..&fromAccountId=.. (base address from
// playwright.config.js), listed by the app's own service description (?_wadl). No session is sent.
// No status code is asserted (D3). A response that holds no account throws an error, so it never counts as success.
// Returns the number of the new account, read from the response (XML unless JSON is asked for).
export async function createAccountViaApi(request, customerId, newAccountType, fromAccountId) {
  const query = new URLSearchParams({ customerId, newAccountType, fromAccountId });
  const response = await request.post(`services/bank/createAccount?${query}`);
  const body = await response.text();
  const match = /<account>[\s\S]*?<id>([^<]+)<\/id>/.exec(body);
  const id = match ? match[1].trim() : '';
  if (!id) throw new Error(`The createAccount API (status ${response.status()}) did not return an account.`);
  return id;
}
