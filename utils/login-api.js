// GET services/bank/login/{username}/{password}, relative to the base address in playwright.config.js
// (fact P2: http://localhost:8080/parabank/services/bank/login/{username}/{password}).
// Usernames and passwords of generated customers use only letters and digits, so they need no escaping.
export async function loginViaApi(request, username, password) {
  const response = await request.get(`services/bank/login/${username}/${password}`);
  return { status: response.status(), body: await response.text() };
}
