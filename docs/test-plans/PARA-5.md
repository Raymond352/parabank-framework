# PARA-5 test plan: Accounts Overview and Account Activity

Source: `docs/context/PARA-5.md`, read from Jira on 2026-12-19, plus the user decisions below.
This plan sets the approach. Detailed test cases come in the next step.

## 1. Where expected results come from

Expected results come only from the Jira acceptance criteria (AC) and the user decisions in this section. They never come from what the app happens to do. If the app disagrees, it is a possible defect and the assertion stays.

References used in this plan:

- **D1 to D11**: user decisions for PARA-5. Decisions from the first epic are written "PARA-4 D3" and so on.
- **Q1 to Q14**: the numbered questions in the context file.
- **P1 to P8**: facts about the app to verify before or during automation.
- **N1 to N6**: new points found while planning.

### User decisions, 2026-12-19 (not in Jira)

| ID | Decision | Settles |
|---|---|---|
| D1 | Each test registers its own customer, then opens accounts and moves money through the app's own pages or API. Nothing is written directly to the database. | Q1 |
| D2 | The available amount equals the balance when the balance is zero or more. Negative balances are out of scope unless the user gives a rule. | Q2 |
| D3 | The balance is the account's current balance in the ACCOUNT table. It must match to the cent. | Q3 |
| D4 | The Total is the sum of the balances of all the customer's accounts, to the cent. It is tested with one account and with several. | Q4, except the row's place, label and format (D11) |
| D5 | In the filter, month means the transaction date and type means credit or debit. A transaction must match both. "All" means no limit. | Q8, except which months are offered (D11) |
| D6 | "No transactions found." appears on the activity page in place of the list, both when a filter matches nothing and when an account has no transactions. | Q9 |
| D7 | For the API, "same" means the same as what the page shows for the same customer or account. For transactions, that is the unfiltered list. | The "same" part of Q11 |
| D8 | PARA-4 D3 applies: exact text is checked only where Jira quotes it. Here that is only "No transactions found." | Q13, first half |
| D9 | PARA-4 D5 applies: the database is read-only, SELECT only, through `utils/db.js`. | Q13, second half |
| D10 | Logged-out visitors are out of scope for this epic. | Q14 |
| D11 | Everything else Jira leaves open stays "not specified", and nothing is asserted about it. The list is in section 8. | Q6, Q10, and the open parts of Q4, Q7 and Q8 |

Q5, Q12 and parts of Q7 and Q11 have no decision of their own. Section 8 gives the assumption used for each.

### Approvals, 2026-12-19

The user accepted the recommended answers, asked for this plan to be started, and gave a standing instruction: do not ask for approval of anything except deleting something. The main session applies that instruction to PARA-5 as follows:

- The plan is approved, and its assumptions may be used as working assumptions. They are still not confirmed requirements.
- The new balance query in section 4 may be written and run, SELECT only.
- The demo data queries for P8 in section 6 may be run, SELECT only.
- Deleting anything still needs the user's approval each time.

## 2. Scope

### In scope

- PARA-16: view accounts overview (5 criteria).
- PARA-17: view account activity with filters (6 criteria).

### Out of scope

| Left out | Why |
|---|---|
| Logged-out visitors | D10. PARA-14 AC4 already covers Accounts Overview after logout. |
| Accounts with a negative balance | D2. No rule exists for the available amount. Test setups never move more than an account holds. |
| Opening accounts and transferring money as features | They belong to other epics. Here they are only used to create data. |
| Opening another customer's account by changing the address or the API path | No criterion covers it. It is a security question worth its own story. |
| API errors, for example an unknown customer or account | The criteria describe only the successful response. |
| Full content of the transaction details page | Jira says only that it opens (N3). |
| Everything listed as "not specified" in section 8 | D11. |
| Performance, accessibility, and browsers other than Chrome | Not in the criteria. The project uses Chrome only. |
| Database reset or clean services | They wipe all test data and must not be called. |

## 3. Risks, highest first

| # | Risk | How the tests address it |
|---|---|---|
| R1 | The customer sees a wrong balance or Total. | PARA-16 AC5 compares each balance with the ACCOUNT table to the cent. PARA-16 AC2 adds up the rows and compares the sum with the Total. Accounts hold different amounts, so swapped rows are noticed. |
| R2 | An account is missing from the overview, or belongs to someone else. | PARA-16 AC1 and AC5 compare the whole set of account numbers, not only the ones expected to be there. |
| R3 | The filter hides matching transactions or shows others. | PARA-17 AC3 uses an account with known credits and debits, and checks both that all matching ones show and that no others do. |
| R4 | The month filter is broken in a way that today's data cannot show. | Known limit, see section 6. P8 checks for older demo data. Otherwise the gap is recorded. |
| R5 | A filter test passes on the old list, before the new result has loaded. | Each filter step starts from a list that differs from the expected result, and waits for the expected rows with auto-waiting assertions. |
| R6 | An account link or a transaction opens the wrong item. | PARA-16 AC3 follows the link of each account. PARA-17 AC5 opens both a credit and a debit, with different amounts. |
| R7 | The page and the API disagree. | PARA-16 AC4 and PARA-17 AC6 compare the full set in both directions. |
| R8 | Setup fails and looks like a defect in this epic. Registration can fail at random (PARA-31, PARA-32), and opening accounts or moving money may have faults of their own. | Setup failures are reported as "SETUP ERROR". No retries are added. See section 7. |
| R9 | A database query outlasts the test's time limit, so the failure is unclear. | Database tests get a longer limit and run one query each. See section 4. |
| R10 | An assumption in this plan turns out to be wrong. | Assumptions are listed in sections 7 and 8, and affected test cases must name the one they use. |

## 4. Test levels

| Level | Used for | Tools |
|---|---|---|
| UI | PARA-16 AC1 to AC3, PARA-17 AC1 to AC5 | Playwright, headless Chrome, page objects, `fixtures/test.js` |
| API | PARA-16 AC4, PARA-17 AC6 | Playwright's built-in request support. The result is compared with the page (D7). |
| DB | PARA-16 AC5 | `utils/db.js`, SELECT only (D9). The result is compared with the page. |

Amounts are compared as whole cents, so rounding of decimals in JavaScript cannot cause or hide a difference. Text that cannot be read as an amount fails the test.

### What is reused

- `generateCustomer()` from `utils/customer.js`, and the `registerCustomer` fixture.
- `homePage.login()`, and `menu.logOutLink` as the sign of being logged in.
- `overviewPage.accountTable`, which identifies Accounts Overview.
- `runSqlTool()`, `sqlString()` and `findCustomersByUsername()` from `utils/db.js`.

### What is new

Each is written test first, using `npm run test:red -- <file>`.

- **Page objects:** account rows, links and Total in `OverviewPage`. New ones for the activity page with its filter, the transaction details page, Open New Account and Transfer Funds.
- **Setup helper:** opens accounts and moves money for a customer, and reports its own failures as "SETUP ERROR".
- **API helper:** calls the two endpoints.
- **Amount helper:** turns a shown amount into cents.
- **Database query:** described below.

### The new database query

`utils/db.js` has no query for balances. PARA-16 AC5 needs one SELECT that returns the number and balance of every account of one customer:

```sql
SELECT a.ID, a.BALANCE FROM ACCOUNT a JOIN CUSTOMER c ON a.CUSTOMER_ID = c.ID WHERE c.USERNAME = '<username>'
```

- `ACCOUNT.CUSTOMER_ID`, `CUSTOMER.ID` and `CUSTOMER.USERNAME` are confirmed. `ACCOUNT.ID` and `ACCOUNT.BALANCE` are assumptions to verify (P4).
- The existing row reader in `utils/db.js` accepts only whole numbers, so reading a balance with decimals needs a new one. It must fail on a row it cannot read, not skip it.
- The username goes through `sqlString()`.
- This is not routine work. Adding it to `utils/db.js`, or to a new file that calls `runSqlTool()`, is covered by the standing instruction in section 1.

### Time limits

`utils/db.js` can wait up to 60 s, but a test stops after 30 s by default. The database tests get a limit of 90 s through Playwright's own timeout setting, in their own `describe` block only. This is a limit, not a wait. `utils/db.js` and the global limit stay as they are.

## 5. Approach per story

### PARA-16: View accounts overview

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | Log in as a customer with one account, then as a customer with several accounts of different types. Check that the overview lists exactly the customer's accounts, each with its number, balance and available amount, and that the available amount equals the balance (D2). | Positive, boundary |
| AC2 | UI | With one account and with several, add up the balances shown and compare the sum with the Total, to the cent (D4). Balances include cents, if the app accepts them (P2). | Positive, boundary |
| AC3 | UI | With several accounts, follow each account number and check that the activity page opens for that account, not just for any account. | Positive |
| AC4 | API | Call `GET /customers/{customerId}/accounts` and compare the account numbers and balances with the overview of the same customer (D7). Use one account and several. | Positive, boundary |
| AC5 | DB | Read the customer's accounts from the ACCOUNT table and compare the numbers and balances with the overview, to the cent (D3). Do this after money has moved, so that a balance that was never updated is noticed. | Positive |

**Which accounts are expected (AC1):** registration creates one account (PARA-13 AC5), and the setup records the number of each account it opens. The overview must show those and exactly one more. AC5 then confirms the full set against the database.

**Negative area:** no account of another customer may appear. Comparing the whole set covers this without a separate test.

### PARA-17: View account activity with filters

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | Open an account from the overview. Check its number, its type as chosen when the test opened it, its balance as on the overview, and an available amount equal to the balance (D2). Cover each account type the app offers. | Positive |
| AC2 | UI | Move one amount into an account and a different amount out of it. Check that each transaction shows a date and a description, that the incoming amount is under credit and that the outgoing amount is under debit. | Positive |
| AC3 | UI | In an account with at least one credit and one debit, choose each type with the transaction month and with "All" months, and click Go. Check that all matching transactions show, and only those (D5). | Positive, negative |
| AC4 | UI | Choose a month with no transactions, with each type, then a type with no transactions in the right month. Open an account with no transactions at all (D6, P3). Check the exact message and that no transaction is listed. | Negative, boundary |
| AC5 | UI | Click a credit, then a debit. Check that the details page opens for the transaction that was clicked (N3). | Positive |
| AC6 | API | Call `GET /accounts/{accountId}/transactions` and compare the result with the list shown with month and type both on "All" (D7). Compare the number of transactions, and the date, description, amount and credit or debit of each one. | Positive |

**Months to choose (AC3, AC4):** the right month is the month of the transaction's own date, not of the test computer's clock. This avoids false failures around midnight and when the container uses another time zone. The months just before and just after it are the boundary cases for "another month".

**Unfiltered list (AC3, AC6):** Jira does not say what the page lists before a filter is chosen, so tests choose "All" for both and click Go.

**Message (AC4):** "No transactions found." is checked exactly and must be visible. Pages of this app can hold hidden sections, so being present in the page is not enough. The message must also not be visible when transactions are listed.

**The empty account (AC4):** this half comes from D6, not from Jira's wording. If it fails, the defect must quote D6 as well as AC4.

## 6. Test data

- Each test registers its own customer through the UI, then logs in through the UI in its own browser session. No test uses data from another test.
- Accounts are opened and money is moved through the app's pages first, because the addresses of Open New Account and Transfer Funds are already known (PARA-4 P3). The app's API may be used instead once its endpoints are verified.
- Amounts are different from each other within a test, small enough never to make a balance negative, and include cents if the app accepts them.
- All details are made up, since screenshots, videos and the public repository may contain them.
- Created customers, accounts and transactions stay in the database. No cleanup method has been approved.

| Data set | Needed for | How the test creates it |
|---|---|---|
| One account | PARA-16 AC1, AC2, AC4 | Register only |
| Several accounts with different balances | PARA-16 AC1 to AC5, PARA-17 AC1 | Register, open accounts of each type, move different amounts |
| Account with a credit and a debit | PARA-17 AC2, AC3, AC5, AC6 | Open a second account, move one amount in and another out |
| Account with only credits or only debits | PARA-17 AC4 | Open a second account and move money in only, or use the account it came from |
| Account with no transactions | PARA-17 AC4 | To verify (P3) |

### Known limit: transactions are expected to be dated today

Tests can show that the current month lists a new transaction and that another month lists none. They cannot show that the filter separates two months within one account. Writing older transactions to the database is not allowed (D1, D9).

The user accepted a check for older demo data. It is done once, during the automation of PARA-17 AC3 (P8):

1. Read the names of the transaction table and its columns from `INFORMATION_SCHEMA.COLUMNS` with a SELECT.
2. With one more SELECT, look for an account whose transactions fall in at least two different months and whose balance is not negative.
3. Confirm that its owner can log in with credentials the project already knows. Jira gives john/demo as an example. Passwords must not be read from the database.

Each of these queries is a command outside the routine work. They are covered by the standing instruction in section 1.

| Outcome | What happens |
|---|---|
| **A. Suitable data exists** | Add one test to PARA-17 AC3 that logs in, filters by one month and then by the other, and checks that each shows only its own transactions. It opens no account and moves no money. It reads the months at run time instead of fixing them in the code. If the data is missing later, it fails as "SETUP ERROR" and is not skipped. This is the only exception to "tests create their own data" (N6). |
| **B. No suitable data** | Add no test. PARA-17 AC3 stays covered for type, for "All" and for current month against another month. The RTM row and the epic report state the gap: "separating two months within one account is not tested". |

## 7. Prerequisites and constraints

### Facts to verify

None of these is confirmed. They are checked against the local app when the first test that needs them is automated, and the result is recorded in the test cases. They say how to reach things, never what result to expect.

| ID | To verify | Assumption until then | Needed for |
|---|---|---|---|
| P1 | Base address of the two API endpoints, whether they need a logged-in session, and the response format. | Same base as the login API: `http://localhost:8080/parabank/services/bank/` | PARA-16 AC4, PARA-17 AC6 |
| P2 | How Open New Account and Transfer Funds work: account types offered, minimum amounts, whether cents are accepted, and which transactions they create. | Opening an account moves money from an existing one. A transfer creates a debit in one account and a credit in the other. | All tests with several accounts or transactions |
| P3 | Whether an account without transactions can be created. | The account created by registration has none until money moves. | PARA-17 AC4, second half |
| P4 | Names and types of the number and balance columns in ACCOUNT. | `ID` and `BALANCE` | PARA-16 AC5 |
| P5 | Addresses of the activity page and the transaction details page. | Reached by clicking only. No address is assumed. | PARA-16 AC3, PARA-17 |
| P6 | How month and type are chosen, and which months are offered. | Two lists, each with "All" | PARA-17 AC3, AC4 |
| P7 | Where `customerId` and `accountId` come from. | `customerId` is the CUSTOMER ID in the database or in the login API response. `accountId` is the account number on the page. | PARA-16 AC4, PARA-17 AC6 |
| P8 | Whether older demo transactions can be used read-only. | None. Both outcomes are in section 6. | PARA-17 AC3 |

**If P3 fails**, because every account has a transaction, the second half of PARA-17 AC4 cannot be tested. The first half still covers Jira's wording. The gap is recorded in the RTM and reported to the user.

### Constraints when running tests

- **PARA-31 and PARA-32** are open and can make a registration in a setup fail at random when tests run in parallel. Do not add retries: they would hide the defects. A "SETUP ERROR" that matches one of them is reported as such, not as a PARA-5 failure.
- **Keep `fullyParallel` off.** Tests in one file then run one after the other. Different files can still run at the same time locally, so run one file at a time while automating. Jenkins uses one worker.
- **Do not run tests during a Jenkins build.** Both use the same ParaBank. The nightly build starts between 02:00 and 02:59.
- **Do not call the app's database reset or clean services.**
- **SqlTool must be in the running container** for PARA-16 AC5, as described in the PARA-4 test plan, section 7.
- **The repository is public.** No email address, Jira site address, account ID or local user path goes into any file.

## 8. Open questions and assumptions

The assumptions below let work continue. They are not confirmed requirements.

### From the context file

| ID | Question | Until answered |
|---|---|---|
| Q5 | Which accounts count as "every account I own"? | All accounts of any type whose `ACCOUNT.CUSTOMER_ID` is the customer. |
| Q7 (part) | Is clicking possible on every transaction? | Yes, as the literal reading of PARA-17 AC5. One credit and one debit are tested. |
| Q11 (part) | Which status code and format should the API return? | Not asserted. The response must contain the data to compare. |
| Q12 | How should a test reach the logged-in state? | Through the UI login, as in PARA-14. |

### Found while planning

| ID | Question | Until answered |
|---|---|---|
| N1 | Does a month in the filter mean that month in any year, or only in one year? D5 does not say. | Not asserted. New data is all from today, and P8 uses two different months. |
| N2 | D11 says nothing is asserted about how an empty debit or credit is shown. May a test still check that the amount is not repeated in the other column? | Assumed yes. An amount under both debit and credit would contradict PARA-17 AC2. What the empty cell contains is not checked. |
| N3 | How can a test tell that the details page belongs to the clicked transaction? Jira does not give its content. | The page must show the clicked transaction's amount. Nothing else on it is asserted. |
| N4 | Must the description have a certain text? | No. It must not be empty, and the API must return the same one. |
| N5 | Does the transaction date from the API have to look the same as on the page? | No. Both must be the same calendar day: the day the transaction was made. **Confirmed by the user on 2026-12-20**, after TC-PARA-17-22 showed a one-day difference. A different day is an app defect against PARA-17 AC6 and AC2. |
| N6 | May the test in outcome A of P8 use demo data, although the project rule says tests create their own? | Assumed yes, read-only, because the user accepted the check. Approving this plan confirms it. |

### Not specified (D11)

Nothing is asserted about these points:

- date format, currency symbol and number format
- order of the accounts and of the transactions, and paging
- how an empty debit or credit is shown
- format of the account number, and the list of account types
- place and label of the Total row, and what it shows without accounts
- which transactions are listed before a filter is chosen
- which months the filter offers, and what happens if nothing is chosen
- addresses and titles of the activity and details pages
- API status code and response format

If a test fails on a point that rests on an assumption, get the user's answer before reporting a defect.

## 9. Entry and exit criteria

### Entry, per story

- The user has approved this plan.
- Test cases exist and `case-evaluator` has passed them.
- The local app is running, the smoke test passes and no Jenkins build is running.
- The facts in section 7 that the criterion needs have been verified.
- For PARA-16 AC5, SqlTool is in the container. The new query is already covered (section 1).

### Exit

- Every criterion has at least one test case and a row in `docs/rtm/PARA-5.md`.
- Every automated test was first seen to fail for the right reason, and has since been run in full.
- Every remaining failure is explained. App bugs have a defect, reported with the user's approval, and their assertions are unchanged.
- Failures caused by PARA-31 or PARA-32 are named as such, and the affected tests have also had a complete run without a setup error.
- No test bugs remain open.
- P8 has been carried out, and its outcome is a test or a recorded gap. The same applies to P3.
- Q5, Q7, Q11, Q12 and N1 to N6 are answered, or the user has accepted the assumptions.
- `second-auditor` has given its verdict on the epic.

## 10. Order of work

1. Setup helper for accounts and money (P2), because most tests need it.
2. PARA-16 AC1 and AC2.
3. PARA-16 AC5, then AC4.
4. PARA-17 AC1 together with PARA-16 AC3, because both need the activity page object.
5. PARA-17 AC2, AC3 with P8, and AC4 with P3.
6. PARA-17 AC5 and AC6.

## 11. Coverage of the acceptance criteria

| Story | AC | Criterion in short | Level | Depends on | Status |
|---|---|---|---|---|---|
| PARA-16 | AC1 | Every account with number, balance and available amount | UI | D1, D2, Q5, P2 | Planned |
| PARA-16 | AC2 | Total equals the sum of the balances | UI | D4, P2 | Planned |
| PARA-16 | AC3 | Each account number links to its activity page | UI | P2, P5 | Planned |
| PARA-16 | AC4 | Accounts API returns the same accounts and balances | API, compared with the page | D7, P1, P2, P7 | Planned |
| PARA-16 | AC5 | Balances match the ACCOUNT table | DB, compared with the page | D3, D9, P2, P4 | Planned |
| PARA-17 | AC1 | Account number, type, balance and available amount | UI | D2, P2, P5 | Planned |
| PARA-17 | AC2 | List shows date, description, debit and credit | UI | D11, N2, N4, P2 | Planned |
| PARA-17 | AC3 | Month and type filter shows only matching transactions | UI | D5, N1, N6, P2, P6, P8 | Planned, with a known limit on months |
| PARA-17 | AC4 | "No transactions found." when nothing matches | UI | D6, D8, P3, P6 | Planned, empty account depends on P3 |
| PARA-17 | AC5 | Clicking a transaction opens its details page | UI | Q7, N3, P2, P5 | Planned |
| PARA-17 | AC6 | Transactions API returns the same transactions | API, compared with the page | D7, N4, N5, P1, P2, P7 | Planned |

All 11 criteria have a place in this plan: 8 through the UI, 2 through the API and 1 through the database.
