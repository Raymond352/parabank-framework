# PARA-5 test cases: Accounts Overview and Account Activity

Sources: `docs/context/PARA-5.md` (Jira criteria, word for word) and `docs/test-plans/PARA-5.md` (approved plan: decisions D1 to D11, assumptions Q5, Q7, Q11, Q12, N1 to N6, facts to verify P1 to P8), plus the user decisions of 2026-12-19 recorded in the plan.
Expected results come only from the acceptance criteria (AC), the recorded decisions and the assumptions labelled below. They never come from what the app happens to do. Decisions and assumptions are not Jira requirements, so every case names the ones it relies on. If the app disagrees with a case, it is a possible defect and the assertion stays. If the failing point rests on an assumption, the user is asked before a defect is reported (plan section 8).
Automated and run on 2026-12-20. Results and defects are in `docs/rtm/PARA-5.md`.
This version replaces the first one after `case-evaluator` returned NEEDS WORK. Cases were merged and renumbered (36 cases instead of 44).

## 1. Conventions used by all cases

- App base address: `http://localhost:8080/parabank/` (BASE). Chrome, headless. No hard waits: every check waits through auto-waiting assertions or awaited events.
- **Customer**: made up by the test (`generateCustomer()`), registered through the UI, never john/demo, except TC-PARA-17-11 (P8). No customer or data is shared between tests (D1). Nothing is written to the database and nothing is deleted or reset (D1, D9).
- **Registered customer**: the customer registered through the UI with all 11 fields valid. Before the session is closed, check that Log Out is available. If registration, opening an account or moving money fails, the case stops as **SETUP ERROR**, not as an app failure. No retries are added (plan R8, PARA-31, PARA-32).
- **Logged in** means the Log Out option is available (Q12: the login is done through the UI, as in PARA-14). Every case starts in a fresh browser session, logs in, and has Accounts Overview open (the page is identified by `overviewPage.accountTable` being visible).
- **Account A**: the account that registration creates (PARA-13 AC5). When a data set needs its number, the setup reads it from Accounts Overview right after registration, before any other account is opened. If the overview does not then show exactly one account row, that is a SETUP ERROR.
- **Amounts** are compared as whole cents. Text that cannot be read as an amount fails the case. Currency symbol, number format and date format are not asserted (D11).
- **Account row** means a row of the overview table body that belongs to an account. The **Total** is the overview's total value. How rows and the Total are told apart is decided at automation (V1). It is not a requirement, since Jira gives no place or label (D11).
- **Not asserted anywhere (D11)**: order of accounts and transactions, paging, how an empty debit or credit cell looks, account number format, the list of account types, place and label of the Total, what the page lists before a filter is chosen, which months are offered, page addresses and titles, API status code and response format.
- **Priority**: High = main path or risk R1, R2, R3, R6, R7. Medium = other variations.
- **Levels**: UI, API (compared with the page, D7) or DB (compared with the page, D3, D9).
- **Merged cases**: a case with several checks lists every check. Each check is reported on its own (a separate `expect.soft` or `test.step`), so one failing check never hides the others and no check is lost. The case fails if any check fails.
- **Comparing lists with repeats**: when two lists of transactions or accounts are compared (page against API, page against database, or a filtered list against R(T)), repeats are counted. The lists are compared as lists of values in which a value that occurs twice must occur twice on the other side. A plain set comparison is not used. The comparison is made in both directions: nothing is only on one side.
- **Go and waiting**: after every click on Go, the test waits for the result of that Go itself, not for rows that may already be on screen before the click. This holds for every case that clicks Go, including "All, All, Go". The method is settled at P6 (for example the filter's own request and its answer, or the list being replaced), using auto-waiting or awaited events, never a hard wait. The list is read only after that.
- **Time limits**: `playwright.config.js` sets no test timeout, so the default 30 s applies. A case with a larger data set (DS2, DS3, DS4, DS6, and every case that runs the database query) sets a longer limit through Playwright's timeout setting, in its own `describe` block only (90 s for the database cases, plan section 4; the others as needed). This is a limit, not a wait. The global limit stays as it is.

### Data sets (all made-up, plan section 6)

Amounts are examples. At the P2 verification they may be changed, but they must stay different from each other within a case, include cents if the app accepts them, and never take a balance below zero (D2). If a source account cannot cover the moves, that is a SETUP ERROR.

| Set | Customer | How the test creates it |
|---|---|---|
| DS1 | C1 | Register only. One account, Account A. |
| DS2 | M | M registers. The setup records the number of A (see conventions), then opens a savings account S and a checking account K (types as offered, V4, P2), then moves 25.50 from A to S, 12.25 from A to K and 3.10 from S to K. The setup records the number and type of S and K. **Balance check:** after the moves, the setup reads the balances of A, S and K from Accounts Overview and stops with SETUP ERROR if any two of them are equal. The message lists the amounts moved, so that a page that shows equal balances for different moves is reported to the user as a possible defect (R1) and not hidden as a test problem. The values read here are not used as expected results. No other customer's account is needed: an extra account is noticed by the count and by the comparison of the whole set (TC-PARA-16-03, 16-12). |
| DS3 | P | P registers, opens checking account T (P2), moves X = 40.75 from A to T (credit in T), then Y = 15.30 from T to A (debit in T). X and Y are different, and different from any opening deposit amount. The setup records the number of T, X and Y. |
| DS4 | Q | Q registers, opens savings account U, and moves Z = 8.40 from A to U. Result: U has credits and no debit (opening deposit, if any, is a credit). A has debits and, if P2 says registration creates no transaction, no credit. |
| DS5 | R | Register only. Account A is used as the account without transactions (P3). |
| DS6 | H | H registers, opens account W (type as offered, P2) with the smallest opening amount the app accepts, then moves the whole balance of W back to A through Transfer Funds, so that W holds exactly zero. The setup knows W's balance from the amounts it moved. Depends on P2: if the app does not let W be opened and emptied this way, DS6 cannot be made (see TC-PARA-16-05). |

**Months (plan section 5)**: **Mt** is the month of the transaction's own date, read at run time and never from the test computer's clock. Since 2026-12-20 it is taken from the transactions API of the test's own account, read as a calendar day in UTC, the server's zone (V3, N5). The page date is one day early because of PARA-34, so on the first day of a month it would give the previous month. The page date stays under test in TC-PARA-17-22. TC-PARA-17-16 and 17-17 first filter the same month with a type that has transactions and check those rows, so they cannot pass on an empty month. **Month before** and **month after** are the calendar months just before and just after Mt (December follows November, January follows December, and so on). How the month is read from a date is decided at automation (V3). If a needed month is not offered in the filter (P6), the case stops as a recorded gap, not as a pass.

**Filter use (plan section 5)**: "All" for both month and type, then Go, is the unfiltered list. Each filter step starts from a list that differs from the expected result, and waits for the result of Go and then for the expected rows with auto-waiting assertions (R5, and "Go and waiting" above).

**Reference list R(T)** (PARA-17 AC3): the list of account T shown after choosing All months, All types and clicking Go. It must contain the credit X and the debit Y, both found by their amounts (X and Y are different). The expected result of each filter case is taken from R(T) by credit or debit, so "all matching show and no others show" is checked against the account's own list, with repeats counted.

### Points to verify at automation (not in the plan)

| ID | To verify | Used by |
|---|---|---|
| V1 | How the page object tells account rows from the Total row, and finds the Total value. Every row of the overview table body must be either an account row or the Total row. A row that is neither fails the case. It is never skipped. | PARA-16, TC-PARA-17-01 |
| V2 | **Assumption, not confirmed by the user.** The type shown on the activity page has the same meaning as the type chosen when the account was opened. The app need not use the same wording as Open New Account, and Jira gives no list or format of types (D11). How "same meaning" is decided (for example, the shown text contains the chosen type, ignoring case) is settled at automation and recorded. The type shown must not have the meaning of the other type. | TC-PARA-17-01, TC-PARA-17-02 |
| V3 | **Date format:** the app's date format is read once, from an unambiguous date (a date whose day number is above 12, or one written with a month name), and recorded in the helper. A date such as 05/06 is never used to decide the format. If no unambiguous date is available when the helper is written, the cases that need the format stop as a recorded gap, and the format is not guessed. **Month and day:** a month and a calendar day (year, month, day) are read from a shown date with that format. **Time zone (assumption, not confirmed by the user):** the page and the API both give dates in the app server's time zone. A date from the API that carries a time or an offset is turned into a calendar day in that time zone, never in the test computer's. The zone is checked at P1 and recorded. | PARA-17 AC2, AC3, AC4, AC6, P8 |
| V4 | The two account types assumed here (savings and checking) are those offered by Open New Account. If the app offers another type, one more row is added to the check of TC-PARA-17-01 and TC-PARA-17-02, with its own ID. | PARA-17 AC1 |
| V5 | **Assumption, not confirmed by the user.** If the transaction details page shows whether the transaction is a credit or a debit, it must match the transaction that was clicked. This is needed because a transfer can also create a transaction of the same amount in the other account, which the amount alone cannot tell apart. If the page does not show it, the limit is recorded (RTM) and nothing is asserted about it. | TC-PARA-17-20, TC-PARA-17-21 |

### Facts and assumptions named by the cases

P1 to P8, Q5, Q7, Q11, Q12 and N1 to N6 are defined in the plan, sections 7 and 8. A case lists the ones it relies on. P6 applies to every case that uses the filter (TC-PARA-17-03 to 17-23).

### Facts verified while automating PARA-16 (2026-12-19)

They say how to reach things in the app. They are not expected results.

| ID | Verified |
|---|---|
| P1 | Both endpoints are under `http://localhost:8080/parabank/services/bank/`. Neither needs a logged-in session. The accounts endpoint returns XML by default and JSON with `Accept: application/json`. The transactions endpoint returns JSON with `id`, `accountId`, `type` (Credit or Debit), `date` (epoch milliseconds), `amount` and `description`. The time zone of its dates is still to be checked (V3). |
| P2 | Open New Account offers CHECKING and SAVINGS, has no amount field and takes 100.00 from the chosen account. This creates a credit of 100.00 in the new account and a debit of 100.00 in the source account. Transfer Funds accepts cents and creates a debit in the source and a credit of the same amount in the target. An account can be emptied to exactly zero, so TC-PARA-16-05 is built. |
| P3 | The account created by registration starts at 515.50 and has no transaction until money moves, so it can serve as the empty account. |
| P4 | `ACCOUNT.ID` is an INTEGER and `ACCOUNT.BALANCE` a DECIMAL. |
| P5 | The activity page is `activity.htm?id=<account number>`. The details page is checked with PARA-17. |
| P6 | Month offers All and January to December. Type offers All, Credit and Debit. The message element is always in the page, so tests must check that it is visible or not. |
| P7 | The login API response holds the customer ID. |
| V1 | An account row has a link in its first cell. The Total row has the word "Total" in its first cell. |
| V4 | The only types offered are CHECKING and SAVINGS, so no extra row is needed. |

### Facts verified while automating PARA-17 (2026-12-20)

| ID | Verified |
|---|---|
| P3 | Confirmed: the registration account has no transaction, so TC-PARA-17-18 and 17-23 are built. It has no credit either, so TC-PARA-17-17 is built. |
| P6 | All twelve months are offered, so TC-PARA-17-12 to 15 and 17-19 are built and the month half of AC3 is covered. |
| P8 | Outcome B. The only demo customer the project knows, john/demo, was read through the API without a database query. Only one of his accounts has transactions in two months, and its balance is negative, which D2 excludes. TC-PARA-17-11 has no test, and the gap is in the RTM. |
| V2 | The type shown is the same word as the option. The test checks that it contains the chosen type, ignoring case, and does not contain the other type. |
| V3 | The page shows dates as MM-DD-YYYY, read from an unambiguous date. **The time zone assumption does not hold for the page:** the API gives midnight UTC, and the page formats it in the browser's time zone. This makes TC-PARA-17-22 fail; it is app defect PARA-34. The user confirmed N5 on 2026-12-20: page and API must give the same calendar day, the day the transaction was made. The month filter is applied by the server, so on the first day of a month the month read from the page could differ from the server's month. |
| V5 | The details page shows Type and Amount. Both are checked against the clicked transaction, so there is no limit to record. |

## 2. Summary

| Story | Cases | UI | API | DB |
|---|---|---|---|---|
| PARA-16 | 13 | 8 | 3 | 2 |
| PARA-17 | 23 | 21 | 2 | 0 |
| Total | 36 | 29 | 5 | 2 |

| Criterion | Cases |
|---|---|
| PARA-16 AC1 | TC-PARA-16-01 to 05 (5, of which 05 depends on P2) |
| PARA-16 AC2 | TC-PARA-16-06, 07 (2) |
| PARA-16 AC3 | TC-PARA-16-08 (1) |
| PARA-16 AC4 | TC-PARA-16-09 to 11 (3) |
| PARA-16 AC5 | TC-PARA-16-12, 13 (2) |
| PARA-17 AC1 | TC-PARA-17-01, 02 (2) |
| PARA-17 AC2 | TC-PARA-17-03, 04 (2) |
| PARA-17 AC3 | TC-PARA-17-05 to 11 (7, of which 11 depends on P8). The month half of AC3 is also proven by TC-PARA-17-12 to 15 and 17-19, which are counted under AC4 (a month with no matching transaction). |
| PARA-17 AC4 | TC-PARA-17-12 to 19 (8, of which 17 depends on P2 and 18 on P3) |
| PARA-17 AC5 | TC-PARA-17-20, 21 (2) |
| PARA-17 AC6 | TC-PARA-17-22, 23 (2, of which 23 depends on P3) |

Each case is counted once, under its main criterion. The cross-listing under AC3 does not change the totals.

Cases that do not give certain coverage: TC-PARA-16-05 (P2, needs an account emptied to exactly zero), TC-PARA-17-11 (P8), TC-PARA-17-18 and TC-PARA-17-23 (P3), TC-PARA-17-17 (P2, needs an account with debits and no credit). Their outcomes are in the cases themselves.

---

# PARA-16: View accounts overview

## PARA-16 AC1
Criterion: "Given I'm logged in, when I open Accounts Overview, then I see every account I own with its number, balance and available amount."
Assumptions: D1 (data created through the app), D2 (available equals balance), Q5 (every account of any type whose ACCOUNT.CUSTOMER_ID is the customer), Q12, P2, V1.

### TC-PARA-16-01 A customer with one account sees exactly one account
- Story, criterion: PARA-16 AC1 (every account I own)
- Level: UI. Type: boundary. Priority: High.
- Preconditions: app running; DS1 (Customer C1, only Account A); fresh browser session.
- Data: Customer C1's username and password.
- Steps:
  1. Open the home page and log in as Customer C1 through the UI.
  2. Wait until Accounts Overview is shown (`accountTable` visible).
  3. Count the account rows.
- Expected result: exactly 1 account row is listed, and every row of the table body is either that account row or the Total row (V1). A row that is neither fails the case. (Source: AC1, Q5, PARA-13 AC5.)

### TC-PARA-16-02 The account row shows number, balance and available amount
- Story, criterion: PARA-16 AC1 (its number, balance and available amount)
- Level: UI. Type: positive. Priority: High.
- Preconditions and data: as TC-PARA-16-01.
- Steps: 1 and 2 as TC-PARA-16-01, then read the three values of the one account row.
- Expected result: the row shows a non-empty account number, a balance that can be read as an amount, and an available amount that can be read as an amount. Their format is not checked (D11). (Source: AC1.)

### TC-PARA-16-03 A customer with several accounts sees exactly their accounts
- Story, criterion: PARA-16 AC1 (every account I own, and no other)
- Level: UI. Type: positive, boundary. Priority: High (R2).
- Preconditions: app running; DS2 (Customer M with Account A, S and K); fresh browser session; limit set as in "Time limits".
- Data: Customer M's credentials; the numbers of A, S and K recorded by the setup.
- Steps:
  1. Open the home page and log in as Customer M through the UI.
  2. Wait until Accounts Overview is shown.
  3. Count the account rows and read the account numbers of all of them.
- Expected result: exactly 3 account rows are listed, and their numbers are the number of A, the number of S and the number of K, each once. This case notices an extra account (the count would be 4 and the set would differ), whoever it belongs to, and a missing one. (Source: AC1, Q5, D1, plan section 5 "Which accounts are expected". The full set is also compared with the database in TC-PARA-16-12.)

### TC-PARA-16-04 Available amount equals balance on every row
- Story, criterion: PARA-16 AC1 (available amount)
- Level: UI. Type: positive. Priority: Medium.
- Preconditions: as TC-PARA-16-03. Every balance is zero or more (D2, setup never moves more than an account holds).
- Data: as TC-PARA-16-03.
- Steps: 1 and 2 as TC-PARA-16-03, then for each of the 3 account rows read the balance and the available amount in cents.
- Expected result: for each row, the available amount in cents equals the balance in cents. (Source: AC1, D2. If it fails, the defect quotes AC1 and D2.)

### TC-PARA-16-05 An account with a balance of exactly zero (depends on P2)
- Story, criterion: PARA-16 AC1 (balance and available amount, at the edge of D2)
- Level: UI. Type: boundary. Priority: Medium.
- Preconditions: app running; DS6 (Customer H with account W emptied to exactly zero); P2 verified: the app lets W be opened and its whole balance be moved out; fresh browser session; limit set as in "Time limits".
- Data: Customer H's credentials; the number of W recorded by the setup.
- Steps:
  1. Open the home page and log in as Customer H through the UI.
  2. Wait until Accounts Overview is shown.
  3. Find the account row whose number is W's and read its balance and available amount in cents.
- Expected result, two checks reported separately: (a) the balance of W is 0 cents; (b) the available amount of W is 0 cents (D2: it equals the balance when the balance is zero or more). (Source: AC1, D2, D3.)
- Outcome if P2 shows that no account can be emptied to exactly zero (for example, a minimum balance is kept, or a transfer of the whole balance is refused): the case is not built. The gap is recorded in the RTM and reported to the user. A negative balance is not used instead (D2), and nothing is written to the database (D1, D9).
- Not counted as certain coverage until P2 is verified.

## PARA-16 AC2
Criterion: "The Total row equals the sum of the balances."
Assumptions: D4 (sum of the balances of all the customer's accounts, to the cent), D11 (place, label, format not specified), V1, P2 (cents accepted).

### TC-PARA-16-06 Total equals the balance when there is one account
- Story, criterion: PARA-16 AC2
- Level: UI. Type: boundary. Priority: High.
- Preconditions and data: as TC-PARA-16-01 (DS1).
- Steps: 1 and 2 as TC-PARA-16-01, then read the balance of the one account row and the Total, in cents.
- Expected result: the Total in cents equals the balance in cents. (Source: AC2, D4.)

### TC-PARA-16-07 Total equals the sum of the balances of several accounts
- Story, criterion: PARA-16 AC2
- Level: UI. Type: positive, boundary. Priority: High (R1).
- Preconditions: as TC-PARA-16-03. The 3 balances are different (DS2 balance check) and include cents (P2).
- Data: as TC-PARA-16-03.
- Steps: 1 and 2 as TC-PARA-16-03, then read the balance of each of the 3 account rows in cents, add them, and read the Total in cents.
- Expected result: the Total in cents equals the sum of the 3 balances in cents. A Total that leaves out one account, counts one twice or equals one balance fails the case. (Source: AC2, D4.)

## PARA-16 AC3
Criterion: "Each account number links to that account's activity page."
Assumptions: P5 (the activity page is reached by clicking, no address assumed), P2, V1.

### TC-PARA-16-08 Each account number opens the activity page of that account
- Story, criterion: PARA-16 AC3
- Level: UI. Type: positive. Priority: High (R6).
- Preconditions: as TC-PARA-16-03.
- Data: the 3 account numbers read from the overview (Account A, S and K).
- Steps: for each of the 3 account rows in turn:
  1. Open Accounts Overview (log in first if the session is new).
  2. Click the account number of the row.
  3. Wait until the activity page is shown. It is identified by its account details and transaction filter being visible (P5, decided at automation).
  4. Read the account number shown on that page.
- Expected result: for each of the 3 rows, the account number shown on the page that opens equals the number that was clicked. For A, S and K it is also the number recorded by the setup. A link that opens another account's page, or the same page for every row, fails the case, and the failure names the account. (Source: AC3.)

## PARA-16 AC4
Criterion: "API: GET /customers/{customerId}/accounts returns the same accounts and balances."
Assumptions: D7 ("same" means the same as the page shows for the same customer), Q11 (status code and format not asserted, the response must contain the data), P1 (address and session), P7 (`customerId` is read from the login API response of the same customer, which P7 allows; the database is not used), P2.
The endpoint is called as `GET /customers/{customerId}/accounts` under the API base address (P1, assumed `http://localhost:8080/parabank/services/bank/`). If the API needs a logged-in session, the test uses the session of that customer (P1). The `customerId` comes from the response of the login API for the customer's own username and password (`loginViaApi`, P7). If that response does not hold the customer's ID, the case stops as a recorded problem and the user is asked. The database is not used as a replacement without approval. These cases need no SqlTool. The page is read first, in the same test, for the same customer.

### TC-PARA-16-09 One account: API and page agree
- Story, criterion: PARA-16 AC4
- Level: API (compared with the page). Type: boundary. Priority: High.
- Preconditions: DS1 (Customer C1).
- Data: the account number and balance read from the page; the customerId from the login API response (P7).
- Steps:
  1. Log in as Customer C1 through the UI and read the number and balance of the one account row on Accounts Overview.
  2. Call the login API for Customer C1 and read the customerId.
  3. Call the accounts endpoint for that customerId.
  4. Read the accounts in the response.
- Expected result: the response contains exactly 1 account. Its number equals the page's number and its balance in cents equals the page's balance in cents. (Source: AC4, D7.)

### TC-PARA-16-10 Several accounts: same accounts in the API and on the page
- Story, criterion: PARA-16 AC4 ("the same accounts")
- Level: API (compared with the page). Type: positive. Priority: High (R7).
- Preconditions: DS2 (Customer M); limit set as in "Time limits".
- Data: the 3 account numbers read from the page; the customerId from the login API response (P7).
- Steps:
  1. Log in as Customer M through the UI and read all account numbers from Accounts Overview.
  2. Call the login API for Customer M and read the customerId.
  3. Call the accounts endpoint for that customerId.
  4. Read all account numbers in the response.
- Expected result: the account numbers in the response and on the page are the same, with repeats counted, in both directions: no number is only in the response, and no number is only on the page. There are 3 of each. An extra account on one side only fails the case. (Source: AC4, D7. The order is not compared, D11.)

### TC-PARA-16-11 Several accounts: each balance in the API equals the page's balance for the same account
- Story, criterion: PARA-16 AC4 ("the same ... balances")
- Level: API (compared with the page). Type: positive. Priority: High (R1, R7).
- Preconditions: as TC-PARA-16-10. The 3 balances are different.
- Data: balance per account number read from the page.
- Steps: 1 to 4 as TC-PARA-16-10, then for each account number compare the balance in cents in the response with the balance in cents on the page.
- Expected result: for each of the 3 account numbers, the two balances in cents are equal. Two balances swapped between accounts fail the case. (Source: AC4, D7.)

## PARA-16 AC5
Criterion: "DB: balances match the ACCOUNT table."
Assumptions: D3 (balance is the current balance in ACCOUNT, matched to the cent), D9 (SELECT only through `utils/db.js`), Q5, P4 (columns `ID` and `BALANCE`, to verify), P2.
The one new SELECT of plan section 4 is used (user approval of 2026-12-19). The username goes through `sqlString()`. A row that cannot be read fails the case. These cases get a 90 s limit in their own `describe` block, one query each. SqlTool must be in the running container (plan section 7). Data is read after money has moved, so that the balances are not the opening ones.

### TC-PARA-16-12 The accounts on the page are the accounts in the ACCOUNT table
- Story, criterion: PARA-16 AC5 (accounts)
- Level: DB (compared with the page). Type: positive. Priority: High (R2).
- Preconditions: DS2 (money already moved); P4 verified.
- Data: Customer M's username.
- Steps:
  1. Log in as Customer M through the UI and read all account numbers from Accounts Overview.
  2. Run the SELECT of plan section 4 for Customer M's username and read the account numbers.
- Expected result: the account numbers on the page and in the ACCOUNT table for Customer M are the same, with repeats counted, in both directions. There are 3 of each. An account on the page that is not in the table, or in the table and not on the page, fails the case. (Source: AC5, Q5, D3. If it fails because the column names are wrong, that is a P4 problem, not a defect.)

### TC-PARA-16-13 Each balance on the page matches the ACCOUNT table to the cent
- Story, criterion: PARA-16 AC5 (balances)
- Level: DB (compared with the page). Type: positive. Priority: High (R1).
- Preconditions: as TC-PARA-16-12. The 3 balances are different.
- Data: balance per account number from the page and from the database.
- Steps: 1 and 2 as TC-PARA-16-12, then for each account number compare the balance in cents on the page with the BALANCE in cents in the database.
- Expected result: for each of the 3 account numbers, the two balances in cents are equal. A page balance that differs from the ACCOUNT table, or two balances swapped between accounts, fails the case. (Source: AC5, D3. This case notices a page that differs from the database. It does not notice a balance that is wrong in both places, because the expected value comes from the table.)

---

# PARA-17: View account activity with filters

Every case in this story uses these words. "Open account X" means: log in through the UI, wait until Accounts Overview is shown, click the number of account X, and wait until the activity page is shown (P5). "Go" is the filter's Go button, always followed by the wait described in "Go and waiting". "List" means the transaction rows shown on the activity page. Months and types are chosen from the two lists of the filter (P6).

## PARA-17 AC1
Criterion: "Given I open an account, then I see its number, type, balance and available amount."
Assumptions: D2, D3, D11 (no format asserted), P2, P5, V1, V2, V4. Data: DS2 (Customer M). Preconditions for TC-PARA-17-01 and 02: app running; DS2; fresh browser session; limit set as in "Time limits".

### TC-PARA-17-01 The activity page of a savings account shows number, type, balance and available amount
- Story, criterion: PARA-17 AC1 (number, type, balance, available amount)
- Level: UI. Type: positive. Priority: High (R1).
- Data: the number and type of S (savings, V4), whose balance differs from the balances of A and K.
- Steps:
  1. Log in, wait until Accounts Overview is shown, and read the balance of S on it, in cents.
  2. Click the number of S and wait until the activity page is shown.
  3. Read the number, the type, the balance and the available amount shown on the page. Read both amounts in cents.
- Expected result, four checks reported separately:
  1. the number shown equals the number of S recorded by the setup;
  2. the type shown has the same meaning as the savings type chosen when S was opened, and not the meaning of K's type (V2, assumption, not confirmed by the user);
  3. the balance shown equals the balance of S on the overview (D3);
  4. the available amount shown equals the balance shown (D2).
  (Source: AC1, D2, D3, P2. TC-PARA-16-08 checks the link of every row. The overview balance is itself matched to the database in TC-PARA-16-13.)

### TC-PARA-17-02 The activity page of a checking account shows its type
- Story, criterion: PARA-17 AC1 (type)
- Level: UI. Type: positive. Priority: High.
- Data: the number and type of K (checking, V4).
- Steps: open account K, then read the type shown.
- Expected result: the type shown has the same meaning as the checking type chosen when K was opened, and not the meaning of S's type (V2, assumption, not confirmed by the user). (Source: AC1, P2.)

## PARA-17 AC2
Criterion: "The transaction list shows date, description, debit and credit for each transaction."
Assumptions: D11 (date format, order, empty cell look not asserted), N2, N4, P2, P6, V3. Data: DS3 (Customer P, account T with credit X = 40.75 and debit Y = 15.30). Preconditions for TC-PARA-17-03 and 04: app running; DS3; fresh browser session; limit set as in "Time limits". Steps for both: open account T, choose All months and All types, click Go, wait for the result of Go, wait until the list shows both the credit X and the debit Y.

### TC-PARA-17-03 Every transaction shows a date and a description
- Story, criterion: PARA-17 AC2 (date, description)
- Level: UI. Type: positive. Priority: High.
- Steps: as above, then read the date and description of every transaction row.
- Expected result: there are at least 2 rows. Every row has a non-empty description (N4) and a date that can be read as a calendar day (V3, D11). The text of the description is not checked. (Source: AC2, N4.)

### TC-PARA-17-04 Credit and debit amounts are shown in their own columns
- Story, criterion: PARA-17 AC2 (debit and credit)
- Level: UI. Type: positive. Priority: High (R3).
- Assumption: N2 (what an empty cell contains is not checked, only that the amount is not repeated).
- Steps: as above, then read the credit and debit column of every row.
- Expected result, three checks reported separately:
  1. exactly one row has X in cents in the credit column (incoming amount under credit);
  2. exactly one row has Y in cents in the debit column (outgoing amount under debit);
  3. X does not appear as a debit anywhere in the list, and Y does not appear as a credit anywhere in the list (N2).
  (Source: AC2, N2, P2.)

## PARA-17 AC3
Criterion: "Given I choose a month and type (Credit/Debit/All) and click Go, then only matching transactions show."
Assumptions: D5 (month is the transaction date, type is credit or debit, a transaction must match both, "All" means no limit), N1 (not asserted whether the month needs the same year), P2, P6, V3. Data: DS3 (account T, all transactions dated on the test day, known limit in plan section 6). Preconditions for TC-PARA-17-05 to 10: app running; DS3; fresh browser session; limit set as in "Time limits"; Mt read as in section 1 and R(T) read first (it must contain X and Y).

The cases choose month and type, click Go, wait for the result of that Go, and compare the new list with R(T). "Matching" rows are the rows of R(T) with a credit amount (credit), with a debit amount (debit), or all rows (All). Repeats are counted.

**What carries the month half of AC3.** The cases below show that the current month lists today's transactions. The cases that choose a month other than Mt are counted under AC4 but also prove the month half of AC3: TC-PARA-17-12 to 15 (the month before or after Mt, with each type) and TC-PARA-17-19 (the same filter, then back to All). If P6 shows that the months just before and after Mt are not offered, those cases cannot be built and stop as a recorded gap. AC3 then loses all proof that a month other than the transaction's own excludes transactions: the current month and All months both list everything, so a filter that ignores the month would still pass. The RTM and the epic report must state this. TC-PARA-17-11 (P8) would then be the only proof of the month half.

### TC-PARA-17-05 Current month and Credit
- Story, criterion: PARA-17 AC3
- Level: UI. Type: positive. Priority: High (R3, R5).
- Steps: open account T and read R(T). Choose Mt and Credit, click Go, wait for the result of Go.
- Expected result: the list holds exactly the rows of R(T) that have a credit amount. It contains the credit X, and no row with a debit amount, in particular not the debit Y. (Source: AC3, D5.)

### TC-PARA-17-06 Current month and Debit
- Story, criterion: PARA-17 AC3
- Level: UI. Type: positive. Priority: High (R3, R5).
- Steps: open account T and read R(T). Choose Mt and Debit, click Go, wait for the result of Go.
- Expected result: the list holds exactly the rows of R(T) that have a debit amount. It contains the debit Y, and no row with a credit amount, in particular not the credit X. (Source: AC3, D5.)

### TC-PARA-17-07 Current month and All types, after a narrower filter
- Story, criterion: PARA-17 AC3 ("All" for type)
- Level: UI. Type: positive. Priority: Medium (R5).
- Steps:
  1. Open account T and read R(T).
  2. Choose Mt and Credit, click Go, wait for the result of Go, and wait until the debit Y is no longer listed.
  3. Choose Mt and All, click Go, wait for the result of Go.
- Expected result: the list holds exactly the rows of R(T): the number of rows is the same, and X and Y are both listed. A list still narrowed to credit rows fails the case. (Source: AC3, D5, because all transactions are dated in Mt. The start list of step 3 differs from the expected one, so a filter that does nothing cannot pass.)

### TC-PARA-17-08 All months and Credit
- Story, criterion: PARA-17 AC3
- Level: UI. Type: positive. Priority: High (R3, R5).
- Steps: open account T and read R(T). Choose All months and Credit, click Go, wait for the result of Go.
- Expected result: exactly the credit rows of R(T), X listed, Y not listed. (Source: AC3, D5. Together with TC-PARA-17-05 this separates a type filter that works only with a month from one that works only with All.)

### TC-PARA-17-09 All months and Debit
- Story, criterion: PARA-17 AC3
- Level: UI. Type: positive. Priority: High (R3, R5).
- Steps: open account T and read R(T). Choose All months and Debit, click Go, wait for the result of Go.
- Expected result: exactly the debit rows of R(T), Y listed, X not listed. (Source: AC3, D5.)

### TC-PARA-17-10 All months and All types list every transaction, also after a narrower filter
- Story, criterion: PARA-17 AC3 ("All")
- Level: UI. Type: boundary. Priority: Medium (R5).
- Steps:
  1. Open account T and read R(T).
  2. Choose Mt and Credit, click Go, wait for the result of Go, and wait until the debit Y is no longer listed.
  3. Choose All months and All, click Go, wait for the result of Go.
- Expected result: the list shows again exactly the rows of R(T), with X and Y both listed. A list still narrowed to credit rows fails the case. (Source: AC3, D5. TC-PARA-17-07 changes only the type back to All. This case changes the month and the type.)

### TC-PARA-17-11 Older demo data: each month shows only its own transactions (depends on P8)
- Story, criterion: PARA-17 AC3 (month, which today's data cannot separate within one account)
- Level: UI. Type: positive. Priority: Medium.
- Assumptions: D5, N1, N6 (read-only use of existing demo data is accepted), P6, P8, V3.
- Outcome A (suitable data found in the P8 check): this case is written and run. Preconditions: an account of a customer whose credentials the project already knows (Jira gives john/demo as an example, PARA-14 AC1), with transactions in at least 2 different months and a balance that is not negative. The test opens no account and moves no money. The months M1 and M2 are read at run time from the account's own list, and are chosen so that each occurs in only one year in that account (N1 is not asserted). If the data is no longer there, the case fails as SETUP ERROR and is not skipped.
  - Steps: log in with the known credentials. Open the account. Choose All months and All types, click Go, wait for the result of Go, and read the list with the date of each row. Choose M1 and All, click Go, wait for the result of Go, and read the list. Choose M2 and All, click Go, wait for the result of Go, and read the list.
  - Expected result: the list for M1 holds exactly the rows of the unfiltered list whose date is in M1, and no row dated in M2. The list for M2 holds exactly the rows whose date is in M2, and no row dated in M1. Both lists have at least one row. (Source: AC3, D5.)
- Outcome B (no suitable data): no test is written for this case ID, and the ID stays in the RTM as a recorded gap: "separating two months within one account is not tested". The month half of AC3 then rests on two groups of cases. First, TC-PARA-17-05, 06, 08 and 09 show that the current month and All months list today's transactions. Second, TC-PARA-17-12 to 15 and 17-19 (counted under AC4) show that the month before or after lists none of them. Together they show that the month is used, but not that two different months are told apart within one account. If the neighbouring months are not offered (P6), see "What carries the month half of AC3" above.
- Not counted as certain coverage until the P8 check has been done and the outcome recorded.

## PARA-17 AC4
Criterion: "Given no transactions match, then I see "No transactions found.""
Assumptions: D5, D6 ("No transactions found." appears in place of the list, both when a filter matches nothing and when an account has no transactions), D8 (the text is checked exactly, nothing else is), P6, V3. The message must be visible. Being present in the page is not enough (plan section 5). "No row" means that no transaction row is visible in the list.

Data for TC-PARA-17-12 to 15: DS3 (account T), Mt, and the month before and the month after Mt (section 1). Preconditions: app running; DS3; fresh browser session; limit set as in "Time limits"; the month before or after is offered by the filter (P6), otherwise a recorded gap. Steps for each: open account T, read R(T) (it lists X and Y), choose the month and type of the case, click Go, wait for the result of Go. These cases also prove the month half of AC3 (a month other than the transaction's own shows no matching transaction). See "What carries the month half of AC3".

### TC-PARA-17-12 Month before, All types
- Story, criterion: PARA-17 AC4, and AC3 (month)
- Level: UI. Type: negative, boundary. Priority: High (R3, R4).
- Month and type: month before Mt, All.
- Expected result: the message "No transactions found." is visible and no transaction row is listed. (Source: AC4, D5, D6, D8.)

### TC-PARA-17-13 Month before, Credit
- Story, criterion: PARA-17 AC4, and AC3 (month)
- Level: UI. Type: negative. Priority: Medium.
- Month and type: month before Mt, Credit.
- Expected result: "No transactions found." is visible and no transaction row is listed. X is not listed. (Source: AC4, D5, D6, D8.)

### TC-PARA-17-14 Month before, Debit
- Story, criterion: PARA-17 AC4, and AC3 (month)
- Level: UI. Type: negative. Priority: Medium.
- Month and type: month before Mt, Debit.
- Expected result: "No transactions found." is visible and no transaction row is listed. Y is not listed. (Source: AC4, D5, D6, D8. This case and TC-PARA-17-13 together show a filter that ignores the month for one type only.)

### TC-PARA-17-15 Month after, All types
- Story, criterion: PARA-17 AC4, and AC3 (month)
- Level: UI. Type: negative, boundary. Priority: Medium.
- Month and type: month after Mt, All.
- Expected result: "No transactions found." is visible and no transaction row is listed. (Source: AC4, D5, D6, D8.)

### TC-PARA-17-16 Right month, a type with no transactions (credits only)
- Story, criterion: PARA-17 AC4 (a filter with one of its two conditions matching)
- Level: UI. Type: negative. Priority: High (R3).
- Preconditions: DS4; fresh browser session; account U (credits, no debit); Mt read from U's list; limit set as in "Time limits".
- Steps: open account U, read its unfiltered list (All months, All types, Go, wait for the result of Go) and check that it has at least one credit and no debit row. Choose Mt and Debit, click Go, wait for the result of Go.
- Expected result: "No transactions found." is visible and no transaction row is listed, although the month matches. A filter that ignores the type fails the case. (Source: AC4, D5, D6, D8.)

### TC-PARA-17-17 Right month, a type with no transactions (debits only) (depends on P2)
- Story, criterion: PARA-17 AC4
- Level: UI. Type: negative. Priority: Medium.
- Preconditions: DS4; the account used is Account A of Customer Q, which has a debit (Z moved out) and, if P2 says registration creates no transaction, no credit; limit set as in "Time limits".
- Steps: open Account A of Customer Q, read its unfiltered list (All months, All types, Go, wait for the result of Go) and check that it has at least one debit and no credit row. Choose Mt and Credit, click Go, wait for the result of Go.
- Expected result: "No transactions found." is visible and no transaction row is listed. (Source: AC4, D5, D6, D8.)
- If P2 shows that Account A already has a credit, this case cannot be built this way. It stops as a recorded gap and is reported. It is not skipped silently and not counted as passed.

### TC-PARA-17-18 An account with no transactions shows the message (depends on P3)
- Story, criterion: PARA-17 AC4 (account with no transactions, from D6)
- Level: UI. Type: boundary. Priority: Medium.
- Preconditions: DS5; fresh browser session; P3 verified: the registration account has no transaction until money moves. This case only exists if an account without transactions can be created.
- Steps: open Account A of Customer R. Wait until the activity page is shown. Choose All months and All types, click Go, wait for the result of Go.
- Expected result: "No transactions found." is visible and no transaction row is listed. Nothing is read or asserted before Go, because Jira does not say what the page lists before a filter is chosen (D11). (Source: D6, D8. The wording of AC4 is "no transactions match". This half rests on D6. If it fails, the defect quotes D6 as well as AC4.)
- Outcome if P3 holds: the case is written and run.
- Outcome if P3 fails (every account has a transaction): the case cannot be tested. The first half of AC4 (TC-PARA-17-12 to 17) still covers Jira's wording. The gap is recorded in the RTM and reported to the user.
- Not counted as certain coverage until P3 is verified.

### TC-PARA-17-19 The message goes away when the next filter matches
- Story, criterion: PARA-17 AC4 (the message is shown only when nothing matches), and AC3 (month)
- Level: UI. Type: negative. Priority: High (R5).
- Preconditions: DS3; fresh browser session; limit set as in "Time limits".
- Steps:
  1. Open account T and read R(T) and Mt.
  2. Choose the month before Mt and All, click Go, wait for the result of Go, and wait until "No transactions found." is visible.
  3. Choose All months and All, click Go, wait for the result of Go, and wait until X and Y are listed.
- Expected result, two checks reported separately: (a) the rows of R(T) (X and Y) are listed; (b) "No transactions found." is not visible while they are listed. A message left on screen above listed transactions fails the case. (Source: AC4, D6, D8. The check is made only after the expected rows are visible, so that a page that has not finished loading cannot pass.)

## PARA-17 AC5
Criterion: "Clicking a transaction opens its details page."
Assumptions: Q7 (clicking works on every transaction, one credit and one debit are tested), N3 (the details page must show the clicked transaction's amount), V5 (assumption, not confirmed by the user: if the page shows credit or debit, it must match the clicked transaction), D11 (no address or title asserted), P5, P6. Data: DS3 (account T, X = 40.75 credit, Y = 15.30 debit). Preconditions: app running; DS3; fresh browser session; limit set as in "Time limits". Steps for both: open account T, choose All months and All, click Go, wait for the result of Go, wait until X and Y are listed.

A transfer can also create a transaction of the same amount in the other account (X is a debit in A and Y is a credit in A, P2). So the amount alone cannot show that the details page belongs to the clicked transaction of account T. V5 closes this where the page allows it.

### TC-PARA-17-20 Clicking a credit opens the details of that credit
- Story, criterion: PARA-17 AC5
- Level: UI. Type: positive. Priority: High (R6).
- Steps: as above, then click the transaction row with credit X and wait until the details page is shown. The details page is identified by its own content, decided at P5 and recorded. Read the amount inside the details page.
- Expected result, reported separately: (a) the details page is shown; (b) the amount it shows for the transaction is X, and not Y; (c) if the page shows whether the transaction is a credit or a debit, it shows a credit (V5). If it does not show this, nothing is asserted for (c) and the limit is recorded in the RTM: a details page of a transaction with the same amount in the other account would pass (b). If the page shows more than one amount, (b) is limited to the transaction's own amount, decided at P5 and recorded. (Source: AC5, N3, Q7, V5.)

### TC-PARA-17-21 Clicking a debit opens the details of that debit
- Story, criterion: PARA-17 AC5
- Level: UI. Type: positive. Priority: High (R6).
- Steps: as above, then click the transaction row with debit Y and wait until the details page is shown. Read the amount inside the details page.
- Expected result, reported separately: (a) the details page is shown; (b) the amount it shows for the transaction is Y, and not X; (c) if the page shows whether the transaction is a credit or a debit, it shows a debit (V5). If it does not show this, nothing is asserted for (c) and the limit is recorded in the RTM. (Source: AC5, N3, Q7, V5.)

## PARA-17 AC6
Criterion: "API: GET /accounts/{accountId}/transactions returns the same transactions."
Assumptions: D7 ("same" means the list the page shows with month and type both on All), Q11 (status code and format not asserted, the response must hold the data), N4 (the description must equal the page's), N5 (the date must be the same calendar day, not the same text), P1, P6, P7 (`accountId` is the account number on the page), P2, V3 (including the time zone assumption). The endpoint is called as `GET /accounts/{accountId}/transactions` under the API base address (P1), with the session of the customer if needed.

### TC-PARA-17-22 The API returns the same transactions as the page lists
- Story, criterion: PARA-17 AC6 ("the same transactions": none missing, none extra, same content)
- Level: API (compared with the page). Type: positive. Priority: High (R7).
- Preconditions: DS3; fresh browser session; limit set as in "Time limits".
- Data: the number of T, X and Y.
- Steps:
  1. Open account T, choose All months and All, click Go, wait for the result of Go, and wait until X and Y are listed.
  2. Read every row of the page list as (amount in cents, credit or debit, description, calendar day).
  3. Call the endpoint for the number of T.
  4. Read every transaction of the response as the same four values (the day in the time zone of V3).
- Expected result, five checks reported separately. Every comparison counts repeats and is made in both directions (conventions), so a transaction only in the response, or only on the page, fails it:
  1. **Count:** the number of transactions in the response equals the number of rows on the page, and both contain X and Y;
  2. **Amount:** the amounts in cents of the response and of the page are the same list;
  3. **Credit or debit:** the (amount, credit or debit) pairs are the same list. X is a credit and Y is a debit in both;
  4. **Description:** the (amount, credit or debit, description) triples are the same list, and no description is empty (N4);
  5. **Day:** the (amount, credit or debit, calendar day) triples are the same list. The text of the date may differ (N5).
  (Source: AC6, D7, N4, N5, V3.)

### TC-PARA-17-23 An account without transactions: the API returns an empty list (depends on P3)
- Story, criterion: PARA-17 AC6 (same transactions, none)
- Level: API (compared with the page). Type: boundary. Priority: Medium.
- Preconditions: DS5 (Customer R); P3 verified. The account number is read from the overview and used as `accountId` (P7).
- Steps:
  1. Open Account A of Customer R, choose All months and All, click Go, wait for the result of Go. Read the page: the message and the rows.
  2. Call the endpoint for its number.
  3. Read the response with the same reader as in TC-PARA-17-22.
- Expected result, two checks reported separately: (a) the response is readable as a list of transactions, and that list is empty; (b) the page lists no transaction row (as TC-PARA-17-18). An error, an unreadable response, a body that is not a transaction list, or any transaction in the response fails (a). A response without a transaction because the call failed does not count as an empty list. No particular status code is required (Q11). How an empty list looks in the app's response is settled at P1 and recorded. (Source: AC6, D7, D6.)
- Outcome if P3 fails: no test, gap recorded and reported. Not counted as certain coverage until P3 is verified.

---

# Cases that rest on an assumption or an open fact

| Item | Cases |
|---|---|
| D1 | all cases (data created through the app) |
| D2 | TC-PARA-16-04, TC-PARA-16-05, TC-PARA-17-01 (available amount) |
| D3 | TC-PARA-16-05, TC-PARA-16-12, TC-PARA-16-13, TC-PARA-17-01 (balance) |
| D4 | TC-PARA-16-06, TC-PARA-16-07 |
| D5 | TC-PARA-17-05 to 17-17 |
| D6 | TC-PARA-17-12 to 19, TC-PARA-17-23 (TC-PARA-17-18 and 23 rest mainly on D6) |
| D7 | TC-PARA-16-09 to 11, TC-PARA-17-22, 23 |
| D8 | TC-PARA-17-12 to 19 |
| D9 | TC-PARA-16-12, TC-PARA-16-13 |
| D11 | everything listed under "Not asserted anywhere" |
| Q5 | TC-PARA-16-01, 03, 12, 13 |
| Q7 | TC-PARA-17-20, 21 |
| Q11 | TC-PARA-16-09 to 11, TC-PARA-17-22, 23 |
| Q12 | all cases |
| N1 | TC-PARA-17-05 to 11 (not asserted) |
| N2 | TC-PARA-17-04 |
| N3 | TC-PARA-17-20, 21 |
| N4 | TC-PARA-17-03, 22 |
| N5 | TC-PARA-17-22 |
| N6 | TC-PARA-17-11 |
| P1 | TC-PARA-16-09 to 11, TC-PARA-17-22, 23 |
| P2 | all cases that open accounts or move money |
| P3 | TC-PARA-17-18, TC-PARA-17-23 |
| P4 | TC-PARA-16-12, 13 |
| P5 | TC-PARA-16-08 and every TC-PARA-17 case that opens an activity or details page |
| P6 | TC-PARA-17-03 to 17-23 (every case that uses the filter, including TC-PARA-17-03, 04 and 20 to 23, which choose All and click Go) |
| P7 | TC-PARA-16-09 to 11 (customerId from the login API response), TC-PARA-17-22, 23 (accountId) |
| P8 | TC-PARA-17-11 |
| V1 | TC-PARA-16-01 to 08, TC-PARA-16-10 to 13, TC-PARA-17-01 |
| V2 (assumption, not confirmed by the user) | TC-PARA-17-01, 02 |
| V3 | TC-PARA-17-03 to 17-23 that read a date or a month (time zone assumption not confirmed by the user: TC-PARA-17-22) |
| V4 | TC-PARA-17-01, 02 |
| V5 (assumption, not confirmed by the user) | TC-PARA-17-20, 21 |

# Dependencies and open points

- **P2 outcome**: TC-PARA-16-05 needs an account that can be emptied to exactly zero. TC-PARA-17-17 needs an account with debits and no credit. If not possible, both are recorded gaps.
- **P3 outcome**: TC-PARA-17-18 and TC-PARA-17-23 exist only if an account without transactions can be created. If not, both are recorded gaps. TC-PARA-17-12 to 17 still cover the wording of AC4.
- **P6 outcome**: if the months just before and after Mt are not offered, TC-PARA-17-12 to 15 and 17-19 are recorded gaps and the month half of AC3 loses its proof (see section PARA-17 AC3).
- **P8 outcome**: TC-PARA-17-11 is a test (outcome A) or a recorded gap (outcome B). The P8 queries are commands outside routine work and are run once during the automation of PARA-17 AC3.
- **Known limit**: tests cannot show that the filter separates two months within one account, unless TC-PARA-17-11 is built. Writing older transactions to the database is not allowed (D1, D9).
- **Details page limit (V5)**: if the details page does not show credit or debit, TC-PARA-17-20 and 21 cannot tell the clicked transaction from a transaction of the same amount in the other account.
- **New SELECT** for PARA-16 AC5: covered by the user's standing instruction of 2026-12-19 (plan section 1). SqlTool must be in the running container. PARA-16 AC4 no longer needs the database.
- **Parallel runs**: PARA-31 and PARA-32 can make a registration in a setup fail at random. A SETUP ERROR that matches one of them is reported as such, not as a PARA-5 failure.
- **No cleanup**: created customers, accounts and transactions stay in the database.
