// P4: POST services/bank/transfer?fromAccountId=..&toAccountId=..&amount=.. (base address from playwright.config.js),
// listed by the app's own service description (?_wadl, read 2026-12-20). No session is sent. `amount` is text with a
// point, such as "17.25". The values are sent as they are, so a test can send an invalid one on purpose.
// The helper asserts nothing and throws nothing for a status: it returns { status, body } and the test judges them (D11, D13).
export async function transferViaApi(request, fromAccountId, toAccountId, amount) {
  const query = new URLSearchParams({ fromAccountId, toAccountId, amount });
  const response = await request.post(`services/bank/transfer?${query}`);
  return { status: response.status(), body: await response.text() };
}

// D13, N4: an error status is 400 to 599. 200 and every other status (201, 204, 3xx) are not.
export function isErrorStatus(status) {
  return Number.isInteger(status) && status >= 400 && status <= 599;
}
