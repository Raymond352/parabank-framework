# PARA-6 test cases: Open New Account

Sources: `docs/context/PARA-6.md` (Jira criteria, word for word) and `docs/test-plans/PARA-6.md` (decisions D1 to D7 of the user, facts to verify P1 to P8, points N1 to N3), plus the carried-over decisions of PARA-4 and PARA-5 named in the plan.
Expected results come only from the acceptance criteria (AC) and the recorded user decisions (D1 to D7, N1 to N3). They never come from what the app happens to do. Decisions are not Jira requirements, so every case names the ones it relies on. If the app disagrees with a case, it is a possible defect and the assertion stays. This holds for the checks that rest on N1, N2 and N3 as for any other (user decisions of 2026-12-20, plan section 8).
All 18 cases are automated and passed on 2026-12-20: UI 11 in `tests/para-18-open-account.spec.js`, API 4 in `tests/para-18-create-account-api.spec.js`, DB 3 in `tests/para-18-open-account-db.spec.js`. Results are in `docs/rtm/PARA-6.md`.

## 1. Conventions used by all cases

- App base address: `http://localhost:8080/parabank/` (BASE). Chrome, headless. No hard waits: every check waits through auto-waiting assertions or awaited events.
- **Story**: PARA-18 "Open a checking or savings account". The only story of epic PARA-6.
- **Customer**: made up by the test (`generateCustomer()`), registered through the app by `runSetup()` (D7), never john/demo. No customer or data is shared between tests. Nothing is written to the database, and nothing is deleted or reset.
- **Setup error**: if registration, the login, or an extra account or transfer made in setup fails, the case stops as **SETUP ERROR**, not as an app failure (D7). No retries are added (PARA-31, PARA-32). **The opening under test is never made by `runSetup`**. The test makes it itself, so a defect in Open New Account is a test failure and never a SETUP ERROR (D7, plan R7).
- **Logged in** means the Log Out option is available and Accounts Overview is shown (`overviewPage.accountTable` visible), reached through the UI login with `logInToOverview()` (D6).
- **Account A**: the account that registration creates. Its number is read by setup from Accounts Overview before any other account is opened (`helper.accountA`). The "first account" in this file always means Account A. A funding account "other than the first" is Account B (below).
- **Before** and **after**: the list of the customer's account numbers with their balances, read with `OverviewPage.readTable()` on a freshly opened Accounts Overview (`overviewPage.open()`). **Before** is read after login and before the opening under test. **After** is read after the opening, on a new load of Accounts Overview (plan R8). A row that is neither an account row nor the Total row (`unclassified`) fails the case; it is never skipped.
- **New number** (D4): the account number shown by the confirmation. It must be non-empty and must not be in **before**, nor in any list read earlier in the same test.
- **Funding account** (F): the account chosen in "Open from account". **New balance** (NB): the balance of the new account in **after**. **Loss** (L): balance of F in **before** minus balance of F in **after**.
- **Amounts** are compared as whole cents with `toCents()`. Text that cannot be read as an amount fails the case. Currency symbol and number format are not asserted. **Never 100.00, `OPENING_DEPOSIT` or any fixed amount as an expected value (D1).** Amounts moved in setup (150.25 below) are data, never expected results.
- **Confirmation check**: "Account Opened!" is compared as exact text (D4, PARA-4 D3) on the element that holds it inside `#openAccountResult` (new locator, P1). It must be visible, not only present. The new number must be visible inside the same result section. The error section `#openAccountError` must not be visible (R8).
- **Not asserted anywhere (plan section 8)**: the amount of the minimum deposit and whether it differs by type, account number format and whether it is a link, where on the page the number is shown beyond being visible with the confirmation, default type and funding account, order of accounts, the API's status code, response format and fields other than the account number, dates and descriptions of the new transactions, whether F may have the same type as the new account, what happens with a funding account that holds too little money.
- **Priority**: High = main path or risk R1, R2, R3, R5, R6. Medium = other variations.
- **Levels**: UI, API (checked on the page, D3) or DB (compared with the page).
- **Merged cases**: a case with several checks lists every check. Each check is reported on its own (`expect.soft` or `test.step`), so one failing check never hides the others. The case fails if any check fails.
- **Comparing lists**: account numbers and TRANSACTION row IDs are compared as lists with repeats counted, in both directions: nothing is only on one side.
- **Decision labels**: a check that rests on N1, N2 or N3 is labelled **"user decision N1, 2026-12-20"** (or N2, N3). Each is kept in its own case or its own named check, so it stays traceable. The map is in section 4.
- **Type check (N3)**: the shown type contains the chosen type, ignoring case, and does not contain the other type. How to read it comes from PARA-5 V2, verified 2026-12-20.
- **Time limits** (as automated, 2026-12-20): the UI and API `describe` blocks use a 90 s test limit, as the PARA-16 and PARA-17 specs do, because registration and setup take time. The DB cases (TC-PARA-18-16 to 18) go in their own `describe` block with a 240 s limit (60 s for each query plus 60 s for the page, for three queries). Both are set through Playwright's timeout setting. These are limits, not waits. `utils/db.js` and the global limit stay as they are.

### Data sets (all made-up, plan section 6)

| Set | Customer | How the test creates it |
|---|---|---|
| DS-A | One customer with the registration account only (Account A). | `runSetup()` with an empty script (as `buildDs5`). The test opens the account itself. |
| DS-B | One customer with Account A and a second account B. | `runSetup()` with a script that does two things. First `openAccount('CHECKING', A)` makes B. Then `transfer('150.25', A, B)` gives B a balance clearly above any minimum deposit. The setup returns the numbers of A and B. The opening under test is not made here (D7). |

Notes on DS-B (not requirements): the amount 150.25 is an example, with cents. At automation it may be changed, but it must stay a figure with cents, must leave both A and B with enough money for one opening, and A and B must be different accounts with different numbers. The test records the balances of A and B in **before**. If A and B cannot both fund an opening (insufficient funds), that is a SETUP ERROR, not a PARA-18 defect, since insufficient funding is out of scope (D5). DS-B gives A and B transactions already in the TRANSACTION table, so the DB cases compare rows before and after (R5).

### Facts and points to verify at automation (plan sections 7 and 8)

P1 to P8 say how to reach things in the app. They are never expected results. A case lists the ones it relies on. Verified results are recorded in this file and in the RTM when automating.

| ID | To verify | Used by |
|---|---|---|
| P1 | The "Account Opened!" text and the new number are inside `#openAccountResult`; the number is in `#newAccountId`. A new locator for the text is added to `OpenAccountPage`. | TC-PARA-18-01 to 04, and every case that opens an account through the page |
| P2 | Address of POST `createAccount` (assumed `services/bank/createAccount` under BASE, three query parameters), whether it needs a session, and how the response is formatted. | TC-PARA-18-12 to 15 |
| P3 | Which values `newAccountType` takes for CHECKING and SAVINGS. Read from the values of the page's type list (`#type` options), or from the app's own description of the service. | TC-PARA-18-12 to 15 |
| P4 | `customerId` from `customerIdViaApi()` (login API); `fromAccountId` is the account number read from Accounts Overview. | TC-PARA-18-12 to 15 |
| P5 | Name of the TRANSACTION table and of its columns for row ID, account, credit or debit, and amount (assumed `TRANSACTION`: `ID`, `ACCOUNT_ID`, `TYPE`, `AMOUNT`), and whether the table name must be quoted. Read from `INFORMATION_SCHEMA.COLUMNS` with a SELECT. | TC-PARA-18-17, 18 |
| P6 | How credit and debit are stored in the type column. Checked once against the transactions API (`transactionsViaApi()`), which gives "Credit" or "Debit". | TC-PARA-18-17, 18 |
| P7 | Where the type of an account can be read: the Account Activity page (`activityPage.accountType`, as in TC-PARA-17-01 and 17-02) and the accounts API (`accountsViaApi()` returns `type`). | TC-PARA-18-08, 14 |
| P8 | The funding account list holds the account numbers as option text, so `OpenAccountPage.openAccount(type, fromNumber)` can choose by label. | every case that opens an account through the page |

### New helpers named by the cases (plan section 4)

- Page object: a locator for the "Account Opened!" text inside `#openAccountResult` (P1).
- Fixture: `openAccountPage` in `fixtures/test.js`.
- API helper: `createAccountViaApi(request, customerId, type, fromAccountId)`. It returns the new account number from the response and throws an error if the response holds no account. It asserts no status code (D3).
- DB helper: one SELECT that returns every TRANSACTION row of the customer's accounts as `{ id, accountId, type, amountCents }`. It fails on a row it cannot read, and never skips it (P5, P6). The ACCOUNT rows of the customer come from a SELECT in `utils/accounts-db.js` (`findAccountBalancesByUsername()` exists and gives ID and BALANCE).

## 2. Summary

| Criterion | Cases | Level | Depends on |
|---|---|---|---|
| PARA-18 AC1 | TC-PARA-18-01 to 04 (4) | UI | D4, D5, D6, P1, P8 |
| PARA-18 AC2 | TC-PARA-18-05 to 08 (4) | UI | D1, D4, D5, N2 (07), N3 (08), P7 |
| PARA-18 AC3 | TC-PARA-18-09 to 11 (3) | UI | D1, D5, N1 (10 check 3, 11) |
| PARA-18 AC4 | TC-PARA-18-12 to 15 (4) | API, checked on the page | D1, D3, D4, D5, P2 to P4, N1, N2, N3 |
| PARA-18 AC5 | TC-PARA-18-16 to 18 (3) | DB, opening through the page | D1, D2, P5, P6, N1, N2 |
| Total | 18 | 11 UI, 4 API, 3 DB | |

Cases that rest on the user decisions N1 to N3 (2026-12-20): TC-PARA-18-07 (N2), 08 (N3), 11 (N1), 14 (N3), and the named checks inside 10 (check 3, N1), 13 (check 4b, N1), 15 (N1, N2) and 18 (N1, N2).

---

# PARA-18: Open a checking or savings account

## PARA-18 AC1
Criterion: "Given I choose CHECKING or SAVINGS and a funding account, when I click Open New Account, then I see "Account Opened!" with the new account number."
Decisions: D4 (text word for word; the number is new for the customer), D5 (both types, and a funding account other than the first), D6 (logged-in by UI login), D7 (the opening is made by the test). Facts: P1, P8.
Common steps for every AC1 case: log in with `logInToOverview()`, read **before**, open Open New Account (`openAccountPage.open()`), choose the type and the funding account (`openAccount(type, fromNumber)`), click Open New Account (done inside `openAccount`), then read the confirmation.

### TC-PARA-18-01 CHECKING opened from the first account shows "Account Opened!" and a new number
- Story, criterion: PARA-18 AC1
- Level: UI. Type: positive, boundary (smallest customer: one account). Priority: High (R3, R8).
- Preconditions: app running; DS-A (Customer with Account A only); fresh browser session; **before** read and holds exactly Account A.
- Data: type CHECKING; funding account Account A (by its number).
- Steps:
  1. Log in as the customer through the UI and read **before**.
  2. Open the Open New Account page.
  3. Choose CHECKING and Account A, click Open New Account.
  4. Wait until the result section is visible, then read the confirmation text and the new number.
- Expected result, three checks reported separately:
  1. the confirmation text is exactly `Account Opened!` and is visible (AC1, D4);
  2. a new account number is visible with it (non-empty), and it is not Account A's number, nor any number in **before** (AC1, D4);
  3. the error section `#openAccountError` is not visible (R8).
  (Source: AC1, D4, D5, D7.)

### TC-PARA-18-02 SAVINGS opened from the first account shows "Account Opened!" and a new number
- Story, criterion: PARA-18 AC1
- Level: UI. Type: positive. Priority: High (R4).
- Preconditions and data: as TC-PARA-18-01, with type SAVINGS.
- Steps: as TC-PARA-18-01, choosing SAVINGS in step 3.
- Expected result: the same three checks as TC-PARA-18-01 (exact text visible; a new number visible that is not in **before**; error section not visible). A page that only works for one of the two types fails here. (Source: AC1, D4, D5.)

### TC-PARA-18-03 CHECKING opened from a second account shows "Account Opened!" and a new number
- Story, criterion: PARA-18 AC1 ("a funding account", not only the first)
- Level: UI. Type: positive, boundary. Priority: High (R2, R3).
- Preconditions: app running; DS-B (Account A and Account B, B opened and funded in setup); fresh browser session; **before** holds exactly A and B.
- Data: type CHECKING; funding account Account B.
- Steps: as TC-PARA-18-01, choosing CHECKING and Account B in step 3.
- Expected result, three checks reported separately: (1) the confirmation text is exactly `Account Opened!` and is visible; (2) a visible new number that is neither A's, nor B's, nor any other number in **before**, so an app that shows the number of the funding account or of an old account fails; (3) the error section is not visible. (Source: AC1, D4, D5.)

### TC-PARA-18-04 Two openings in a row each show a new number
- Story, criterion: PARA-18 AC1 ("the new account number", for each opening)
- Level: UI. Type: boundary. Priority: Medium (R3).
- Preconditions: DS-A; fresh browser session.
- Data: first opening CHECKING from Account A, second opening SAVINGS from Account A.
- Steps:
  1. Log in and read **before**.
  2. Open Open New Account, choose CHECKING and Account A, click Open New Account, read the confirmation and the number N1.
  3. Open the Open New Account page again, choose SAVINGS and Account A, click Open New Account, read the confirmation and the number N2.
- Expected result, four checks reported separately: (1) after the first opening, the exact text `Account Opened!` is visible with a number N1 that is not in **before**; (2) after the second opening, the exact text `Account Opened!` is visible with a number N2; (3) N2 is not in **before** and is not N1 (a number shown twice, or the old number of the first opening, fails); (4) the error section is not visible after either opening. (Source: AC1, D4. A page that keeps showing the earlier result or number fails (2) or (3).)

## PARA-18 AC2
Criterion: "The new account appears in Accounts Overview with the minimum deposit as its balance."
Decisions: D1 (no fixed amount: the new balance equals what the funding account lost, to the cent, and is greater than zero), D4 (the shown number is the account that then appears), D5. Facts: P1, P7, P8.
Common steps for TC-PARA-18-05 and 06: log in, read **before**, open Open New Account, choose the type and funding account, click Open New Account, read the new number from the confirmation, then open Accounts Overview anew (`overviewPage.open()`) and read **after**. Compute L of the funding account (F) and NB.

### TC-PARA-18-05 The new CHECKING account appears in Accounts Overview with a balance equal to the funding account's loss
- Story, criterion: PARA-18 AC2 (appears; balance is the deposit)
- Level: UI. Type: positive. Priority: High (R1, R3).
- Preconditions: DS-A; fresh browser session.
- Data: type CHECKING; funding account Account A.
- Steps: common steps above.
- Expected result, four checks reported separately:
  1. **after** contains an account row with the new number from the confirmation, exactly once (AC2, D4);
  2. that row's balance is readable as an amount and is greater than zero (AC2, D1);
  3. the new number was not in **before** (so the row did not exist already; D4);
  4. NB equals L of the funding account (Account A), to the cent (D1).
  (Source: AC2, D1, D4. An app that shows a number that never appears, opens the account with zero balance, or gives it a balance different from what the funding account lost, fails.)

### TC-PARA-18-06 A SAVINGS account funded from a second account appears in Accounts Overview with a balance equal to the funding account's loss
- Story, criterion: PARA-18 AC2
- Level: UI. Type: positive, boundary. Priority: High (R1, R2, R3).
- Preconditions: DS-B; fresh browser session.
- Data: type SAVINGS; funding account Account B.
- Steps: common steps above.
- Expected result, four checks reported separately, as TC-PARA-18-05: (1) **after** has exactly one row with the new number; (2) its balance is greater than zero (D1); (3) the new number was not in **before**, so it is not A's or B's; (4) NB equals L of the funding account (Account B), to the cent (D1). (Source: AC2, D1, D4, D5.)

### TC-PARA-18-07 Exactly one account is added (user decision N2, 2026-12-20)
- Story, criterion: PARA-18 AC2 (the new account appears; one account per opening)
- Level: UI. Type: negative, boundary. Priority: Medium (R3).
- Decision: N2, user decision 2026-12-20, taken from AC1 "the new account number" and AC5 "a new ACCOUNT row", both singular.
- Preconditions: DS-A; fresh browser session.
- Data: type SAVINGS; funding account Account A.
- Steps: common steps of AC2.
- Expected result: the list of account numbers in **after** equals the list of **before** plus exactly the new number, with repeats counted, in both directions. An extra account, a missing old account, or the new number twice fails. (Source: N2, D4.)

### TC-PARA-18-08 The new accounts have the chosen types (user decision N3, 2026-12-20)
- Story, criterion: PARA-18 AC2 / AC1 (the chosen type: "I choose CHECKING or SAVINGS")
- Level: UI. Type: positive, negative. Priority: High (R4).
- Decision: N3, user decision 2026-12-20, taken from the story "open a new checking or savings account". No criterion says where the type is shown. It is read where P7 shows it.
- Preconditions: DS-A; fresh browser session; P7 verified (the Account Activity page shows the type).
- Data: first opening CHECKING, second opening SAVINGS, both from Account A. Both numbers are read from the confirmations.
- Steps:
  1. Log in and read **before**.
  2. Open an account of type CHECKING from Account A, read its number K.
  3. Open an account of type SAVINGS from Account A, read its number S.
  4. Open Accounts Overview, click K and read the type shown on the activity page. Go back, click S and read the type shown.
- Expected result, two checks reported separately: (1) the type shown for K is CHECKING, by the type check (N3) in section 1; (2) the type shown for S is SAVINGS, by the type check (N3) in section 1. An app that creates every account with the same type fails (1) or (2). (Source: N3, D5.)

## PARA-18 AC3
Criterion: "The funding account's balance drops by the same amount."
Decisions: D1 (the funding account's loss equals the new balance, to the cent, and is greater than zero), D5 (the chosen funding account is the one that drops, including one that is not the first). N1 for check 3 of TC-PARA-18-10 and for TC-PARA-18-11. Facts: P1, P8.
Common steps for TC-PARA-18-09 to 11: log in, read **before**, open Open New Account, choose the type and funding account, click Open New Account, read the new number, open Accounts Overview anew, read **after**.

### TC-PARA-18-09 The first account drops by exactly the new account's balance
- Story, criterion: PARA-18 AC3
- Level: UI. Type: positive, boundary (balance with cents: 515.50 start). Priority: High (R1).
- Preconditions: DS-A; fresh browser session; **before** holds Account A with a balance above zero.
- Data: type SAVINGS; funding account Account A (TC-PARA-18-05 uses CHECKING from A, so this case differs in type).
- Steps: common steps above, then compute L = balance of A in **before** minus balance of A in **after**, in cents, and NB.
- Expected result, two checks reported separately:
  1. L is greater than zero (the balance dropped);
  2. L equals NB to the cent (the same amount, D1).
  (Source: AC3, D1. An app that takes a different amount from the funding account, or takes nothing, fails 1 or 2.)

### TC-PARA-18-10 A second account drops by exactly the new account's balance, and the first account does not
- Story, criterion: PARA-18 AC3 ("the funding account", the chosen one)
- Level: UI. Type: positive, negative. Priority: High (R1, R2).
- Preconditions: DS-B; fresh browser session; **before** holds A and B, each with a balance above zero.
- Data: type CHECKING; funding account Account B (TC-PARA-18-06 uses SAVINGS from B, so this case differs in type).
- Steps: common steps above, then compute L for B, and NB.
- Expected result, three checks reported separately:
  1. the balance of B dropped: L (B) is greater than zero;
  2. L (B) equals NB to the cent (D1);
  3. **(N1, user decision 2026-12-20)** the balance of A in **after** equals its balance in **before**, to the cent. It notices an app that ignores the chosen funding account and takes the money from A.
  (Source: AC3, D1, D5, N1. If the app takes the money from A, checks 1, 2 and 3 all fail, and the failure message names A and B.)

### TC-PARA-18-11 No other account of the customer changes (user decision N1, 2026-12-20)
- Story, criterion: PARA-18 AC3 (the funding account drops; others keep their balance)
- Level: UI. Type: negative. Priority: Medium (R2).
- Decision: N1, user decision 2026-12-20, taken from the story text "funded from one of my accounts" and from D5. Jira and D2 speak only of the new and the funding account.
- Preconditions: DS-B; fresh browser session. TC-PARA-18-10 funds from B, so this case funds from A, so that B is the "other" account and the case is not a duplicate of 10.
- Data: type CHECKING; funding account Account A. B has transactions and a balance from setup.
- Steps: common steps of AC3, then compare the balance of B in **before** with its balance in **after**.
- Expected result: the balance of B in **after** equals its balance in **before**, to the cent. (Source: N1, D5. Whether exactly one account is added is TC-PARA-18-07, N2, not this case.)

## PARA-18 AC4
Criterion: "API: POST /createAccount?customerId&newAccountType&fromAccountId creates the account."
Decisions: D3 (creates the account = the call succeeds and returns the new account; afterwards the account passes the same checks as one opened through the page: it belongs to the customer; the balance and funding rules of D1 hold; no status code is asserted), D1, D4, D5. Facts: P2 (address, session, response), P3 (type values), P4 (`customerId`, `fromAccountId`).
Common steps for TC-PARA-18-12 to 15: the customer is registered by setup (D7). The test gets `customerId` with `customerIdViaApi()` (P4), logs in through the UI (D6) and reads **before** (the account numbers there are the values for `fromAccountId`, P4). It calls `createAccountViaApi(request, customerId, type, fromAccountId)` with the type value of P3. The test then opens Accounts Overview anew and reads **after**.
The call counts as successful when the response holds the number of the new account. A response with no account number fails the case (D3). The account opening under test is the API call itself, never made in setup (D7).

### TC-PARA-18-12 POST createAccount for CHECKING from the first account creates the account
- Story, criterion: PARA-18 AC4
- Level: API, checked on Accounts Overview. Type: positive. Priority: High (R1, R6).
- Preconditions: DS-A; P2, P3, P4 verified.
- Data: type CHECKING (value from P3); `fromAccountId` Account A.
- Steps: common steps of AC4.
- Expected result, four checks reported separately:
  1. the response holds an account number (the new number; D3);
  2. the new number was not in **before**, and **after** contains a row with it exactly once (it belongs to the customer; D3, D4);
  3. the balance of the new account is greater than zero (D1);
  4. the balance of Account A dropped by exactly the new account's balance, to the cent (D1, D3).
  (Source: AC4, D1, D3, D4. No status code is asserted. A call that returns a number but creates nothing fails 2. A call that ignores `fromAccountId` or moves another amount fails 4. The same rules are applied as for the page, so an API that behaves differently from the page is noticed; R6.)

### TC-PARA-18-13 POST createAccount for SAVINGS from a second account uses that account
- Story, criterion: PARA-18 AC4
- Level: API, checked on Accounts Overview. Type: positive, boundary. Priority: High (R2, R6).
- Preconditions: DS-B; P2, P3, P4 verified.
- Data: type SAVINGS (value from P3); `fromAccountId` Account B.
- Steps: common steps of AC4.
- Expected result, five checks reported separately: (1) the response holds an account number; (2) it was not in **before**, and **after** holds a row with it exactly once; (3) its balance is greater than zero (D1); (4a) the balance of B dropped by exactly the new balance, to the cent (D1, D5); (4b) **(N1, user decision 2026-12-20)** the balance of A in **after** equals its balance in **before**, to the cent. (Source: AC4, D1, D3, D4, D5, N1.)

### TC-PARA-18-14 The type value sent to the API is respected (user decision N3, 2026-12-20)
- Story, criterion: PARA-18 AC4 (the `newAccountType` parameter)
- Level: API, checked on the page. Type: positive, negative. Priority: High (R4, R6).
- Decision: N3, user decision 2026-12-20, as TC-PARA-18-08.
- Preconditions: DS-A; P2, P3, P4, P7 verified.
- Data: first call CHECKING, second call SAVINGS (values from P3), both with `fromAccountId` Account A.
- Steps:
  1. Get `customerId`, log in through the UI, read **before**.
  2. Call the API with CHECKING and Account A, read the number K from the response.
  3. Call the API with SAVINGS and Account A, read the number S.
  4. Open Accounts Overview, click K and read the type shown on the activity page; go back, click S and read its type.
- Expected result, three checks reported separately: (1) the type shown for K is CHECKING, by the type check (N3) in section 1; (2) the type shown for S is SAVINGS, by the type check (N3) in section 1; (3) K and S are two different new numbers, neither in **before**. An API that ignores the type parameter fails (1) or (2). (Source: N3, D3, D5.)

### TC-PARA-18-15 The API call adds exactly one account and changes nothing else (named checks, user decisions N1 and N2, 2026-12-20)
- Story, criterion: PARA-18 AC4 (creates the account)
- Level: API, checked on Accounts Overview. Type: negative. Priority: Medium (R2, R3).
- Decisions: N2 and N1, user decisions 2026-12-20, as in TC-PARA-18-07 and 11. Check 1 rests on N2 and check 2 on N1.
- Preconditions: DS-B; P2, P3, P4 verified.
- Data: type CHECKING (value from P3); `fromAccountId` Account A (so B is the other account).
- Steps: common steps of AC4.
- Expected result, two checks reported separately: (1) **(N2, user decision 2026-12-20)** the list of numbers in **after** equals **before** plus exactly the number returned by the response, with repeats counted, in both directions; (2) **(N1, user decision 2026-12-20)** the balance of B in **after** equals its balance in **before**, to the cent. (Source: N1, N2, D3.)

## PARA-18 AC5
Criterion: "DB: a new ACCOUNT row and matching TRANSACTION rows exist."
Decisions: D1 (amounts), D2 ("matching TRANSACTION rows" means exactly one credit in the new account and exactly one debit in the funding account, each for the same amount as in D1), D5, D7. The database is read-only: SELECT only through `utils/db.js` (PARA-4 D5, PARA-5 D9). Facts: P5, P6. SqlTool must be in the running container (plan section 7).
The opening is made through the page, in the test, never in setup (plan section 4, D7). The cases use DS-B, so that the funding account is not the first and already holds transactions from setup, which makes the before-and-after comparison by row ID meaningful. All three cases go in their own `describe` block with the longer limit of section 1.
Common steps for TC-PARA-18-16 to 18: log in, read **before** (page). Read the customer's TRANSACTION rows (**T-before**, with row ID, account, credit or debit, and amount). Open an account through the page and read the new number. Open Accounts Overview anew and read **after**. Then run the SELECTs named in the case. New TRANSACTION rows are those whose row ID is not in **T-before**. TC-PARA-18-16 skips the TRANSACTION reads (it checks the ACCOUNT row only).

### TC-PARA-18-16 A new ACCOUNT row exists for the shown number, with the shown balance
- Story, criterion: PARA-18 AC5 ("a new ACCOUNT row")
- Level: DB (compared with the page). Type: positive. Priority: High (R3).
- Preconditions: DS-B; PARA-5 fact P4 (`ACCOUNT.ID`, `ACCOUNT.BALANCE`), and the `ACCOUNT.CUSTOMER_ID` join already used by `findAccountBalancesByUsername()` in the PARA-16 DB cases; SqlTool in the container.
- Data: type SAVINGS; funding account Account B. The customer's username.
- Steps:
  1. Log in, read **before**.
  2. Open an account through the page: SAVINGS from Account B. Read the new number.
  3. Open Accounts Overview anew and read **after**.
  4. Run the SELECT on ACCOUNT joined to CUSTOMER for the customer's username (`findAccountBalancesByUsername()`) and read all rows.
- Expected result, three checks reported separately:
  1. the ACCOUNT table holds exactly one row whose ID is the new number, and that number was not in **before** (it is a new row);
  2. that row belongs to the customer (it is returned by the query for the customer's username);
  3. the row's balance equals the new account's balance on Accounts Overview in **after**, in cents (D1).
  (Source: AC5, D1, D4. A number shown on the page that is not in the table fails 1 and 2. A row with another balance fails 3.)

### TC-PARA-18-17 The new TRANSACTION rows are one credit in the new account and one debit in the funding account, for the same amount
- Story, criterion: PARA-18 AC5 ("matching TRANSACTION rows")
- Level: DB (compared with the page). Type: positive, negative. Priority: High (R1, R2, R5).
- Preconditions: DS-B; P5 and P6 verified; SqlTool in the container.
- Data: type CHECKING; funding account Account B. The customer's username.
- Steps: common steps of AC5, opening CHECKING from Account B. Then run the TRANSACTION SELECT again (**T-after**), and compute the new rows (row ID not in **T-before**). Let NB be the new account's balance in **after**.
- Expected result, three checks reported separately (D2):
  1. exactly one new row is in the new account, and it is a credit (no second credit);
  2. exactly one new row is in Account B, and it is a debit (no second debit);
  3. the credit's amount and the debit's amount each equal NB to the cent (D1: NB is read from the page, never 100.00; so the two amounts are also equal).
  (Source: AC5, D1, D2. An app that creates no debit, two credits, a debit in Account A instead of B, or different amounts fails the check named. The row IDs come from the table, never from an assumed value.)
- Note: whether a new row appears in any other account is checked in TC-PARA-18-18 (N1), not here.

### TC-PARA-18-18 The opening adds no other ACCOUNT or TRANSACTION row (named checks, user decisions N1 and N2, 2026-12-20)
- Story, criterion: PARA-18 AC5 ("a new ACCOUNT row", "matching TRANSACTION rows", nothing more)
- Level: DB (compared with the page). Type: negative. Priority: Medium (R3, R5).
- Decisions: N2 and N1, user decisions 2026-12-20. Check 1 rests on N2 and check 2 on N1.
- Preconditions: DS-B; P5 and P6 verified; PARA-5 fact P4 (`ACCOUNT.ID`, `ACCOUNT.BALANCE`) and the `ACCOUNT.CUSTOMER_ID` join of `findAccountBalancesByUsername()`; SqlTool in the container.
- Data: type SAVINGS; funding account Account A (so B is the other account).
- Steps: common steps of AC5 (SAVINGS from Account A), then run the ACCOUNT SELECT (`findAccountBalancesByUsername()`) and the TRANSACTION SELECT again.
- Expected result, two checks reported separately:
  1. **(N2, user decision 2026-12-20)** the customer's ACCOUNT rows after the opening are exactly the account numbers of **before** plus the new number, with repeats counted, in both directions;
  2. **(N1, user decision 2026-12-20)** no new TRANSACTION row (row ID not in **T-before**) belongs to an account other than the new account and Account A, so none belongs to B.
  (Source: N1, N2, D2.)

---

# 3. Coverage of the criteria

| Criterion | Cases | Risks covered |
|---|---|---|
| AC1 | TC-PARA-18-01, 02, 03, 04 | R3, R4, R8; D5 (CHECKING first, SAVINGS first, CHECKING from a second account) |
| AC2 | TC-PARA-18-05, 06, 07 (N2), 08 (N3) | R1, R3, R4 |
| AC3 | TC-PARA-18-09, 10 (check 3, N1), 11 (N1) | R1, R2 |
| AC4 | TC-PARA-18-12, 13, 14 (N3), 15 (N1, N2) | R2, R4, R6 |
| AC5 | TC-PARA-18-16, 17, 18 (N1, N2) | R1, R2, R3, R5 |

Combinations (D5), every case that opens an account, by type and funding account (a case that opens two accounts appears under both):
- CHECKING from the first account: 01, 04, 05, 08, 11, 12, 14, 15.
- SAVINGS from the first account: 02, 04, 07, 08, 09, 14, 18.
- CHECKING from a second account (B): 03, 10, 17.
- SAVINGS from a second account (B): 06, 13, 16.
- Through the API: 12 (CHECKING), 13 (SAVINGS), 14 (CHECKING and SAVINGS), 15 (CHECKING).
- Double openings: 04, 08 and 14 (CHECKING then SAVINGS, both from the first account).

## 4. User decisions N1 to N3 (2026-12-20) and where they are used

The user answered "Yes" to N1, N2 and N3 on 2026-12-20. They are user decisions, not Jira requirements. A failure on one of these checks is a possible defect, like any other.

| Item | What it asserts | Where |
|---|---|---|
| N1 | The customer's other accounts (not the new one and not the funding account) keep their balance and get no new TRANSACTION row. | TC-PARA-18-11; check 3 of TC-PARA-18-10; check 4b of TC-PARA-18-13; check 2 of TC-PARA-18-15; check 2 of TC-PARA-18-18 |
| N2 | Exactly one account is added per opening. | TC-PARA-18-07; check 1 of TC-PARA-18-15; check 1 of TC-PARA-18-18 |
| N3 | The new account has the type that was chosen (CHECKING or SAVINGS), read where the app shows it (P7). | TC-PARA-18-08, TC-PARA-18-14 |

Every criterion of AC1 to AC5 also has at least one case that does not rest on an N item (AC1: 01 to 04, AC2: 05, 06, AC3: 09, 10 checks 1 and 2, AC4: 12, 13 checks 1 to 4a, AC5: 16, 17).

## 5. Decisions and facts named by the cases

| Item | Cases |
|---|---|
| D1 | 05, 06, 09, 10, 12, 13, 16, 17 (no fixed amount; equality and greater than zero) |
| D2 | 17, 18 |
| D3 | 12 to 15 |
| D4 | 01 to 07, 12, 13, 16 |
| D5 | 01 to 04, 06, 08, 10, 11, 13, 14, 16 to 18 |
| D6 | all UI cases, and the page readings in the API and DB cases |
| D7 | all cases (the opening under test is never made by `runSetup`) |
| N1 | 10 (check 3), 11, 13 (check 4b), 15 (check 2), 18 (check 2) |
| N2 | 07, 15 (check 1), 18 (check 1) |
| N3 | 08, 14 |
| P1 | 01 to 04, and every case that opens an account through the page |
| P2, P3, P4 | 12 to 15 |
| P5, P6 | 17, 18 |
| PARA-5 P4 (`ACCOUNT.ID`, `ACCOUNT.BALANCE`) and the `CUSTOMER_ID` join of `findAccountBalancesByUsername()` | 16, 18 |
| P7 | 08, 14 |
| P8 | every case that opens an account through the page |

## 6. Dependencies and open points

### Verified outcomes of P1 to P8 (2026-12-20, read-only)

Recorded from the automation (copied from `docs/rtm/PARA-6.md`). None is an expected result, and none changes a step, data item or expected result of any case. All 18 cases are automated and passed on 2026-12-20.

| ID | Outcome |
|---|---|
| P1 | Confirmed. "Account Opened!" is the level 1 heading inside `#openAccountResult` (`OpenAccountPage.confirmation`). The number is in `#newAccountId` (`OpenAccountPage.shownNumber()`). |
| P2 | Confirmed. POST `services/bank/createAccount` under the base address, with `customerId`, `newAccountType` and `fromAccountId` as query parameters, as listed by the app's service description (`services/bank?_wadl`). No session is needed or sent. The XML response holds an `<account>` with `<id>` (`createAccountViaApi()`). |
| P3 | The service description says `newAccountType` is an integer. The values are read from the `value` of the options in the page's type list (`OpenAccountPage.typeValue()`), never written in a test. |
| P4 | Confirmed. `customerId` comes from `customerIdViaApi()`. `fromAccountId` is the account number read from Accounts Overview. |
| P5 | Confirmed. Table `TRANSACTION`, no quoting needed. Columns `ID`, `ACCOUNT_ID`, `TYPE` (INTEGER), `DATE`, `AMOUNT` (DECIMAL), `DESCRIPTION` (`findTransactionsByUsername()`). |
| P6 | `TYPE` is an integer: 0 is a credit, 1 is a debit. Checked against `GET services/bank/transactions/{id}` ("Credit" for type 0, "Debit" for type 1). Any other value makes the helper throw. |
| P7 | Confirmed. The Account Activity page shows the type (`activityPage.accountType`). |
| P8 | Confirmed. The funding account list holds the account numbers as option text. |

### Open points

- **P2 to P4 outcome (API)**: confirmed as above; no workaround was needed. The values are never expected results. If the API needed a logged-in session that `customerIdViaApi()` cannot provide, the user would be asked before a workaround.
- **P5 and P6 outcome (DB)**: confirmed as above. A failure caused by wrong column names or type values would be a helper problem, not a defect.
- **P7 outcome**: the type is shown on the activity page, so the accounts API (`accountsViaApi()`) was not needed as an alternative reading. TC-PARA-18-08 and 14 are not gaps.
- **Funding for DS-B**: TC-PARA-18-03, 06, 10, 11, 13, 15, 16, 17 and 18 need both A and B to cover one opening. A setup in which either does not is a SETUP ERROR (insufficient funds are out of scope, D5).
- **Parallel runs**: PARA-31 and PARA-32 can make a registration in a setup fail at random. A SETUP ERROR that matches one of them is reported as such, not as a PARA-18 failure. No retries. Run one test file at a time and not during the nightly Jenkins build.
- **No cleanup**: created customers, accounts and transactions stay in the database. The app's reset and clean services are never called.
- **Time zone (PARA-34)**: no date or description of the new transactions is asserted, so it does not affect this epic.
