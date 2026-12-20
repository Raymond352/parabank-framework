# PARA-5 context: Accounts Overview and Account Activity

Source: Jira project PARA, read on 2026-12-19 by the context-researcher agent. Read-only: nothing in Jira was changed, commented on or moved.

## Epic goal

**PARA-5 — Accounts Overview and Account Activity** (Epic, status: To Do, labels: none)

Epic description, verbatim:

> Customers can see all their accounts with balances and drill into one account's activity.

- Epic-level acceptance criteria: none in Jira.
- Comments on the epic: none.
- Child stories: 2 (PARA-16, PARA-17). The JQL search `parent = PARA-5 ORDER BY key` returned exactly these 2 and reported no further pages.

## Stories

### PARA-16 — View accounts overview

- Status: To Do
- Labels: api, db, ui
- Comments: none
- Story text, verbatim: As a customer, I want to see all my accounts with their balances, so that I know where my money is.

Acceptance criteria, verbatim, in Jira's order:

- AC1: Given I'm logged in, when I open Accounts Overview, then I see every account I own with its number, balance and available amount.
- AC2: The Total row equals the sum of the balances.
- AC3: Each account number links to that account's activity page.
- AC4: API: GET /customers/{customerId}/accounts returns the same accounts and balances.
- AC5: DB: balances match the ACCOUNT table.

Level named by Jira: AC4 is API and AC5 is DB. Jira names no level for AC1, AC2 or AC3.

### PARA-17 — View account activity with filters

- Status: To Do
- Labels: api, ui
- Comments: none
- Story text, verbatim: As a customer, I want to see one account's details and transactions and filter them by month and type, so that I can review my spending.

Acceptance criteria, verbatim, in Jira's order:

- AC1: Given I open an account, then I see its number, type, balance and available amount.
- AC2: The transaction list shows date, description, debit and credit for each transaction.
- AC3: Given I choose a month and type (Credit/Debit/All) and click Go, then only matching transactions show.
- AC4: Given no transactions match, then I see "No transactions found."
- AC5: Clicking a transaction opens its details page.
- AC6: API: GET /accounts/{accountId}/transactions returns the same transactions.

Level named by Jira: AC6 is API. Jira names no level for AC1 to AC5. PARA-17 has no DB criterion.

### Count

- PARA-16: 5 acceptance criteria.
- PARA-17: 6 acceptance criteria.
- Total: 11.

## Dependencies

- No issue links exist on PARA-5, PARA-16 or PARA-17.
- No story states that it depends on another story or on another epic.
- The Jira text needs a logged-in customer (PARA-16 AC1, "Given I'm logged in"), but no story says how the customer gets logged in. The Registration and Login epic (PARA-4) covers login (PARA-14) and registration (PARA-13). Jira does not link PARA-5 to PARA-4.
- PARA-16 AC3 is the only criterion that describes how an account is reached (by its number). PARA-17 AC1 ("Given I open an account") does not say how the account is opened.
- PARA-16 AC4 and PARA-17 AC6 both say the API returns "the same" data. Jira does not say what the API result is compared with.

## Open questions for the user

Most important first. Each question quotes the wording that causes it. None is answered here.

1. **Test data.** No story says how a customer gets accounts, balances or transactions. Registration (PARA-4, PARA-13 AC5) creates one ACCOUNT row. PARA-16 AC2 says "The Total row equals the sum of the balances.", PARA-16 AC3 says "Each account number links to that account's activity page.", and PARA-17 AC3 says "then only matching transactions show." Which ways, if any, may tests use to create accounts with known balances and transactions?
2. **Available amount.** PARA-16 AC1 ("then I see every account I own with its number, balance and available amount.") and PARA-17 AC1 ("then I see its number, type, balance and available amount.") use "available amount". Jira does not define it. Is it different from the balance, and how is it calculated?
3. **Balance.** Jira does not define "balance". PARA-16 AC5 says "DB: balances match the ACCOUNT table." It does not name the column or say what "match" means (same value, same rounding). The repository names no balance column (see "What already exists").
4. **Total row.** PARA-16 AC2 says "The Total row equals the sum of the balances." Jira does not say where the Total row is, what it is labelled, which accounts it sums, how amounts are rounded or formatted, or what it shows when there are no accounts.
5. **Which accounts.** PARA-16 AC1 says "every account I own". Jira does not say how ownership is defined or whether accounts of every type are included.
6. **Account number and type.** PARA-16 AC1 says "its number" and PARA-17 AC1 says "its number, type". Jira gives no format for the number and no list of account types. The only list in PARA-17 is "(Credit/Debit/All)" in AC3, which is for transactions.
7. **Activity page and details page.** PARA-16 AC3 says "that account's activity page". PARA-17 AC5 says "opens its details page". Jira names neither page, gives no address, and says nothing about the content of the details page. Does "Clicking" apply to every transaction or only some? The app menu contains "Find Transactions" (findtrans.htm, from PARA-4 P3), but Jira does not say whether that is the activity page. It is not assumed to be.
8. **Month and type filter.** PARA-17 AC3 says "Given I choose a month and type (Credit/Debit/All) and click Go, then only matching transactions show." Jira does not say which months can be chosen, what the month is matched against (for example the transaction date), what happens when no month or no type is chosen, or whether a month alone or a type alone is a valid filter.
9. **No transactions message.** PARA-17 AC4 says "Given no transactions match, then I see "No transactions found."" The exact text is quoted, but Jira does not say where the message is shown. It is also unclear whether it applies to an account with no transactions before any filter is chosen, since the wording says "no transactions match".
10. **Transaction list.** PARA-17 AC2 says "The transaction list shows date, description, debit and credit for each transaction." Jira does not give the date format, the order of rows, how an empty debit or credit is shown, whether the list is paged, or which transactions are shown before any filter is chosen.
11. **API criteria.** PARA-16 AC4 says "API: GET /customers/{customerId}/accounts returns the same accounts and balances." PARA-17 AC6 says "API: GET /accounts/{accountId}/transactions returns the same transactions." Jira does not say: what "the same" is compared with, and for PARA-17 AC6 whether the filters from AC3 apply (the path has no filter parameters); the response format and status code; how `customerId` and `accountId` are obtained; whether `customerId` is the CUSTOMER ID in the database; and the base address of these endpoints (PARA-4 P2 gives only the login endpoint).
12. **Logged-in state.** PARA-16 AC1 says "Given I'm logged in". Jira does not say how a test should reach a logged-in state for these stories. Should it be the UI login from PARA-4 (PARA-14), or is another way wanted?
13. **Carry-over of PARA-4 decisions.** The PARA-4 test plan records two decisions whose wording covers this epic only by implication: D3 (exact text is checked only where Jira quotes it) and D5 (read-only database access through SqlTool). Do these apply here, in particular to PARA-17 AC4 and PARA-16 AC5?
14. **Who sees the page.** No criterion in PARA-5 says what a logged-out visitor sees on Accounts Overview or Account Activity. Is that intended to be out of scope for this epic?

## What already exists and could be reused

Read from `docs/test-plans/PARA-4.md`, `pages/`, `utils/`, `fixtures/test.js`, `playwright.config.js` and `tests/para-14-login.spec.js`. Nothing has been changed.

- **Customer data:** `utils/customer.js` has `generateCustomer()` (a unique customer with all 11 registration values), `generateWrongPassword()` and `generateWrongDetail()`.
- **Registration through the UI:** `utils/setup.js` has `registerCustomerViaUi(browser, baseURL, customer)`. It registers in its own browser session and checks that Log Out is visible. It does not check accounts or balances.
- **Login through the UI:** `pages/home.page.js` has `open()`, `openFresh()` and `login(username, password)`, plus `messageInMainContent(text)`.
- **Logged-in check:** `pages/menu.js` has `logOutLink` (the sign of being logged in) and `logOut()`.
- **Overview page object:** `pages/overview.page.js` has `OverviewPage` with one locator, `accountTable` (`#rightPanel #accountTable`), which identifies the page. It has no locators for account rows, account numbers, balances, the Total row or links.
- **Account Services pages:** `pages/protected.page.js` lists 7 pages, including `overview.htm` (identifier `accountTable`) and `findtrans.htm` ("Find Transactions", identifier `transactionForm`). It also has `open(address)` and `content(identifier)`. These come from the menu list in PARA-4 P3.
- **Login API:** `utils/login-api.js` has `loginViaApi(request, username, password)` for the login endpoint only.
- **Read-only database helper:** `utils/db.js` exports `runSqlTool(sql)`, which runs one SELECT through `docker exec` and SqlTool and rejects anything else. It also exports `findCustomersByUsername(username)`, which returns each matching CUSTOMER ID and its number of ACCOUNT rows, and `sqlString`. The USERNAME column of CUSTOMER is confirmed. Apart from CUSTOMER_ID, no ACCOUNT column name appears in the repository.
- **Fixtures:** `fixtures/test.js` provides `homePage`, `menu`, `overviewPage`, `protectedPage`, `registerCustomer`, `registerPage` and `lookupPage`, and it re-exports `expect`.
- **Config:** `playwright.config.js` sets `baseURL` to `http://localhost:8080/parabank/`, headless Chrome (`channel: 'chrome'`), and screenshot and video on.
- **Example test:** `tests/para-14-login.spec.js`, TC-PARA-14-01, already uses `overviewPage.accountTable` after a UI login.

### Missing (noted, not designed)

- No page object for the account activity page, the transaction details page, the account-number links, the Total row, or the month and type filter with its Go button.
- No helper to create accounts or transactions for a customer (depends on question 1).
- No API helper for `/customers/{customerId}/accounts` or `/accounts/{accountId}/transactions`. The base address is not recorded.
- No database query for ACCOUNT balances. The balance column name is not known.
- No confirmed way to get a `customerId` or `accountId` for the API paths. `findCustomersByUsername` returns a CUSTOMER ID from the database, but Jira does not say it is the value the API path expects (question 11).

## User decisions from PARA-4 that could matter here

| Decision | Source |
|---|---|
| The database is read-only: SELECT only, through `utils/db.js`, with SqlTool inside the parabank container. | User instruction for this task. PARA-4 test plan, section 1, D5 (2026-12-19). |
| The app's database reset and clean services are not called. They wipe all test data. | User instruction for this task. `.claude/rules/testing.md`. |
| Protected pages must redirect to a real login page. | User instruction for this task. PARA-4 test plan, N3 (answered by the user on 2026-12-19). No PARA-5 criterion covers logged-out access (question 14). |
| Exact text is checked only where Jira quotes it. | PARA-4 test plan, D3 (2026-12-19). PARA-17 AC4 quotes "No transactions found.". Whether D3 applies here is question 13. |
| All pages in the Account Services menu are treated as protected. | PARA-4 test plan, D4 (2026-12-19). Includes `overview.htm`. |
| Each test creates its own data, and created data stays in the database because no cleanup has been approved. | PARA-4 test plan, section 6, and `.claude/rules/testing.md`. |

## Known app defects that could affect these tests

Both are Jira Tasks labelled `bug`, with status To Do. The app defects are not yet linked to PARA-5.

- **PARA-31**, summary: "Registration is refused with "This username already exists." for a new username when two customers register at the same moment". Jira reports this on PARA-13 AC1 and says it was seen as a setup error in TC-PARA-14-01 and TC-PARA-15-01. It can make a setup that registers a customer fail at random when tests run in parallel. Setup failures are reported as "SETUP ERROR" by `utils/setup.js`.
- **PARA-32**, summary: "Opening the registration and customer lookup pages at the same moment can give one visitor an internal error (500)". Jira says it affects PARA-13 and PARA-15. It can make a registration in a setup fail at random. Jira does not say it affects the account pages.

Neither defect is recorded as affecting Accounts Overview or Account Activity. Whether they affect the PARA-5 tests is known only through the registration setup.
