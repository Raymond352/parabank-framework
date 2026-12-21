# PARA-6 test plan: Open New Account

Source: `docs/context/PARA-6.md`, read from Jira on 2026-12-20, plus the user decisions below.
This plan sets the approach. Detailed test cases come in the next step.

## 1. Where expected results come from

Expected results come only from the Jira acceptance criteria (AC) and the user decisions in this section. They never come from what the app happens to do. If the app disagrees, it is a possible defect and the assertion stays.

References used in this plan:

- **D1 to D7**: user decisions for PARA-6. Decisions from earlier epics are written "PARA-4 D3", "PARA-5 D11" and so on.
- **Q1 to Q9**: the numbered questions in the context file.
- **P1 to P8**: facts about the app to verify before or during automation. They say how to reach things, never what result to expect.
- **N1 to N3**: new points found while planning.

The epic has one story, PARA-18 "Open a checking or savings account", with 5 criteria:

- AC1: Given I choose CHECKING or SAVINGS and a funding account, when I click Open New Account, then I see "Account Opened!" with the new account number.
- AC2: The new account appears in Accounts Overview with the minimum deposit as its balance.
- AC3: The funding account's balance drops by the same amount.
- AC4: API: POST /createAccount?customerId&newAccountType&fromAccountId creates the account.
- AC5: DB: a new ACCOUNT row and matching TRANSACTION rows exist.

### User decisions, 2026-12-20 (not in Jira)

| ID | Decision | Settles |
|---|---|---|
| D1 | No fixed amount for "the minimum deposit" (answer "1-A"). The new account's balance must equal the amount the funding account lost, to the cent, and must be greater than zero. Nothing asserts 100.00 or any other fixed amount. | Q1 |
| D2 | "Matching TRANSACTION rows" means exactly one credit in the new account and exactly one debit in the funding account, each for the same amount as in D1. | Q2 |
| D3 | For the API, "creates the account" means the call succeeds and returns the new account, and afterwards the account passes the same checks as one opened through the page: it belongs to the customer, and the balance and funding rules of D1 hold. The address, the parameter values for the account type, and how `customerId` and `fromAccountId` are obtained are facts to verify (P2 to P4), never expected results. No status code is asserted. | Q3 |
| D4 | "Account Opened!" is checked word for word, as PARA-4 D3 does for quoted text. The account number shown must be new for the customer, and it must be the account that then appears in Accounts Overview. | Q4 |
| D5 | Both CHECKING and SAVINGS are tested, and at least once with a funding account other than the customer's first account, so that an app ignoring the chosen funding account is caught. Insufficient or empty funding accounts are out of scope: no criterion covers them. | Q5 |
| D6 | Logged-out visitors are out of scope (PARA-4 and PARA-33 already cover them). The logged-in state is reached through the UI login, as in PARA-4 and PARA-5. | Q7 and Q6 |
| D7 | Registration and any extra accounts a test needs come from setup through the app, as PARA-5 D1 says (`utils/accounts-setup.js`). The account opening under test happens in the test itself, not through `runSetup`, so that a defect in it is reported as a test failure and never as a SETUP ERROR. | Q9 |

### Carried over and confirmed, 2026-12-20

| Decision | Source | Here |
|---|---|---|
| Exact text is checked only where Jira quotes it. | PARA-4 D3 | Only "Account Opened!" (AC1, D4). |
| The database is read-only: SELECT only, through `utils/db.js`. | PARA-4 D5, PARA-5 D9 | AC5, and the facts P5 and P6. |
| Everything else Jira leaves open stays "not specified", and nothing is asserted about it. | PARA-5 D11 | The list is in section 8. |
| Levels: AC1 to AC3 through the UI, AC4 through the API (with the D3 checks afterwards), AC5 through the database. | Q8 | Section 4. |

### Approvals, 2026-12-20

The user approved the work in advance. New helpers in `utils/` that call `runSqlTool()` (SELECT only), and the SELECT queries on `INFORMATION_SCHEMA` for P5 to P7, need no further approval. Deleting anything, changing `.claude/` and calling the app's database reset or clean services still need the user each time.

## 2. Scope

### In scope

- PARA-18: open a checking or savings account (5 criteria), through the page, the API and the database.

### Out of scope

| Left out | Why |
|---|---|
| Logged-out visitors, including PARA-33 on `openaccount.htm` | D6. PARA-4 and PARA-33 already cover them. |
| Funding accounts with too little money, or empty | D5. No criterion covers them. |
| A fixed amount for the minimum deposit, or a different minimum per type | D1. Nothing asserts a fixed amount. |
| API errors: unknown customer, unknown account, wrong type value, missing parameters | The criteria describe only the successful call. |
| Funding an account from another customer's account through the API | No criterion covers it. It is a security question worth its own story. |
| Dates and descriptions of the new transactions | No criterion mentions them. This also keeps PARA-34 (time zone) out of the way. |
| Account Activity of the new account, beyond reading its type (N3) | Belongs to PARA-5 (PARA-17). |
| Everything listed as "not specified" in section 8 | PARA-5 D11, carried over. |
| Performance, accessibility, and browsers other than Chrome | Not in the criteria. The project uses Chrome only. |
| Database reset or clean services | They wipe all test data and must not be called. |

## 3. Risks, highest first

| # | Risk | How the tests address it |
|---|---|---|
| R1 | Money is lost or created: the new account receives a different amount from what the funding account lost, or nothing at all. | Every opening reads the balances before and after on Accounts Overview, in cents. The new balance must equal the funding account's loss and be greater than zero (D1). The database test also checks that the credit and the debit carry that same amount (D2). |
| R2 | The chosen funding account is ignored: the money comes from the first account, or from several. | D5: at least one UI opening and one API opening are funded from an account other than the first. AC3 then fails if the chosen account did not drop. N1 also checks that the customer's other accounts keep their balance and get no TRANSACTION row. |
| R3 | The number on the confirmation is not the real new account: an old number, a number of another customer, or a number that never appears. | D4: the number must not be among the customer's accounts read before the opening, and Accounts Overview afterwards must show exactly the old accounts plus that number (N2). AC5 confirms the ACCOUNT row belongs to the customer. |
| R4 | The chosen type is ignored, on the page or through the API's type parameter. | Both types are opened through the page and through the API (D5). N3: the type of the new account is read where the app shows it, and must be the one chosen. |
| R5 | Extra or missing TRANSACTION rows: no debit, two credits, or a row in a third account. | The customer's TRANSACTION rows are read before and after the opening, and compared by row ID. The new rows must be exactly one credit in the new account and one debit in the funding account (D2), and nothing else (N1). |
| R6 | The API and the page behave differently: the API ignores a parameter, or moves a different amount. | AC4 applies the same checks as the page tests (D3), read on the same Accounts Overview, with both types and with a funding account other than the first. |
| R7 | A defect in Open New Account is reported as SETUP ERROR, or a setup failure looks like a PARA-18 defect. | D7: the opening under test is never done by `runSetup`. Tests that fund from the first account need no opening in setup, so a defect in opening always shows as a test failure there. Setup failures from PARA-31 or PARA-32 stay "SETUP ERROR". No retries. |
| R8 | A check passes on the wrong part of the page: the hidden result section, the error section, or a list read before it has loaded. | "Account Opened!" and the number must be visible, not only present. The app's error section must not be visible. Balances are read on a freshly opened Accounts Overview. |
| R9 | An assumption in this plan is wrong: page structure, API address, type values, TRANSACTION names. | Listed as P1 to P8 and verified before the first test that needs them. A test that fails on an assumption goes to the user before any defect is reported. |
| R10 | A database query outlasts the test's time limit, so the failure is unclear. | Database tests get their own `describe` block with a longer limit. See section 4. |

## 4. Test levels

| Level | Used for | Tools |
|---|---|---|
| UI | AC1, AC2, AC3, and the checks after the API call (D3) | Playwright, headless Chrome, page objects, `fixtures/test.js` |
| API | AC4 | Playwright's built-in request support. The result is checked on Accounts Overview (D3). |
| DB | AC5 | `utils/db.js`, SELECT only. The opening is done through the page in the same test. |

Amounts are compared as whole cents with `toCents()`, so rounding of decimals in JavaScript cannot cause or hide a difference. Text that cannot be read as an amount fails the test.

### What is reused

- `generateCustomer()` from `utils/customer.js`, and `runSetup()` from `utils/accounts-setup.js` for registration and for extra accounts in setup only (D7).
- `logInToOverview()` from `utils/session.js` for the UI login (D6).
- `OverviewPage.readTable()` for the account numbers and balances before and after.
- `OpenAccountPage` from `pages/open-account.page.js`: type list, funding account list, button, result, number, error.
- `customerIdViaApi()` and `accountsViaApi()` from `utils/accounts-api.js`.
- `findAccountBalancesByUsername()` from `utils/accounts-db.js`, and `runSqlTool()` and `sqlString()` from `utils/db.js`.

`OPENING_DEPOSIT` in `utils/accounts-setup.js` is a fact from PARA-5, not a requirement. PARA-18 tests must never use it as an expected value (D1).

### What is new

Each is written test first, using `npm run test:red -- <file>`.

- **Page object:** a locator for the "Account Opened!" text inside the result section (P1).
- **Fixture:** `openAccountPage` in `fixtures/test.js`, so tests do not build the page object themselves.
- **API helper:** `createAccountViaApi(request, customerId, type, fromAccountId)`. It returns the new account number from the response and throws an error if the response holds no account. It asserts no status code (D3).
- **Database helper:** one SELECT that returns every TRANSACTION row of the customer's accounts with its row ID, account, credit or debit, and amount, through `runSqlTool()`. It fails on a row it cannot read, never skips it. The names come from P5 and P6.

### Time limits

`utils/db.js` can wait up to 60 s per query, and a test stops after 30 s by default. The database test runs up to three queries (TRANSACTION rows before, TRANSACTION rows after, ACCOUNT rows after). It gets 60 s for each query plus 60 s for the page, set through Playwright's own timeout setting in its own `describe` block only. This is a limit, not a wait. `utils/db.js` and the global limit stay as they are.

## 5. Approach per story

### PARA-18: Open a checking or savings account

Every opening, through the page or the API, follows the same pattern:

1. Setup registers the customer and, if needed, opens extra accounts (D7).
2. The test logs in through the UI and reads Accounts Overview: the list of account numbers and their balances. This is "before".
3. The test opens the account (page or API), choosing the type and the funding account.
4. The test opens Accounts Overview again and reads "after".

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | Choose the type and the funding account, click Open New Account. Check that "Account Opened!" is visible word for word (D4), that a new account number is visible with it, and that the error section is not visible. The number must not be in the "before" list (D4). | Positive |
| AC2 | UI | In "after", the shown number must appear, and the list must be "before" plus exactly that number (D4, N2). Its balance must equal the funding account's loss, to the cent, and be greater than zero (D1). The type is read where the app shows it and must be the one chosen (N3). | Positive, boundary |
| AC3 | UI | The chosen funding account's balance in "after" must be lower than in "before", by exactly the new account's balance (D1). Every other account of the customer keeps its balance (N1). | Positive, negative |
| AC4 | API | Get `customerId` and `fromAccountId` as verified in P4, call POST `createAccount` with them and the type value from P3. The response must hold an account number (D3). Then apply the AC1 number check and the AC2 and AC3 checks on Accounts Overview, as for the page. | Positive |
| AC5 | DB | Open an account through the page. Read the customer's ACCOUNT rows: exactly one new row, with the shown number, belonging to the customer, with the balance shown on the overview. Read the customer's TRANSACTION rows before and after the opening: the new row IDs must be exactly one credit in the new account and one debit in the funding account, each for the amount of D1 (D2, N1). | Positive, negative |

**Combinations to cover (D5).** Across the UI tests: CHECKING funded from the first account, SAVINGS funded from the first account, and at least one opening funded from a second account opened in setup. Across the API tests: both types, at least one funded from a second account. The database test may use either funding account; the before-and-after comparison works with both.

**Positive area:** each type, each kind of funding account, confirmation text and number, balances on the overview, rows in the database.

**Negative area:** no criterion describes an error, so negatives are checked inside the positive tests: the error section is not visible; the number shown is not an old one; no other account changes; no extra TRANSACTION row exists. Error inputs are out of scope (section 2).

**Boundary area:**

- A customer with only the account from registration (the smallest case).
- A funding account that is not the first one, and one that already holds transactions from setup.
- Balances with cents: comparisons are to the cent, so a loss of one cent is noticed.
- A second opening for the same customer: its number must be new compared with every earlier account, including one opened in setup.
- Funding accounts whose balance is below the deposit, or zero, are out of scope (D5).

**Message (AC1):** pages of this app hold hidden sections, so being present in the page is not enough. "Account Opened!" must be visible, and is compared as exact text (PARA-4 D3).

**API success (AC4):** no status code is asserted (D3). The call counts as successful when the response holds the new account's number and that account passes the D3 checks. A response with no account fails the test.

## 6. Test data

- Each test gets its own customer from `generateCustomer()`, registered through `runSetup()`. No test uses data from another test.
- Extra funding accounts are opened in setup through `runSetup()`, and are reported as "SETUP ERROR" if that fails (D7). The opening under test is always done by the test itself.
- All details are made up, since screenshots, videos and the public repository may contain them.
- No fixed amounts are expected. The amount comes from the before-and-after readings (D1).
- Created customers, accounts and transactions stay in the database. No cleanup method has been approved.

| Data set | Needed for | How the test creates it |
|---|---|---|
| DS-A: a customer with the registration account only | AC1 to AC3 (first account as funding), AC4, AC5 | `runSetup()` with an empty script; the test opens the account itself |
| DS-B: a customer with the registration account and a second account | AC1 to AC3 and AC4 with a funding account other than the first (D5) | `runSetup()` with one `openAccount()` in setup |

If a DS-B setup fails while opening its second account, the same fault probably affects DS-A tests too, where it shows as a test failure. Investigate it from there.

## 7. Prerequisites and constraints

### Facts to verify

None of these is confirmed. They are checked against the local app when the first test that needs them is automated, and the result is recorded in the test cases. They are assumptions until then.

| ID | To verify | Assumption until then | Needed for |
|---|---|---|---|
| P1 | Where "Account Opened!" and the new number are on the page. | Both inside the result section `#openAccountResult`; the number in `#newAccountId`. | AC1 |
| P2 | Address of POST `createAccount`, whether it needs a logged-in session, and how the response is formatted. | `services/bank/createAccount` under the base address, with the three values as query parameters, like the GET endpoints (PARA-5 P1). No session needed. Response holds the new account with its ID. | AC4 |
| P3 | Which values `newAccountType` takes for CHECKING and SAVINGS. | Not known. Read from the app's own description of the service, or from the values of the page's type list. | AC4 |
| P4 | How `customerId` and `fromAccountId` are obtained. | `customerId` from the login API (`customerIdViaApi()`, PARA-5 P7). `fromAccountId` is the account number shown on Accounts Overview. | AC4 |
| P5 | Name of the TRANSACTION table and of its columns for row ID, account, credit or debit, and amount, and whether the table name must be quoted in SQL. | Table `TRANSACTION`, columns `ID`, `ACCOUNT_ID`, `TYPE`, `AMOUNT`. Read from `INFORMATION_SCHEMA.COLUMNS` with a SELECT. | AC5 |
| P6 | How credit and debit are stored in the type column. | Not known. Verify once by comparing the rows of a setup transfer with the transactions API (`transactionsViaApi()`), which gives "Credit" or "Debit". | AC5 |
| P7 | Where the type of an account can be read: Account Activity, the accounts API, and the ACCOUNT table. | Account Activity shows it (PARA-17 AC1); the accounts API returns a `type` field. | N3 |
| P8 | That the funding account list on the page holds the account numbers as option text. | Yes, as `OpenAccountPage.openAccount()` already selects by label. | AC1 to AC3 |

### Constraints when running tests

- **PARA-31 and PARA-32** are open and can make a registration in setup fail at random when tests run in parallel. Do not add retries: they would hide the defects. A "SETUP ERROR" that matches one of them is reported as such, not as a PARA-18 failure.
- **Keep `fullyParallel` off, and run one test command at a time.** Different files can still run at the same time locally, so run one file at a time while automating. Jenkins uses one worker.
- **Do not run tests during the nightly Jenkins build**, between 02:00 and 02:59. Both use the same ParaBank.
- **Never call the app's database reset or clean services.**
- **SqlTool must be in the running container** for AC5, as described in the PARA-4 test plan, section 7.
- **Time zone (PARA-34):** the container runs in UTC and this computer in US Eastern time. No date is asserted in this epic. Any date read for diagnosis, for example from a TRANSACTION row, is a UTC date.
- **The repository is public.** No email address, Jira site address, account ID or local user path goes into any file.

## 8. Open questions and assumptions

N1 to N3 below were answered "yes" by the user on 2026-12-20. They are user decisions now, not assumptions. A failure on one of them is a possible defect, like any other.

### Found while planning

| ID | Question | Answer |
|---|---|---|
| N1 | May a test assert that the customer's other accounts keep their balance and get no TRANSACTION row? Jira and D2 speak only of the new and the funding account. | **Yes, user decision 2026-12-20.** Asserted in TC-PARA-18-11, check 3 of TC-PARA-18-10, check 4b of TC-PARA-18-13, check 2 of TC-PARA-18-15 and check 2 of TC-PARA-18-18. |
| N2 | May a test assert that exactly one account is added per opening? | **Yes, user decision 2026-12-20.** Asserted in TC-PARA-18-07, check 1 of TC-PARA-18-15 and check 1 of TC-PARA-18-18. |
| N3 | May a test assert that the new account has the type that was chosen? AC1 says the type is chosen, but no criterion says where the result shows it. | **Yes, user decision 2026-12-20.** Asserted where P7 shows the type, in TC-PARA-18-08 and TC-PARA-18-14. |

### Not specified (PARA-5 D11, carried over)

Nothing is asserted about these points:

- the amount of the minimum deposit, and whether it differs by type (D1)
- format of the account number, and whether it is a link
- where on the page the number is shown, beyond being visible with the confirmation
- which type and funding account the form chooses by default
- order of the accounts on Accounts Overview
- the API's status code, response format, and any field other than the account number
- dates and descriptions of the new transactions
- whether the funding account may have the same type as the new one
- what happens with a funding account that holds too little money (D5)

## 9. Entry and exit criteria

### Entry

- The user has approved this plan (given in advance on 2026-12-20).
- Test cases exist and `case-evaluator` has passed them.
- The local app is running, the smoke test passes and no Jenkins build is running.
- The facts in section 7 that the criterion needs have been verified.
- For AC5, SqlTool is in the container.

### Exit

- Every criterion has at least one test case and a row in `docs/rtm/PARA-6.md`.
- Both types and a funding account other than the first are covered, through the page and the API (D5).
- Every automated test was first seen to fail for the right reason, and has since been run in full.
- Every remaining failure is explained. App bugs have a defect, and their assertions are unchanged.
- Failures caused by PARA-31 or PARA-32 are named as such, and the affected tests have also had a complete run without a setup error.
- No test bugs remain open.
- P1 to P8 are verified and recorded in the test cases.
- N1 to N3 are answered (done: all "yes", user, 2026-12-20).
- `second-auditor` has given its verdict on the epic.

## 10. Order of work

1. P1 and P8, the "Account Opened!" locator and the `openAccountPage` fixture.
2. AC1, AC2 and AC3 with DS-A: CHECKING, then SAVINGS. Then with DS-B (D5). P7 and the type check (N3).
3. P5 and P6, the TRANSACTION helper, then AC5.
4. P2 to P4, the API helper, then AC4 with both types and DS-B.

## 11. Coverage of the acceptance criteria

| Story | AC | Criterion in short | Level | Depends on | Status |
|---|---|---|---|---|---|
| PARA-18 | AC1 | "Account Opened!" with the new account number | UI | D4, D5, D6, P1, P8 | Planned |
| PARA-18 | AC2 | New account in Accounts Overview with the deposit as balance | UI | D1, D4, D5, N2, N3, P7 | Planned |
| PARA-18 | AC3 | Funding account drops by the same amount | UI | D1, D5, N1 | Planned |
| PARA-18 | AC4 | POST `createAccount` creates the account | API, then checked on Accounts Overview | D1, D3, D4, D5, P2, P3, P4 | Planned |
| PARA-18 | AC5 | New ACCOUNT row and matching TRANSACTION rows | DB, opening through the page | D1, D2, N1, N2, P5, P6 | Planned |

All 5 criteria have a place in this plan: 3 through the UI, 1 through the API and 1 through the database.
