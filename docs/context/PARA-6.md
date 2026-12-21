# PARA-6 context: Open New Account

Source: Jira project PARA, read on 2026-12-20 by the context-researcher agent. Read-only: nothing in Jira was changed, commented on or moved. Local files read: `tests/`, `pages/`, `utils/`, `fixtures/test.js`, `playwright.config.js`, `docs/context/PARA-5.md`, `docs/test-plans/PARA-4.md`, `docs/test-plans/PARA-5.md`, `docs/test-cases/PARA-5.md`.

## Epic goal

**PARA-6 — Open New Account** (Epic, status: To Do, labels: none)

Epic description, verbatim:

> Customers can open a new checking or savings account funded from an existing account.

- Epic-level acceptance criteria: none in Jira.
- Comments on the epic: none.
- Issue links on the epic: none.
- Child stories: 1 (PARA-18). The JQL search `parent = PARA-6 ORDER BY key` returned exactly this one and reported no further pages.

## Stories

### PARA-18 — Open a checking or savings account

- Status: To Do
- Labels: api, db, ui
- Comments: none
- Issue links: none
- Story text, verbatim: As a customer, I want to open a new checking or savings account funded from one of my accounts, so that I can organize my money.

Acceptance criteria, verbatim, in Jira's order:

- AC1: Given I choose CHECKING or SAVINGS and a funding account, when I click Open New Account, then I see "Account Opened!" with the new account number.
- AC2: The new account appears in Accounts Overview with the minimum deposit as its balance.
- AC3: The funding account's balance drops by the same amount.
- AC4: API: POST /createAccount?customerId&newAccountType&fromAccountId creates the account.
- AC5: DB: a new ACCOUNT row and matching TRANSACTION rows exist.

Level named by Jira: AC4 is API and AC5 is DB. Jira names no level for AC1, AC2 or AC3. The story carries the labels api, db and ui.

### Count

- PARA-18: 5 acceptance criteria.
- Total: 5.

## Dependencies

- No issue links exist on PARA-6 or PARA-18.
- No story states that it depends on another story or on another epic.
- AC2 and AC3 refer to Accounts Overview and to a funding account's balance. Those are covered by PARA-5 (PARA-16), but Jira does not link PARA-6 to PARA-5.
- The story text does not say the customer is logged in. PARA-5's story PARA-16 AC1 says "Given I'm logged in". Jira does not say how the logged-in state is reached here (question 6).
- The test setup needs a registered customer (PARA-4, PARA-13). PARA-6 is not linked to PARA-4.
- Within the story: AC1 creates the account that AC2, AC3, AC4 and AC5 check.

## Open questions for the user

Most important first. Each question quotes the wording that causes it. None is answered here.

1. **Minimum deposit.** PARA-18 AC2 says "The new account appears in Accounts Overview with the minimum deposit as its balance." AC3 says "The funding account's balance drops by the same amount." Jira does not give the amount of the minimum deposit. The app takes 100.00 from the funding account (fact P2 in `docs/test-cases/PARA-5.md`, not a Jira requirement). Is the expected balance of the new account and the amount taken from the funding account 100.00, or another amount? Is the minimum fixed, or can it differ by account type?
2. **Matching TRANSACTION rows.** PARA-18 AC5 says "DB: a new ACCOUNT row and matching TRANSACTION rows exist." Jira does not say how many TRANSACTION rows are expected, which account each one belongs to, their type (credit or debit), their amount, or what "matching" means. The repository reads no TRANSACTION column (see "What already exists"). Should the expected rows be one credit in the new account and one debit in the funding account, each for the minimum deposit?
3. **API path.** PARA-18 AC4 says "API: POST /createAccount?customerId&newAccountType&fromAccountId creates the account." Jira gives no value for `customerId`, `newAccountType` or `fromAccountId`, and does not say what values `newAccountType` takes. It does not give the base address (PARA-5 gives `services/bank/` for the GET endpoints, fact P1 in `docs/test-cases/PARA-5.md`, but Jira does not say POST is under it). It does not give the response format, the status code, or whether the response must contain the new account number. It is not stated whether "creates the account" means only the POST succeeds, or also that the account is then visible.
4. **Confirmation text and number.** PARA-18 AC1 says "then I see "Account Opened!" with the new account number." The text is quoted exactly. PARA-4 D3 says exact text is checked where Jira quotes it, so this text is checked exactly unless you say otherwise. Jira does not say where the number is shown, or whether it must be the same number that AC2 shows in Accounts Overview.
5. **Funding account rules.** PARA-18 AC1 says "a funding account", and the story says "funded from one of my accounts". Jira does not say whether a funding account must hold at least the minimum deposit, whether it may be the same account type as the new one, or what happens when the funding account is empty or has too little money. No criterion covers an insufficient balance. Is that case out of scope, as PARA-5 D2 treats negative balances?
6. **Logged-in state.** The story text does not say the customer is logged in. Jira does not say how a test should reach a logged-in state for this story. Should it be the UI login from PARA-4 (PARA-14), as in PARA-5 question 12, or is another way wanted?
7. **Logged-out access.** Open New Account is one of the seven Account Services pages (PARA-4 decision D4). PARA-33 says the page `openaccount.htm` shows an internal error when opened after logout (see "Known app defects"). No PARA-18 criterion covers logged-out visitors. Is logged-out access out of scope for this epic, as PARA-5 decision D10 says for PARA-5?
8. **Level of AC1 to AC3.** Jira names no level for AC1, AC2 or AC3, but the story carries the labels api, db and ui. Should AC1 to AC3 be tested through the UI only, and AC4 and AC5 through the API and the database only?
9. **Setup for this epic.** PARA-5 decision D1 says "Each test registers its own customer, then opens accounts and moves money through the app's own pages or API. Nothing is written directly to the database." PARA-6 is the feature that opens accounts, so the account opening under test must come from the UI or API, not from setup. Should the setup of tests for PARA-6 follow PARA-5 D1 as written?

## What already exists and could be reused

Read from `utils/`, `pages/`, `tests/`, `fixtures/test.js`, `playwright.config.js` and the PARA-5 documents. Nothing has been changed.

- **Open New Account through the UI in a setup:** `utils/accounts-setup.js` has `runSetup(browser, baseURL, customer, script)`. It registers the customer in its own browser session, logs in through the UI in a second session, and gives the script a `helper` with `accountA`, `openAccount(type, from)` (returns the new account number, checks that the outcome is shown and the error is not, and that the number is numeric), `transfer(amount, from, to)` and `readBalances()`. It also exports `OPENING_DEPOSIT = '100.00'`, which its comment labels as fact P2 from PARA-5 and not as a Jira requirement.
  - Caution: `runSetup` wraps every failure of a step in "SETUP ERROR". If `openAccount` is the feature under test in a PARA-18 test, a defect would be reported as a setup error. It is only safe for setup.
  - `openAccount` does not check the text "Account Opened!".
- **Open New Account page object:** `pages/open-account.page.js` has `OpenAccountPage` with `open()`, `openAccount(type, fromNumber)` (types are chosen by option label), `form`, `typeSelect`, `fromAccountSelect`, `openButton`, `result` (`#rightPanel #openAccountResult`), `newAccountLink` (`#newAccountId` inside the result), `error` (`#rightPanel #openAccountError`) and `outcome`. It has no locator for the "Account Opened!" text.
- **Accounts Overview:** `pages/overview.page.js` has `OverviewPage` with `open()`, `accountTable`, `accountLink(number)`, and `readTable()`, which returns `accounts` (number, balanceText, availableText), `totalText` and `unclassified`. This can check that the new account appears (AC2) and read the funding account's balance before and after (AC3).
- **Transfer page object:** `pages/transfer.page.js` has `TransferPage`. Not used by PARA-6 itself, but `runSetup` uses it for setup moves.
- **Balances and API:** `utils/accounts-api.js` has `customerIdViaApi(request, customer)` (the customer ID from the login API response, fact P7 of PARA-5) and `accountsViaApi(request, customerId)`, which is a GET and returns `{ number, type, balanceCents }` for each account. There is no helper for POST `/createAccount`.
- **Database:** `utils/accounts-db.js` has `findAccountBalancesByUsername(username)`, which reads ACCOUNT.ID and ACCOUNT.BALANCE only. `utils/db.js` has `runSqlTool(sql)` (SELECT only, read-only, decision PARA-4 D5), `findCustomersByUsername(username)` (CUSTOMER ID and the number of ACCOUNT rows), and `sqlString`. No TRANSACTION table or column is used anywhere in the repository. The name TRANSACTION comes from Jira only.
- **Amounts:** `utils/amount.js` has `toCents(value)`, which compares amounts as whole cents.
- **Session:** `utils/session.js` has `logInToOverview(pages, customer)` (UI login, waits for Accounts Overview) and `openActivity(pages, number)`.
- **Fixtures:** `fixtures/test.js` provides `homePage`, `menu`, `overviewPage`, `activityPage`, `transactionPage`, `protectedPage`, `registerPage`, `lookupPage`, `registerCustomer`, and `pages` (an object with several of these). It does not provide `openAccountPage` or `transferPage`. Tests that open accounts would have to build `new OpenAccountPage(page)` themselves, or the fixture would have to be added.
- **Config:** `playwright.config.js` sets `baseURL` to `http://localhost:8080/parabank/`, headless Chrome (`channel: 'chrome'`), and screenshot and video on.

### Missing (noted, not designed)

- No test file and no test case for PARA-18 (`tests/` has only PARA-4, PARA-5 and the smoke test).
- No page-level check of the "Account Opened!" text.
- No API helper for POST `/createAccount` (question 3).
- No database query for TRANSACTION rows, and no known column names for TRANSACTION (question 2).
- No fixture for the Open New Account page object.

## User decisions from earlier epics that may carry over

| Decision | Source | Applies here? |
|---|---|---|
| Expected results come only from the Jira acceptance criteria and recorded decisions, never from what the app does. | PARA-5 test plan, section 1, intro (2026-12-19). PARA-4 test plan, section 1, intro (2026-12-19). | Yes. Clearly applies. |
| Exact text is checked only where Jira quotes it. | PARA-4 D3 (2026-12-19). | Yes for "Account Opened!" (AC1). Question 4 asks to confirm. |
| The database is read-only: SELECT only, through `utils/db.js`, with SqlTool in the container. | PARA-4 D5 (2026-12-19). PARA-5 D9 (2026-12-19). | Yes for AC5. |
| Each test registers its own customer, then opens accounts and moves money through the app's pages or API. Nothing is written directly to the database. | PARA-5 D1 (2026-12-19). | Not obvious. The account opening is the feature under test, so question 9 asks. |
| Amounts are compared as whole cents. Negative balances are out of scope unless the user gives a rule. | PARA-5 D2 and D11 (2026-12-19), and `utils/amount.js`. | Probably for AC3 and the funding account. Question 5 asks. |
| Logged-out visitors are out of scope for this epic. | PARA-5 D10 (2026-12-19). | Not obvious. Question 7 asks, because `openaccount.htm` is one of the protected pages. |
| All pages in the Account Services menu are treated as protected. | PARA-4 D4 (2026-12-19). | Includes `openaccount.htm`. Relevant only if logged-out access is tested (question 7). |
| Each test creates its own data, and created data stays in the database because no cleanup has been approved. | PARA-4 test plan, section 6, and `.claude/rules/testing.md`. | Yes. |
| The app's database reset and clean services are not called. | `.claude/rules/testing.md`. | Yes. |

## Facts about the app from PARA-5 (not Jira requirements)

These come from `docs/test-cases/PARA-5.md`, "Facts" sections. They are facts the team verified, not requirements. PARA-6 expectations must not be taken from them without a Jira criterion or a user decision.

- **P2:** Open New Account offers CHECKING and SAVINGS, has no amount field and takes 100.00 from the chosen account. It creates a credit of 100.00 in the new account and a debit of 100.00 in the source account. Transfer Funds creates a debit in the source and a credit of the same amount in the target.
- **P3:** The account created by registration starts at 515.50 with no transaction until money moves.
- **P1:** The bank API under `services/bank/` needs no logged-in session (for the GET endpoints).
- **Time zone (Jira PARA-34):** the container runs in UTC and the computer in US Eastern time. PARA-34 shows that an activity page can show a date one day earlier on a browser west of UTC.

## Known app defects that could affect these stories

All six are Jira Tasks labelled `bug`, with status To Do. None is linked to PARA-6 or PARA-18.

- **PARA-29**, summary: "Registration accepts an empty Phone # field: no error is shown and the account is created". Jira says it affects PARA-13 AC2. It is unlikely to matter here, because setup fills every registration field.
- **PARA-30**, summary: "Customer lookup shows the username and password and logs the visitor in when the name, address, city, state or zip is wrong". Jira says it affects PARA-15 AC2. It does not affect PARA-18, unless a setup uses the lookup.
- **PARA-31**, summary: "Registration is refused with "This username already exists." for a new username when two customers register at the same moment". Jira says it affects PARA-13 AC1, and it was seen as a setup error in TC-PARA-14-01 and TC-PARA-15-01. It can make a setup that registers a customer fail at random when tests run in parallel. A setup failure would appear as "SETUP ERROR" (see `utils/accounts-setup.js`). This matters most for PARA-18, because every test needs a registered customer.
- **PARA-32**, summary: "Opening the registration and customer lookup pages at the same moment can give one visitor an internal error (500)". Jira says it affects PARA-13 and PARA-15. Jira does not say it affects Open New Account. It can still make a registration in a setup fail at random.
- **PARA-33**, summary: "Protected pages show an internal error instead of redirecting to login after logout". Jira lists `openaccount.htm` among the seven pages affected, with the internal error after logout and a status of 500 for sessions that never logged in. It matters for PARA-18 only if a test opens Open New Account when logged out (question 7). No PARA-18 criterion covers that.
- **PARA-34**, summary: "Account Activity shows each transaction one calendar day before the day it was made (API date is correct)". Jira says it affects PARA-17 AC6 and AC2. It matters for PARA-18 only if a test reads transaction dates on Account Activity. PARA-18 has no criterion about the activity page, and Jira does not link PARA-34 to PARA-18.

## Surprising

- The epic has only one story, and the story has five criteria, but its AC4 path has no base address and no parameter values.
- AC2 refers to "the minimum deposit", a figure that Jira never gives. The app's 100.00 is a fact from PARA-5, not from Jira.
- Opening a new account is also listed as a protected page (`openaccount.htm`), and PARA-33 is open on that page.
