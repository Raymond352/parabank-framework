# PARA-7 context: Transfer Funds

Source: Jira project PARA, read on 2026-12-20 by the context-researcher agent. Read-only: nothing in Jira was changed, commented on or moved. Local files read: `CLAUDE.md`, `.claude/rules/*.md`, `docs/context/PARA-5.md`, `docs/context/PARA-6.md`, `docs/test-plans/PARA-5.md`, `docs/test-plans/PARA-6.md`, `utils/accounts-setup.js`, `utils/accounts-db.js`, `utils/transactions-db.js`, `utils/accounts-api.js`, `utils/session.js`, `pages/transfer.page.js`, `pages/overview.page.js`, `fixtures/test.js`.

Story text and criteria are copied word for word from Jira. Jira does not number the criteria. The numbers AC1, AC2 and so on are added here, in Jira's order.

## Epic goal

**PARA-7 — Transfer Funds** (Epic, status: To Do, labels: none)

Epic description, verbatim:

> Customers can move money between their own accounts.

- Epic-level acceptance criteria: none in Jira.
- Comments on the epic: none.
- Issue links on the epic: none.
- Child stories: 2 (PARA-19, PARA-20). The JQL search `parent = PARA-7 ORDER BY key` returned exactly these two and reported no further pages. The JQL search `"Epic Link" = PARA-7` was not needed.

## Stories

### PARA-19 — Transfer money between my accounts

- Status: To Do
- Labels: api, db, ui
- Comments: none
- Issue links: none
- Story text, verbatim: As a customer, I want to transfer an amount from one of my accounts to another, so that I can move money where I need it.

Acceptance criteria, verbatim, in Jira's order:

- AC1: Given a valid amount and two different accounts, when I click Transfer, then I see "Transfer Complete!" with the amount and both account numbers.
- AC2: The source balance decreases and the destination balance increases by the amount.
- AC3: Each account shows a new transaction ("Funds Transfer Sent" / "Funds Transfer Received").
- AC4: API: POST /transfer?fromAccountId&toAccountId&amount moves the money.
- AC5: DB: both ACCOUNT balances and two new TRANSACTION rows match.

Level named by Jira: AC4 is API and AC5 is DB. Jira names no level for AC1, AC2 or AC3. The story carries the labels api, db and ui.

### PARA-20 — Reject invalid transfers

- Status: To Do
- Labels: api, negative, ui
- Comments: none
- Issue links: none
- Story text, verbatim: As the bank, I want invalid transfers to be rejected, so that balances stay correct.

Acceptance criteria, verbatim, in Jira's order:

- AC1: Given an empty, zero, negative or non-numeric amount, then the transfer is refused with an error and no balance changes.
- AC2: Given an amount larger than the source balance, then the transfer is refused (verify actual behavior; log a bug if it's allowed).
- AC3: Given the same account as source and destination, then the transfer is refused (verify; log a bug if allowed).
- AC4: API: the same invalid inputs return an error status, not 200.

Level named by Jira: AC4 is API. Jira names no level for AC1, AC2 or AC3. The story has no db label, and Jira names no DB criterion for it.

### Count

- PARA-19: 5 acceptance criteria.
- PARA-20: 4 acceptance criteria.
- Total: 9.

## Dependencies

- No issue links exist on PARA-7, PARA-19 or PARA-20. Jira does not link the two stories to each other.
- No story states that it depends on another story or on another epic.
- Neither story says how the customer is logged in. The story text does not mention a login. PARA-19 AC1 and PARA-20 AC1 to AC3 need a logged-in customer in practice. The earlier epics record the UI login (PARA-6 decision D6, PARA-5 question 12). This is question 17.
- PARA-19 AC1 needs two different accounts. Jira does not say how a customer gets a second account. The earlier decisions allow setup through the app (PARA-5 D1, PARA-6 D7). This is not a question for the user, because it is settled by those decisions and is not an expected result.
- PARA-20 AC1 ("no balance changes") and AC2 ("larger than the source balance") need the balances before the attempt. Jira does not say where a balance is read. The framework reads it on Accounts Overview (PARA-5, PARA-16).
- Within PARA-19, AC2 to AC5 check the result of the transfer in AC1. Within PARA-20, AC4 repeats the invalid inputs of AC1 to AC3 through the API.
- PARA-19 AC3 needs Account Activity to show the new transactions. Account Activity is covered by PARA-5 (PARA-17), which Jira does not link to PARA-7.

## Open questions for the user

Most important first. Each question quotes the wording that causes it. A recommended answer is given for each. None is answered here, and no expected result is taken from the recommendation until the user confirms it.

1. **What is a valid amount?** PARA-19 AC1 says "Given a valid amount". PARA-20 AC1 says "Given an empty, zero, negative or non-numeric amount". Jira does not say whether cents are allowed, how many decimal places are allowed, or whether there is a maximum. *Recommended:* a valid amount is greater than zero, with up to two decimal places (for example 25.50), and no maximum except the source balance (see question 6). The repository's `pages/transfer.page.js` already types the amount as text with a point, for example "25.50", and says this was verified on 2026-12-19. That is a repository fact, not a Jira requirement.

2. **The confirmation.** PARA-19 AC1 says "then I see "Transfer Complete!" with the amount and both account numbers." The text is quoted. *Recommended:* check "Transfer Complete!" word for word, as PARA-4 D3 and PARA-6 D4 did for quoted text. Check that both account numbers are shown. Read the amount and compare it in cents, so the display format (decimals, a currency sign) is not asserted, because Jira does not give it.

3. **Which accounts may be used, and which is the source?** PARA-19 story text says "from one of my accounts to another", and AC1 says "two different accounts". Jira does not say whether a transfer to an account of another customer is allowed or refused. *Recommended:* transfers to another customer's account are out of scope, because no criterion covers them. Also, at least one PARA-19 test should use a source account that is not the customer's first account, as PARA-6 D5 did for opening. Confirm both.

4. **What does "refused with an error" look like?** PARA-20 AC1, AC2 and AC3 each say "the transfer is refused" and AC1 says "with an error". Jira gives no wording, no place and no field for the error. *Recommended:* a transfer counts as refused when "Transfer Complete!" is not shown, the page's error section is visible, and no balance changes. No error wording is asserted, because Jira does not quote one. Also: if the page stops the submit before sending (for example an empty field), does that count as refused? *Recommended:* yes, when no transfer is made and no balance changes.

5. **What else must stay unchanged after a refusal?** PARA-20 AC1 says "no balance changes". Jira does not say whether other accounts or the transaction list must also stay unchanged. *Recommended:* check the balances of the two accounts before and after the refused attempt, and check that the customer's other accounts keep their balances (see question 16). Do not check transaction rows for refusals, since Jira asks only for balances.

6. **The boundary for "larger than the source balance".** PARA-20 AC2 says "Given an amount larger than the source balance". Jira does not say what happens with an amount exactly equal to the balance, nor which balance counts. PARA-5 D2 treats the available amount as equal to the balance for non-negative balances. *Recommended:* test an amount one cent more than the balance and expect a refusal. Do not assert that an amount equal to the balance is accepted, because Jira does not say so. Also confirm that the balance used is the one shown on Accounts Overview.

7. **The same account as source and destination.** PARA-20 AC3 says "Given the same account as source and destination, then the transfer is refused". The page may list the same account in both lists. *Recommended:* if the page lets the same account be chosen for both and the transfer is submitted, the refusal is shown as in question 4. If the page stops the submit, that counts as refused under question 4, and no balance changes. Confirm.

8. **The bracketed text in PARA-20 AC2 and AC3.** Both say "verify actual behavior; log a bug if it's allowed" or "verify; log a bug if allowed". The expected result stated in the criterion is refusal. *Recommended:* keep the expected result as refusal. If the app allows the transfer, raise a defect and do not change the assertion. The bracket tells the tester what to do with a defect, it does not change the expected result. Confirm that reading.

9. **"Each account shows a new transaction."** PARA-19 AC3 says "Each account shows a new transaction ("Funds Transfer Sent" / "Funds Transfer Received")." Jira does not say which page shows it, nor which of the two descriptions goes to which account, nor whether the amount or the credit or debit must also be shown. *Recommended:* check on the Account Activity page of each account (the page PARA-17 covers). The source shows "Funds Transfer Sent" and the destination shows "Funds Transfer Received". Both descriptions are compared word for word, since Jira quotes them (PARA-4 D3). Also check that the new row shows the transferred amount, and Debit in the source account and Credit in the destination account. This goes beyond the words "a new transaction", so it needs your confirmation.

10. **Dates.** Jira does not say which date a new transaction shows. The app's date display is open as PARA-34: Account Activity shows each transaction one day early west of UTC (see "Known app defects"). *Recommended:* no date is asserted in PARA-7, as PARA-6 did in its section 2. This keeps PARA-34 from failing PARA-7 tests. The same-day rule (PARA-5 N5) then applies only if a PARA-7 test reads a date from the API.

11. **The API for the transfer.** PARA-19 AC4 says "API: POST /transfer?fromAccountId&toAccountId&amount moves the money." Jira gives no base address, no login requirement, no format for the amount, no response format and no status code. *Recommended:* follow PARA-6 D3. The request goes to `services/bank/transfer` under the base address, with the three values as query parameters. That address is an assumption to verify (PARA-5 P1 verified the GET endpoints, and their base is `services/bank/`). No status code is asserted for success. The call counts as having moved the money when the balances on Accounts Overview change by the amount and the two transaction rows of question 12 exist. Confirm.

12. **"Both ACCOUNT balances and two new TRANSACTION rows match."** PARA-19 AC5 does not say what the balances must match, nor which two rows are expected. *Recommended:* follow PARA-6 D2, adapted to a transfer. Exactly two new TRANSACTION rows for the customer: one Debit in the source account and one Credit in the destination account, each for the transferred amount, and no other new row. Each of the two ACCOUNT.BALANCE values equals the balance shown on Accounts Overview, to the cent (PARA-5 D3). The repository's `utils/transactions-db.js` already reads these columns and maps TYPE 0 to Credit and 1 to Debit, marked as verified on 2026-12-20. That is a repository fact, not a Jira requirement. Confirm.

13. **Invalid inputs through the API.** PARA-20 AC4 says "API: the same invalid inputs return an error status, not 200." Jira does not say: (a) whether "the same invalid inputs" means only the amounts of AC1, or also the over-balance case of AC2 and the same-account case of AC3; (b) which status codes count as "an error status"; (c) whether balances must also be unchanged after the API call, as AC1 requires for the page. *Recommended:* (a) all the invalid cases of AC1 to AC3; (b) any 4xx or 5xx status counts as an error status, and 200 fails the test, with no other status asserted; (c) yes, the balances stay unchanged, as AC1 requires for the page. Confirm.

14. **The levels for each criterion.** Jira names the level only for PARA-19 AC4 (API) and AC5 (DB), and for PARA-20 AC4 (API). PARA-19 carries the labels api, db and ui. PARA-20 carries api, negative and ui, with no db label. *Recommended:* PARA-19 AC1 to AC3 through the UI, AC4 through the API, AC5 through the database. PARA-20 AC1 to AC3 through the UI, AC4 through the API, with no database check. This is the same mapping the user approved for PARA-18 (PARA-6 question 8). Confirm.

15. **Setup and the action under test.** Jira does not say how a test gets two accounts. The earlier decisions say setup may open accounts through the app, and that the action under test is done in the test and never through `runSetup`. *Recommended:* setup as PARA-5 D1 and PARA-6 D7 say. Note that the helper `transfer` in `utils/accounts-setup.js` wraps failures as "SETUP ERROR", so it must not be used for the transfer under test. No question is needed unless you want a different rule.

16. **Other accounts.** PARA-19 AC2 and AC5 speak only of the source and destination accounts. The user approved, for PARA-18 only, that a test may check that the customer's other accounts keep their balance and get no new TRANSACTION row (PARA-6 N1). *Recommended:* the same for PARA-7: yes, in PARA-19 and in PARA-20 (see question 5). Confirm for PARA-7.

17. **Logged-out visitors and the logged-in state.** Jira does not say what a logged-out visitor sees on a transfer page. PARA-33 (open) lists `transfer.htm` among the seven protected pages that show an internal error after logout. PARA-5 D10 and PARA-6 D6 leave logged-out visitors out of scope for their epics. *Recommended:* logged-out visitors are out of scope for PARA-7, and the logged-in state is reached through the UI login (PARA-6 D6). Confirm for PARA-7.

## Decisions from earlier epics that may carry over

| Decision | Source | Applies to transfers? |
|---|---|---|
| Expected results come only from the Jira acceptance criteria and recorded user decisions, never from what the app does. | PARA-5 test plan section 1, PARA-6 test plan section 1. | Yes. |
| Exact text is checked only where Jira quotes it. | PARA-4 D3, PARA-6 D4. | Yes: "Transfer Complete!", "Funds Transfer Sent" and "Funds Transfer Received" are quoted (questions 2 and 9). |
| The database is read-only: SELECT only, through `utils/db.js`. | PARA-4 D5, PARA-5 D9. | Yes, for AC5 of PARA-19. |
| Amounts are compared as whole cents, with `toCents()`. | PARA-5 and PARA-6 test plans, section 4. | Yes. |
| Negative balances are out of scope. | PARA-5 D2. | Yes, in part. No rule for a negative result is given, and PARA-20 AC2 refuses transfers that exceed the balance (question 6). |
| Undefined points stay unasserted. | PARA-5 D11, carried into PARA-6. | Yes. |
| Logged-out visitors are out of scope. | PARA-5 D10, PARA-6 D6. | Yes, with question 17 to confirm for PARA-7. |
| Logged-in state through the UI login. | PARA-6 D6. | Yes (question 17). |
| Setup through the app with `runSetup()`. The action under test is done in the test itself, never in setup. | PARA-5 D1, PARA-6 D7. | Yes. Also confirmed in the request for PARA-7 (question 15). |
| Second account for a funding or source choice, not the first account. | PARA-6 D5. | By analogy (question 3). |
| Matching TRANSACTION rows: exactly one credit and one debit. | PARA-6 D2. | By analogy (question 12). |
| Other accounts keep their balance and get no TRANSACTION row. | PARA-6 N1, approved only for PARA-18. | Not yet approved for PARA-7 (question 16). |
| API and page dates are the same calendar day. | PARA-5 N5, confirmed 2026-12-20. | Only if a PARA-7 test reads a date (question 10). |
| No status code asserted for the API success case; success is checked on Accounts Overview and the rows. | PARA-6 D3. | By analogy (question 11). |
| Each test creates its own data. Created data stays in the database, since no cleanup has been approved. The app's database reset and clean services are not called. | PARA-4 section 6, `.claude/rules/testing.md`. | Yes. |

## What already exists and could be reused

Read from `utils/`, `pages/`, `fixtures/test.js`. Nothing has been changed.

- **Setup with a second account and moves:** `utils/accounts-setup.js` has `runSetup(browser, baseURL, customer, script)`. It registers the customer, logs in through the UI in its own session and gives the script a `helper` with `accountA`, `openAccount(type, from)`, `transfer(amount, from, to)` and `readBalances()`. `readBalances()` returns cents for each account, through `toCents`.
  - `buildDsB` already gives a customer account A and a checking account B opened from A, with 150.25 moved from A to B. It is ready for PARA-19 setups.
  - `buildDs5` gives a customer with the registration account only. It is enough for the same-account case (PARA-20 AC3) and for the over-balance case, where the balance is read first.
  - `buildDs6` gives a customer with a savings account W that holds exactly zero. It would be needed only if question 6 asks for a zero-balance source.
  - Caution: `helper.transfer` and `helper.openAccount` wrap failures as "SETUP ERROR". They are for setup only, not for the action under test.
- **Transfer page object:** `pages/transfer.page.js` has `TransferPage` with `open()`, `transfer(amount, fromNumber, toNumber)`, `amount`, `fromSelect`, `toSelect`, `transferButton` (named "Transfer"), `result` (`#rightPanel #showResult`), `error` (`#rightPanel #showError`) and `outcome` (whichever is visible). It has no locator for the text "Transfer Complete!", nor for the amount or the account numbers in the result.
- **Fixtures:** `fixtures/test.js` provides `homePage`, `registerPage`, `lookupPage`, `menu`, `overviewPage`, `openAccountPage`, `activityPage`, `transactionPage`, `pages`, `protectedPage` and `registerCustomer`. It has no `transferPage` fixture, so a transfer test would have to build `new TransferPage(page)` itself, or the fixture would have to be added.
- **Accounts Overview:** `pages/overview.page.js` has `OverviewPage` with `open()`, `accountLink(number)` and `readTable()`, which returns `accounts` (number, balanceText, availableText), `totalText` and `unclassified`. It can read both balances before and after, as PARA-6 does.
- **Account Activity:** `utils/session.js` has `logInToOverview(pages, customer)` (UI login) and `openActivity(pages, number)`, which opens an account's activity page from Accounts Overview and waits for its first list. `pages/activity.page.js` and `pages/transaction.page.js` exist. Their locators were not re-read for this report.
- **Balances through the API:** `utils/accounts-api.js` has `customerIdViaApi(request, customer)` and `accountsViaApi(request, customerId)`, both GET-only. No helper exists for POST `/transfer`.
- **Balances and rows in the database:** `utils/accounts-db.js` has `findAccountBalancesByUsername(username)`, which reads ACCOUNT.ID and ACCOUNT.BALANCE as cents. `utils/transactions-db.js` has `findTransactionsByUsername(username)`, which returns every TRANSACTION row of the customer's accounts as `{ id, accountId, kind: 'Credit' | 'Debit', amountCents }`. Its column names and type mapping are recorded in the file as verified on 2026-12-20. Both helpers are SELECT only, through `runSqlTool()` in `utils/db.js`.
- **Amounts:** `utils/amount.js` has `toCents(value)`.
- **Customers:** `utils/customer.js` has `generateCustomer()`, as recorded in `docs/context/PARA-5.md`.

### Missing (noted, not designed)

- No API helper for POST `/transfer` (question 11).
- No page-level check of "Transfer Complete!" (question 2).
- No `transferPage` fixture.
- No check of the Account Activity rows for "Funds Transfer Sent" or "Funds Transfer Received" in a transfer test (question 9). PARA-17 is not automated for these yet.

## Known app defects that could affect these stories

All six are Jira Tasks labelled `bug`, with status To Do. None is linked to PARA-7, PARA-19 or PARA-20. No open defect names the transfer form or the POST `/transfer` endpoint.

- **PARA-29**, summary: "Registration accepts an empty Phone # field: no error is shown and the account is created". Affects PARA-13 AC2. Does not touch transfers.
- **PARA-30**, summary: "Customer lookup shows the username and password and logs the visitor in when the name, address, city, state or zip is wrong". Affects PARA-15 AC2. Does not touch transfers.
- **PARA-31**, summary: "Registration is refused with "This username already exists." for a new username when two customers register at the same moment". Affects PARA-13 AC1. It can make the registration in a setup fail at random, which is reported as "SETUP ERROR". This matters for every PARA-7 test, because each one registers a customer.
- **PARA-32**, summary: "Opening the registration and customer lookup pages at the same moment can give one visitor an internal error (500)". Affects PARA-13 and PARA-15. It can also make a registration in a setup fail at random.
- **PARA-33**, summary: "Protected pages show an internal error instead of redirecting to login after logout". Its list of seven affected pages includes `transfer.htm`, with an internal error after logout and a status of 500 for sessions that never logged in. It matters for PARA-7 only if logged-out access is tested (question 17). No PARA-7 criterion covers that.
- **PARA-34**, summary: "Account Activity shows each transaction one calendar day before the day it was made (API date is correct)". Its evidence uses a transfer between two accounts, but Jira lists it as affecting PARA-17 AC6 and AC2. It matters for PARA-7 only if a test reads the date of a transfer's transaction (question 10). PARA-7 has no criterion about dates.

## Surprising

- PARA-20 AC2 and AC3 each end with a bracketed direction to the tester: "verify actual behavior; log a bug if it's allowed" and "verify; log a bug if allowed" (question 8).
- PARA-19 AC3 quotes two descriptions joined by a slash, and Jira does not map each to an account (question 9).
- PARA-19 AC4 gives the endpoint and its three parameters, with no base address and no values, as PARA-18 AC4 did.
- PARA-20's story is written "As the bank", not "As a customer". This does not change any expected result.
- PARA-20 has no DB criterion, while PARA-19 has one. The labels agree with this.
- The repository already moves money in setup (`buildDsB`, `buildDs2` to `buildDs4`). This shows the setup path works. It does not show that a transfer meets PARA-19 or PARA-20, because those criteria have not been checked yet.
