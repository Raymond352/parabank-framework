# PARA-7 test plan: Transfer Funds

Source: `docs/context/PARA-7.md`, read from Jira on 2026-12-20, plus the user decisions below.
This plan sets the approach. Detailed test cases come in the next step.

## 1. Where expected results come from

Expected results come only from the Jira acceptance criteria (AC) and the user decisions in this section. They never come from what the app happens to do. If the app disagrees, it is a possible defect and the assertion stays.

References used in this plan:

- **D1 to D17**: user decisions for PARA-7. Dn answers question n of the context file. Decisions from earlier epics are written "PARA-4 D3", "PARA-6 D2" and so on.
- **Q1 to Q17**: the numbered questions in `docs/context/PARA-7.md`.
- **P1 to P8**: facts about the app to verify before or during automation. They say how to reach things, never what result to expect.
- **N1 to N8**: new points found while planning (N8 by case-evaluator). The user answered all eight on 2026-12-20 with the recommended answers (section 8); they are user decisions.

The epic has two stories with 9 criteria. Jira does not number them; the numbers follow Jira's order.

**PARA-19 — Transfer money between my accounts**

- AC1: Given a valid amount and two different accounts, when I click Transfer, then I see "Transfer Complete!" with the amount and both account numbers.
- AC2: The source balance decreases and the destination balance increases by the amount.
- AC3: Each account shows a new transaction ("Funds Transfer Sent" / "Funds Transfer Received").
- AC4: API: POST /transfer?fromAccountId&toAccountId&amount moves the money.
- AC5: DB: both ACCOUNT balances and two new TRANSACTION rows match.

**PARA-20 — Reject invalid transfers**

- AC1: Given an empty, zero, negative or non-numeric amount, then the transfer is refused with an error and no balance changes.
- AC2: Given an amount larger than the source balance, then the transfer is refused (verify actual behavior; log a bug if it's allowed).
- AC3: Given the same account as source and destination, then the transfer is refused (verify; log a bug if allowed).
- AC4: API: the same invalid inputs return an error status, not 200.

### User decisions, 2026-12-20 (not in Jira)

| ID | Decision | Settles |
|---|---|---|
| D1 | A valid amount is "greater than zero, up to two decimals, no maximum other than the source balance." | Q1 |
| D2 | "Transfer Complete!" is checked word for word (as PARA-4 D3 for quoted text). The amount shown is compared in cents; no display format is asserted. Both account numbers must be shown. | Q2 |
| D3 | Transfers to another customer's account are out of scope. At least one test transfers from a source that is not the customer's first account (as PARA-6 D5). | Q3 |
| D4 | "Refused with an error" means: "Transfer Complete!" is absent, the error section is visible, and no balance changes. A submit that the page blocks before sending also counts as refused. | Q4 |
| D5 | After a refusal, both balances (source and destination) are checked, and the other accounts too (D16). Transaction rows are not checked for refusals. | Q5 |
| D6 | Over-balance boundary: an amount one cent over the source balance is refused. Nothing asserts that an amount exactly equal to the balance is accepted. | Q6 |
| D7 | Same account: if the page allows submitting it, a refusal as in D4 is expected; if the page blocks it, that counts as refused. | Q7 |
| D8 | The bracketed "log a bug if it's allowed" in PARA-20 AC2 and AC3: "Yes, expect refusal". The expected result stays refusal; if the app allows the transfer, a defect is raised and the assertion is not changed. | Q8 |
| D9 | Activity rows: "Funds Transfer Sent" on the source and "Funds Transfer Received" on the destination, compared word for word, with the amount; "Yes, check Debit/Credit too": Debit on the source, Credit on the destination. | Q9 |
| D10 | No date is asserted, so PARA-34 does not fail PARA-7. PARA-5 N5 (same calendar day) applies only if a test reads a date from the API. | Q10 |
| D11 | Transfer API as PARA-6 D3: POST to `services/bank/transfer` (to verify, P4). No success status code is asserted. Success means the balances on Accounts Overview change by the amount and the two rows of D12 exist. | Q11 |
| D12 | DB rows as PARA-6 D2: exactly two new TRANSACTION rows, one Debit in the source and one Credit in the destination, each for the amount. Both ACCOUNT balances match the overview to the cent. | Q12 |
| D13 | API invalid inputs: all invalid cases of PARA-20 AC1 to AC3 count. Any 4xx or 5xx status passes as an error status, and 200 fails. Balances must also be unchanged. | Q13 |
| D14 | Levels: AC1 to AC3 of both stories through the UI, AC4 of both through the API, PARA-19 AC5 through the DB (as PARA-18). PARA-20 has no DB check. | Q14 |
| D15 | Setup through the app (`runSetup`), as PARA-5 D1 and PARA-6 D7. The setup helper `helper.transfer` is never used for the transfer under test. | Q15 |
| D16 | "Yes, extend to PARA-7": accounts that are neither source nor destination keep their balance, after a transfer and after a refused transfer. | Q16 |
| D17 | Logged-out visitors are out of scope (as PARA-5 D10, PARA-6 D6). The logged-in state is reached through the UI login. | Q17 |

### Carried over and still in force

| Decision | Source | Here |
|---|---|---|
| Expected results come only from Jira criteria and recorded user decisions, never from app behaviour. | PARA-5 and PARA-6 plans, section 1 | Whole plan. |
| Exact text is checked only where Jira quotes it. | PARA-4 D3 | "Transfer Complete!", "Funds Transfer Sent", "Funds Transfer Received" (D2, D9). No error wording. |
| The database is read-only: SELECT only, through `utils/db.js`. | PARA-4 D5, PARA-5 D9 | PARA-19 AC4 (rows of D11) and AC5. |
| Amounts are compared as whole cents with `toCents()`. | PARA-5 and PARA-6 plans, section 4 | Every amount and balance. |
| Everything else Jira leaves open stays "not specified", and nothing is asserted about it. | PARA-5 D11 | The list is in section 8. |
| Never call the app's database reset or clean services. | `.claude/rules/testing.md` | Whole epic. |
| Chrome headless only; tests independent and create their own data. | `.claude/rules/testing.md` | Whole epic. |

### Approvals, 2026-12-20

The user approved the work in advance. New helpers in `utils/` (a transfer API helper) and new page object locators need no further approval. The existing database helpers are SELECT only. Deleting anything, changing `.claude/` and calling the app's database reset or clean services still need the user each time.

## 2. Scope

### In scope

- PARA-19: transfer money between my accounts (5 criteria), through the page, the API and the database.
- PARA-20: reject invalid transfers (4 criteria), through the page and the API.

### Out of scope

| Left out | Why |
|---|---|
| Transfers to another customer's account, through the page or the API | D3. No criterion covers them. A security question worth its own story. |
| Logged-out visitors, including PARA-33 on `transfer.htm` | D17. PARA-4 and PARA-33 already cover them. |
| Whether an amount exactly equal to the source balance is accepted | D6. Jira does not say. |
| Transaction rows after a refused transfer | D5. Only balances are checked for refusals. |
| A DB check for PARA-20 | D14. The story has no DB criterion and no db label. |
| Dates of the new transactions | D10. No criterion mentions them; keeps PARA-34 out of the way. |
| Amounts with more than two decimals, and a missing API parameter | Not among the invalid inputs Jira lists; left out by user decision (N5, N6). |
| API errors other than the invalid inputs of PARA-20 AC1 to AC3: unknown account, wrong parameter names | No criterion covers them. |
| Error wording and place of the error | D4. Jira quotes no error text. |
| Everything listed as "not specified" in section 8 | PARA-5 D11, carried over. |
| Performance, accessibility, and browsers other than Chrome | Not in the criteria. The project uses Chrome only. |
| Database reset or clean services | They wipe all test data and must not be called. |

## 3. Risks, highest first

| # | Risk | How the tests address it |
|---|---|---|
| R1 | Money is lost or created: the destination receives a different amount from what the source lost, or a rounding difference on cents. | Every transfer reads all balances before and after on Accounts Overview, in cents. The source must drop by exactly the amount and the destination rise by exactly the amount (PARA-19 AC2). The DB test checks that the Debit and the Credit carry that amount and that ACCOUNT matches the overview (D12). Amounts with cents are used. |
| R2 | An invalid transfer is carried out: a negative amount moves money the other way, an over-balance amount makes the balance negative, or a same-account transfer creates rows or changes the balance. | PARA-20 AC1 to AC3 cover empty, zero, negative, non-numeric, one cent over (D6) and same account (D7), each through the page and the API (D13). After each, the source, the destination and every other account keep their balance (D5, D16). If the app allows it, the assertion stays and a defect is raised (D8). |
| R3 | A refusal is only partly applied: the error shows, but one side has already been debited or credited. | The refusal check is never only the error section: both balances and the other accounts are read after the attempt on a freshly opened overview (D4, D5, D16). |
| R4 | The chosen accounts are ignored: the money leaves the first account, or arrives in the wrong account. | D3: at least one transfer through the page and one through the API use a source that is not the first account. Every customer in a PARA-19 test has a third account that must keep its balance (D16). |
| R5 | The confirmation misleads: "Transfer Complete!" after a refusal, or a confirmation with a wrong amount or wrong numbers. | AC1 checks the text word for word, the amount in cents and both numbers inside the visible result section (D2, P1). Every refusal checks that "Transfer Complete!" is absent (D4). Where the page labels the roles, the source is also checked as "from" and the destination as "to" (N1). |
| R6 | Transactions are missing, swapped or wrong: "Sent" on the destination, Credit on the source, or a wrong amount. | AC3 checks each account's own row word for word, with amount and column (D9). AC5 compares TRANSACTION rows before and after by row ID: exactly one Debit in the source and one Credit in the destination (D12). |
| R7 | The API and the page behave differently: the API accepts what the page refuses, or answers 200 to an invalid input. | PARA-20 AC4 repeats every invalid case of AC1 to AC3 through the API: an error status and unchanged balances (D13). PARA-19 AC4 applies the same balance and row checks as the page (D11). |
| R8 | A check passes too early: a refusal test reads the balances before the request has been processed, or reads the hidden result or error section. | After each attempt the test waits for a visible outcome (result or error section) or confirms that the page sent no transfer request (P2), and only then opens Accounts Overview again. Text must be visible, not only present. |
| R9 | A defect in Transfer Funds is reported as SETUP ERROR, or a setup failure looks like a PARA-7 defect. | D15: the transfer under test is never done by `runSetup`. New PARA-7 data sets open accounts in setup but make no setup transfers, so a transfer defect always shows as a test failure. Setup failures from PARA-31 or PARA-32 stay "SETUP ERROR". No retries. |
| R10 | Registration in setup fails at random when tests run in parallel (PARA-31, PARA-32). | `fullyParallel` stays off, one file at a time while automating, no retries. A matching SETUP ERROR is named as such (section 7). |
| R11 | A date is compared and PARA-34 fails PARA-7 tests west of UTC. | D10: no date is asserted. Rows are identified by description, amount and column, never by date. |
| R12 | A database query outlasts the test's time limit, so the failure is unclear. | `utils/db.js` waits up to 60 s per query. DB tests get their own `describe` block with a longer limit (section 4). |
| R13 | An assumption in this plan is wrong: page structure, how the page blocks invalid input, the API address or amount format. | Listed as P1 to P8 and verified before the first test that needs them. A test that fails on an assumption goes to the user before any defect is reported. |
| R14 | Test data makes a check ambiguous: a transfer amount equal to an opening deposit or to another amount in the test, so the "new" activity row cannot be told apart. | Each test uses amounts that differ from each other and from any amount moved in setup. The activity list is read before and after (section 5). |

## 4. Test levels

| Level | Used for | Tools |
|---|---|---|
| UI | PARA-19 AC1 to AC3, PARA-20 AC1 to AC3, and the balance checks after every API call | Playwright, headless Chrome, page objects, `fixtures/test.js` |
| API | PARA-19 AC4, PARA-20 AC4 | Playwright's built-in request support. The result is checked on Accounts Overview (D11, D13) and, for PARA-19 AC4, in the TRANSACTION rows (D11, D12). |
| DB | PARA-19 AC5 | `utils/db.js`, SELECT only. The transfer is done through the page in the same test (D14). |

Amounts are compared as whole cents with `toCents()`, so rounding of decimals in JavaScript cannot cause or hide a difference. Text that cannot be read as an amount fails the test.

### What is reused

- `generateCustomer()` from `utils/customer.js`, and `runSetup()` from `utils/accounts-setup.js` with `openAccount()` only (D15).
- `logInToOverview()` and `openActivity()` from `utils/session.js` for the UI login (D17) and the activity page.
- `OverviewPage.readTable()` for numbers and balances before and after.
- `TransferPage` from `pages/transfer.page.js`: amount, lists, button, `result`, `error`, `outcome`.
- `ActivityPage` from `pages/activity.page.js`: `filter()`, `readRows()`, `rowWithAmount()` (Debit in column 3, Credit in column 4).
- `findTransactionsByUsername()` from `utils/transactions-db.js` (TRANSACTION columns and TYPE 0 Credit / 1 Debit verified 2026-12-20, PARA-6 P5 and P6) and `findAccountBalancesByUsername()` from `utils/accounts-db.js`.

`OPENING_DEPOSIT` and the amounts inside existing builders (`buildDsB`, `buildDs2` and so on) are setup data, never expected values.

### What is new

Each is written test first, using `npm run test:red -- <file>`.

- **Page object:** locators inside `#showResult` for the "Transfer Complete!" text, the amount and the two account numbers (P1).
- **Fixture:** `transferPage` in `fixtures/test.js`, so tests do not build the page object themselves.
- **Setup builders:** DS-T2 and DS-T3 (section 6), opening accounts only, with no setup transfer (R9).
- **API helper:** `transferViaApi(request, fromAccountId, toAccountId, amount)`. It returns the status and the body and asserts nothing itself. The success test asserts no status (D11); the invalid-input tests assert 4xx or 5xx (D13).

### Time limits

`utils/db.js` can wait up to 60 s per query, and a test stops after 30 s by default. PARA-19 AC4 and AC5 each run up to three queries (TRANSACTION rows before, TRANSACTION rows after, ACCOUNT rows after). They get 60 s for each query plus 60 s for the pages, set through Playwright's own timeout setting in their own `describe` block only. This is a limit, not a wait. `utils/db.js` and the global limit stay as they are.

## 5. Approach per story

Every transfer or attempt, through the page or the API, follows the same pattern:

1. Setup registers the customer and opens the extra accounts (D15). No transfer in setup.
2. The test logs in through the UI (D17) and reads Accounts Overview: every account number and balance. This is "before".
3. The test makes the transfer or the attempt (page or API).
4. The test waits for the outcome (R8), opens Accounts Overview again and reads "after".

### PARA-19: Transfer money between my accounts

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | Enter a valid amount (D1), choose two different accounts, click Transfer. Inside the visible result section: "Transfer Complete!" word for word, the amount equal to the entered amount in cents, and both account numbers visible (D2, P1). The error section is not visible. | Positive, boundary |
| AC2 | UI | In "after", the source is lower than "before" by exactly the amount and the destination higher by exactly the amount, to the cent. Every other account keeps its balance (D16). | Positive |
| AC3 | UI | Read each account's activity list (month and type "All") before and after the transfer. After, the source has a new row "Funds Transfer Sent" with the amount under Debit, and the destination a new row "Funds Transfer Received" with the amount under Credit; descriptions word for word (D9). No date is read (D10). Exactness of the number of rows is left to AC5 (D12). | Positive, negative |
| AC4 | API | Call POST `services/bank/transfer` with the two account numbers from the overview and the amount (P4). No status is asserted (D11). Then the AC2 checks on Accounts Overview, and the D12 rows: exactly two new TRANSACTION rows, one Debit in the source and one Credit in the destination, each for the amount. | Positive |
| AC5 | DB | Transfer through the page. Read the customer's TRANSACTION rows before and after: the new row IDs must be exactly one Debit in the source and one Credit in the destination, each for the amount, and nothing else (D12). Read ACCOUNT rows after: the two balances equal the overview, to the cent. | Positive, negative |

**Combinations to cover (D3).** Across the UI tests: a transfer from the first account (A to B) and at least one from an account that is not the first (B to C). Across the API tests: at least one from an account that is not the first. The third account of DS-T3 is always the "other account" of D16.

**Positive area:** valid amounts with two decimals, one decimal and none (D1); first and non-first source; confirmation, balances, activity rows, API, DB rows.

**Boundary area (positive):**

- The smallest valid amount, 0.01 (D1).
- An amount one cent below the source balance read on "before" (D1: no maximum other than the source balance).
- Nothing is asserted about an amount equal to the balance (D6).

**Negative area inside the positive tests:** the error section is not visible; no other account changes (D16); no extra TRANSACTION row (D12).

**Message (AC1):** the app's pages hold hidden sections, so being present is not enough. The text must be visible and compared exactly (PARA-4 D3). The amount is read and compared in cents, without asserting its display format (D2).

### PARA-20: Reject invalid transfers

The customer has three accounts (DS-T3). Each attempt uses a source with a known positive balance and a different destination (except AC3).

A refusal through the page means, per D4: "Transfer Complete!" is not visible, the error section is visible, and the source, the destination and every other account keep their balance (D5, D16). If the page blocks the submit before sending (P2), that also counts as refused, with the same balance checks; some error must then be visible, in the error section or next to the field, and its wording is not asserted (N2). Transaction rows are not checked (D5).

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | One attempt per kind of amount: empty, zero ("0" and "0.00"), negative (for example "-0.01" and a larger one), non-numeric (letters). Each must be refused as above (D4). How the field takes non-numeric text is P7 (N3). | Negative, boundary |
| AC2 | UI | Read the source balance on "before" (N7), enter that balance plus 0.01, submit. Refused as above (D6). If the transfer is made, the assertion stays and a defect is raised (D8). | Negative, boundary |
| AC3 | UI | Choose the same account in both lists (P3). If the page sends it, the refusal as above is expected; if the page blocks it, that counts as refused (D7). Balances as above. If the transfer is made, a defect is raised (D8). | Negative |
| AC4 | API | Every invalid case of AC1 to AC3 through POST `transfer`: empty, zero, negative, non-numeric amount (N5 for "empty"), one cent over the source balance, and the same account. Each answer must have a 4xx or 5xx status; 200 fails (D13, N4). Afterwards the balances on Accounts Overview are unchanged, including the other accounts (D13, D16). | Negative, boundary |

**Boundary area:** zero as "0" and "0.00"; the smallest negative "-0.01"; one cent over the balance (D6). Equal to the balance is not tested (D6).

**Order inside a test:** one invalid attempt per test, so that a transfer that is wrongly carried out cannot change the starting balances of the next attempt.

## 6. Test data

- Each test gets its own customer from `generateCustomer()`, registered through `runSetup()`. No test uses data from another test.
- Extra accounts are opened in setup with `openAccount()`, and failures there are "SETUP ERROR". No setup transfer, so that the transfer feature is tested only by the test itself (D15, R9).
- Amounts are typed as text with a point, for example "25.50" (repository fact in `pages/transfer.page.js`, not a requirement). Within a test, amounts differ from each other and from the opening deposits (R14).
- Balances are never fixed in the test: they are read on "before". The over-balance and "one cent below" amounts are computed from that reading.
- All details are made up, since screenshots, videos and the public repository may contain them.
- Created customers, accounts and transactions stay in the database. No cleanup method has been approved.

| Data set | Needed for | How the test creates it |
|---|---|---|
| DS-T3: a customer with the registration account A and two accounts B and C opened from A | Every PARA-19 and PARA-20 test: source, destination and one "other account" (D3, D16) | New builder: `runSetup()` with two `openAccount()` calls, no transfer |
| DS-T2: a customer with A and B opened from A | Optional, only if a test needs no third account | New builder: `runSetup()` with one `openAccount()` call, no transfer |

If DS-T3 setup fails while opening an account, the cause is in Open New Account (PARA-6), not in Transfer Funds. Investigate it there.

## 7. Prerequisites and constraints

### Facts to verify

None of these is confirmed for transfers. They are checked against the local app when the first test that needs them is automated, and the result is recorded in the test cases.

| ID | To verify | Assumption until then | Needed for |
|---|---|---|---|
| P1 | Where "Transfer Complete!", the amount and the two account numbers are in the result section, and whether the numbers are labelled as from and to. | All inside `#showResult`: the text as a heading, the amount and each number in its own element. | PARA-19 AC1 |
| P2 | Whether the page blocks a submit before sending (empty, non-numeric, same account), how it shows that, and which request the page sends for a transfer, so a test can tell "blocked" from "sent". | The page sends one request to the app's transfer service on submit; any blocking is done by the page's own checks. | PARA-20 AC1, AC3 |
| P3 | Whether the "from" and "to" lists both offer every account, so the same account can be chosen in both, and list the numbers as option text. | Yes. `TransferPage.transfer()` already chooses by label. | PARA-19 AC1, PARA-20 AC3 |
| P4 | Address of POST `transfer`, parameter names, amount format, whether it needs a logged-in session, and how the response looks. | `services/bank/transfer` under the base address, with `fromAccountId`, `toAccountId`, `amount` as query parameters, amount as text with a point, no session (as `createAccount`, PARA-6 P2). Read from the app's service description (`services/bank?_wadl`). | PARA-19 AC4, PARA-20 AC4 |
| P5 | That a new transfer appears on the activity page with month and type "All", with its description in the description column and its amount under Debit or Credit. | Yes, as `ActivityPage.readRows()` and `rowWithAmount()` read them (PARA-5). | PARA-19 AC3 |
| P6 | That `findTransactionsByUsername()` and `findAccountBalancesByUsername()` read transfer rows as they read opening rows. | Yes: verified 2026-12-20 for TRANSACTION (PARA-6 P5, P6) and ACCOUNT (PARA-5 P4). | PARA-19 AC4, AC5 |
| P7 | What the amount field is (text or number input) and whether it holds non-numeric text, "-" and empty input. | A text field that holds any text. | PARA-20 AC1 |
| P8 | How the account lists are filled after the page loads, so the test waits for them. | After loading, as `TransferPage.waitForAccounts()` already handles. | Every page transfer |

### Constraints when running tests

- **PARA-31 and PARA-32** are open and can make a registration in setup fail at random when tests run in parallel. Do not add retries: they would hide the defects. A "SETUP ERROR" that matches one of them is reported as such, not as a PARA-7 failure.
- **Keep `fullyParallel` off, and run one test command at a time.** Different files can still run at the same time locally, so run one file at a time while automating. Jenkins uses one worker.
- **Do not run tests during the nightly Jenkins build**, between 02:00 and 02:59. Both use the same ParaBank.
- **Never call the app's database reset or clean services.**
- **SqlTool must be in the running container** for PARA-19 AC4 and AC5, as described in the PARA-4 test plan, section 7.
- **`utils/db.js` waits up to 60 s per query.** DB-reading tests need the longer limit of section 4.
- **Time zone (PARA-34):** the container runs in UTC and this computer west of UTC. No date is asserted in this epic (D10). Any date read for diagnosis is a UTC date.
- **The repository is public.** No email address, Jira site address, account ID or local user path goes into any file.

## 8. Questions for the user (all answered) and points not specified

### Found while planning

These were not settled by Jira or by D1 to D17. The user answered all eight on 2026-12-20 and accepted the recommended answer for each, so the answers below are user decisions, not assumptions. A failure on one of them is a possible defect, like any other.

| ID | Question | Answer (user decision, 2026-12-20) |
|---|---|---|
| N1 | PARA-19 AC1 says "both account numbers". May a test also check that each number is shown in its role, the source as "from" and the destination as "to"? A swapped confirmation would pass a plain "both shown" check. | Yes, where the page labels the roles (P1). If the page does not label them, only "both shown" is checked. |
| N2 | D4 counts a blocked submit as refused. PARA-20 AC1 says "refused **with an error**". Must some error then be visible (the error section or a message at the field), or is "nothing sent, no balance change" enough? | Some error must be visible, in the error section or next to the field. Its wording is not asserted. |
| N3 | If the amount field cannot hold non-numeric text at all (P7), how is the UI non-numeric case judged? | The test types the text and submits as any customer would. The same refusal rule applies (D4, N2). The RTM notes that the field refused the text. The raw value is also covered through the API (PARA-20 AC4). |
| N4 | D13 says 4xx or 5xx passes and 200 fails. What about other statuses, such as 201, 204 or a 3xx redirect? | They fail, because they are not error statuses. |
| N5 | What is "an empty amount" through the API: `amount=` with an empty value, or no `amount` parameter at all? | An empty value. A missing parameter is out of scope. |
| N6 | D1 defines a valid amount as up to two decimals, but PARA-20 AC1 does not list "more than two decimals" as an invalid input. Is an amount such as 10.005 tested? | No, out of scope. Nothing is asserted about it. |
| N7 | Q6 also asked which balance counts for "larger than the source balance"; the answer did not say. Is it the balance on Accounts Overview read just before the attempt? | Yes. It equals ACCOUNT.BALANCE (PARA-5 D3, checked by PARA-16 AC5). |
| N8 | Found by case-evaluator. PARA-20 AC3 (same account): if the page does not let the customer pick the same account in both the "from" and "to" lists at all, so there is nothing to submit and maybe no error, what does the test expect? | Counts as refused (user decision 2026-12-20): the transfer is impossible. The case passes if the same account cannot be picked in both lists and no balance changes. N2 (visible error) applies only when a submit is possible and blocked. |

### Not specified (PARA-5 D11, carried over)

Nothing is asserted about these points:

- the wording, place and style of any error (D4)
- the display format of the amount and of the account numbers (D2)
- the order of the two numbers on the confirmation (N1 checks their from/to roles only where the page labels them)
- which accounts the lists choose by default
- order of the accounts on Accounts Overview and of the rows on the activity page
- dates of the new transactions (D10)
- the API's success status code and response format (D11), and its error body
- whether an amount equal to the source balance is accepted (D6)
- transaction rows after a refused transfer (D5)

## 9. Entry and exit criteria

### Entry

- The user has approved this plan (given in advance on 2026-12-20). N1 to N8 are answered (done: the user accepted the recommended answers on 2026-12-20).
- Test cases exist and `case-evaluator` has passed them.
- The local app is running, the smoke test passes and no Jenkins build is running.
- The facts in section 7 that the criterion needs have been verified.
- For PARA-19 AC4 and AC5, SqlTool is in the container.

### Exit

- Every criterion of PARA-19 and PARA-20 has at least one test case and a row in `docs/rtm/PARA-7.md`.
- A source other than the first account is covered through the page and the API (D3).
- Every invalid case of PARA-20 AC1 to AC3 is covered through the page and the API (D13).
- Every automated test was first seen to fail for the right reason, and has since been run in full.
- Every remaining failure is explained. App bugs have a defect quoting the criterion and the decision, and their assertions are unchanged (D8).
- Failures caused by PARA-31 or PARA-32 are named as such, and the affected tests have also had a complete run without a setup error.
- No test bugs remain open.
- P1 to P8 are verified and recorded in the test cases.
- `second-auditor` has given its verdict on the epic.

## 10. Order of work

1. P1, P3 and P8, the result locators and the `transferPage` fixture, the DS-T3 builder.
2. PARA-19 AC1 and AC2: from A, then from B (D3), then the boundary amounts.
3. P5, then PARA-19 AC3.
4. P6, then PARA-19 AC5.
5. P4, the `transferViaApi` helper, then PARA-19 AC4.
6. P2 and P7, then PARA-20 AC1, AC2 and AC3.
7. PARA-20 AC4.

## 11. Coverage of the acceptance criteria

| Story | AC | Criterion in short | Level | Depends on | Status |
|---|---|---|---|---|---|
| PARA-19 | AC1 | "Transfer Complete!" with the amount and both account numbers | UI | D1, D2, D3, D17, N1, P1, P3, P8 | Planned |
| PARA-19 | AC2 | Source drops and destination rises by the amount | UI | D1, D3, D16, P8 | Planned |
| PARA-19 | AC3 | "Funds Transfer Sent" / "Funds Transfer Received" in each account | UI | D9, D10, P5 | Planned |
| PARA-19 | AC4 | POST `transfer` moves the money | API, then checked on Accounts Overview and in TRANSACTION | D3, D11, D12, D16, P4, P6 | Planned |
| PARA-19 | AC5 | Both ACCOUNT balances and two new TRANSACTION rows match | DB, transfer through the page | D12, D16, P6 | Planned |
| PARA-20 | AC1 | Empty, zero, negative or non-numeric amount refused, no balance change | UI | D4, D5, D16, N2, N3, P2, P7 | Planned |
| PARA-20 | AC2 | Amount larger than the source balance refused | UI | D4, D5, D6, D8, D16, N7 | Planned |
| PARA-20 | AC3 | Same account as source and destination refused | UI | D4, D5, D7, D8, D16, P2, P3 | Planned |
| PARA-20 | AC4 | Same invalid inputs through the API return an error status, not 200 | API, then checked on Accounts Overview | D13, D16, N4, N5, P4 | Planned |

All 9 criteria have a place in this plan: 6 through the UI, 2 through the API and 1 through the database.
