# PARA-7 test cases: Transfer Funds

Sources: `docs/context/PARA-7.md` (Jira criteria, word for word) and `docs/test-plans/PARA-7.md` (user decisions D1 to D17, facts to verify P1 to P8, user decisions N1 to N8 of 2026-12-20), plus the carried-over decisions of PARA-4, PARA-5 and PARA-6 named in the plan.
Expected results come only from the acceptance criteria (AC) and the recorded user decisions (D1 to D17, N1 to N8). They never come from what the app happens to do. Decisions are not Jira requirements, so every case names the ones it relies on. If the app disagrees with a case, it is a possible defect and the assertion stays (D8). This holds for checks that rest on N1 to N8 as for any other.
There are 38 cases: PARA-19 has 20 and PARA-20 has 18. PARA-19 is automated and was run on 2026-12-20: 20 of 20 pass (`tests/para-19-transfer.spec.js` 14, `tests/para-19-transfer-api.spec.js` 3, `tests/para-19-transfer-db.spec.js` 3). PARA-20 is automated (`tests/para-20-reject-transfer.spec.js` UI 01 to 10, `tests/para-20-reject-transfer-api.spec.js` API 11 to 18): 4 of 18 pass (01, 06, 11, 16: empty and non-numeric amounts refused) and 14 fail on app defects PARA-35 (zero amount: 02, 03, 12, 13), PARA-36 (negative amount: 04, 05, 14, 15), PARA-37 (over balance: 07, 08, 17) and PARA-38 (same account: 09, 10, 18). The assertions are unchanged. Results and defects are in `docs/rtm/PARA-7.md`.

## 1. Conventions used by all cases

- App base address: `http://localhost:8080/parabank/` (BASE). Chrome, headless. No hard waits: every check waits through auto-waiting assertions or awaited events.
- **Stories**: PARA-19 "Transfer money between my accounts" and PARA-20 "Reject invalid transfers". Criteria are numbered AC1, AC2 and so on in Jira's order (Jira does not number them).
- **Customer**: made up by the test (`generateCustomer()`), registered through the app by `runSetup()` (D15), never john/demo. No customer or data is shared between tests. Nothing is written to the database, and nothing is deleted or reset.
- **Setup error**: if registration, the login or the opening of an extra account in setup fails, the case stops as **SETUP ERROR**, not as an app failure (D15). No retries are added (PARA-31, PARA-32). **No transfer is made in setup, and `helper.transfer` is never used.** The transfer or attempt under test is made by the test itself, so a defect in Transfer Funds is a test failure and never a SETUP ERROR (D15, plan R9).
- **Logged in** means the Log Out option is available and Accounts Overview is shown (`overviewPage.accountTable` visible), reached through the UI login with `logInToOverview()` (D17).
- **Accounts**: A is the account that registration creates (the "first account", read by setup from Accounts Overview as `helper.accountA`). B and C are checking accounts opened from A in setup. In every case the roles are named: **source** (S), **destination** (T) and **other** (O, the third account).
- **Before** and **after**: the list of the customer's account numbers with their balances, read with `OverviewPage.readTable()` on a freshly opened Accounts Overview (`overviewPage.open()`). **Before** is read after login and before the transfer or attempt. **After** is read after the outcome is visible (UI) or the API call has returned, on a new load of Accounts Overview (plan R3, R8). A row that is neither an account row nor the Total row (`unclassified`) fails the case; it is never skipped.
- **Amounts** are compared as whole cents with `toCents()`. Text that cannot be read as an amount fails the case. Currency symbol and number format are not asserted (D2). The amount typed is text with a point (a repository fact, not a requirement). **Balances are never fixed in a test:** they are read in **before**. The amounts quoted in the cases (25.50, 10.5, 7, 0.01) are inputs, not expected results. Within one test the amount differs from every other amount in that test and from the balances of setup (R14). A case whose valid amount is higher than the source balance in **before** stops as **SETUP ERROR** (the data is wrong, not the app).
- **Valid amount** (D1): greater than zero, up to two decimals, no maximum other than the source balance.
- **Success check on the page** (PARA-19 AC1): the result section (`#showResult`, P1) is visible and the error section (`#showError`) is not visible.
- **Refused** (D4, N2): all three hold. (a) The text "Transfer Complete!" is not visible anywhere on the page. (b) Some error is visible: the error section `#showError`, or a message at the field. Its wording is not asserted (N2). (c) No balance changes: in **after**, S, T and every other account (D16) have exactly the balance they had in **before**, to the cent (D5). A submit that the page blocks before sending (P2) also counts as refused, if (a), (b) and (c) hold. Transaction rows are not checked for refusals (D5).
  - **Same account not selectable (N8, user decision 2026-12-20, PARA-20 AC3 only):** if the page does not let the customer pick the same account in both the "from" and "to" lists at all, that counts as refused: the transfer is impossible. The case then passes if the same account cannot be picked in both lists and no balance changes (A, B and C unchanged on Accounts Overview). No error is required in that branch; N2 applies only when a submit is possible and blocked.
- **Error status** (D13, N4): the API response status is 400 to 499 or 500 to 599. Status 200 fails. Any other status (201, 204, 3xx) fails too (N4). No body is asserted.
- **Merged cases**: a case with several checks lists every check. Each check is reported on its own (`expect.soft` or `test.step`), so one failing check never hides the others. The case fails if any check fails.
- **Comparing rows**: TRANSACTION row IDs are compared as lists with repeats counted, in both directions: nothing is only on one side. New rows are those whose row ID is not in **T-before**.
- **Priority**: High = main path or risk R1, R2, R3, R5, R6. Medium = other variations.
- **Levels**: UI, API (the call is made through the request, the result is checked on Accounts Overview) or DB (the transfer is made through the page, the result is compared with the database).
- **Time limits** (planned): the UI and API `describe` blocks use a 90 s test limit, because registration and setup take time. Two cases read the database and get a 240 s limit (60 s for each query plus 60 s for the pages): TC-PARA-19-17 has its own `describe` block with the 240 s limit inside `tests/para-19-transfer-api.spec.js` (the other API cases of that file keep 90 s), and the DB cases TC-PARA-19-18 to 20 go in their own `describe` block with the 240 s limit in `tests/para-19-transfer-db.spec.js`. All are set through Playwright's timeout setting. These are limits, not waits. `utils/db.js` and the global limit stay as they are.
- **Not asserted anywhere** (plan section 8): wording, place and style of any error; display format of the amount and of account numbers; order of the two numbers on the confirmation (unless N1 applies); default choice in the lists; order of accounts and activity rows; dates of the new transactions; the API's success status, response format and error body; an amount equal to the source balance; transaction rows after a refusal; amounts with more than two decimals (N6); a missing API parameter (N5); another customer's accounts; logged-out visitors.

### Data sets (all made up, plan section 6)

| Set | Customer | How the test creates it |
|---|---|---|
| DS-T3 | One customer with the registration account A and two accounts B and C opened from A. No transfer. | New builder: `runSetup()` with two `openAccount('CHECKING', A)` calls. It returns the numbers of A, B and C. |

DS-T2 (A and B only) is not used: every case uses DS-T3, so every transfer has an "other" account (D16). Every case registers its own DS-T3 customer.

### Facts and points to verify at automation (plan section 7)

P1 to P8 say how to reach things in the app. They are never expected results. A case lists the ones it relies on. Verified results are recorded here and in the RTM when automating.

| ID | To verify | Used by |
|---|---|---|
| P1 | "Transfer Complete!", the amount and the two account numbers are inside `#showResult`; whether the numbers are labelled as from and to. New locators are added to `TransferPage`. | TC-PARA-19-01 to 05, and every case that transfers through the page |
| P2 | Whether the page blocks a submit before sending (empty, non-numeric, same account), how it shows that, and which request the page sends, so a test can tell "blocked" from "sent". **Confirmed by the PARA-20 tests (2026-12-20):** the page does no check of its own and every submit sends the request. An empty amount and "abc" get an error. Zero, negative, over-balance and same-account amounts are accepted and the page shows "Transfer Complete!". | TC-PARA-20-01 to 10 |
| P3 | The "from" and "to" lists both offer every account, with the number as option text, so the same account can be chosen in both. **Confirmed by the PARA-20 tests (2026-12-20):** the same account can be picked in both lists, so TC-PARA-20-09 and 10 used the normal refusal rule, not N8. | every page transfer, TC-PARA-20-09, 10 |
| P4 | Address of POST `transfer` (assumed `services/bank/transfer` under BASE, with `fromAccountId`, `toAccountId`, `amount` as query parameters, amount as text with a point, no session), and how the response looks. Read from the service description (`services/bank?_wadl`). | TC-PARA-19-15 to 17, TC-PARA-20-11 to 18 |
| P5 | A new transfer appears on the activity page (month and type "All") with its description and its amount under Debit or Credit, as `ActivityPage.readRows()` and `rowWithAmount()` read them. | TC-PARA-19-11 to 14 |
| P6 | `findTransactionsByUsername()` and `findAccountBalancesByUsername()` read transfer rows as they read opening rows (verified 2026-12-20 for PARA-6). | TC-PARA-19-17 to 20 |
| P7 | What the amount field is (text or number input), and whether it holds non-numeric text, "-" and empty input. **Confirmed by the PARA-20 tests (2026-12-20):** the amount field holds "abc" and sends it. The app refuses it, so TC-PARA-20-06 passes. | TC-PARA-20-04 to 06 |
| P8 | The account lists are filled after the page loads, so the test waits for them (`TransferPage.waitForAccounts()`). | every page transfer |

### New helpers named by the cases (plan section 4)

- Page object: locators inside `#showResult` for the "Transfer Complete!" text, the amount and the two account numbers (P1).
- Fixture: `transferPage` in `fixtures/test.js`.
- Setup builder: DS-T3 (above).
- API helper: `transferViaApi(request, fromAccountId, toAccountId, amount)`. It returns the status and the body and asserts nothing itself.
- Existing and reused: `readTable()`, `ActivityPage.readRows()` and `rowWithAmount()`, `findTransactionsByUsername()`, `findAccountBalancesByUsername()`, `toCents()`.

## 2. Summary

| Criterion | Cases | Level | Depends on |
|---|---|---|---|
| PARA-19 AC1 | TC-PARA-19-01 to 05 (5) | UI | D1, D2, D3, D17, N1, P1, P3, P8 |
| PARA-19 AC2 | TC-PARA-19-06 to 10 (5) | UI | D1, D3, D16, P8 |
| PARA-19 AC3 | TC-PARA-19-11 to 14 (4) | UI | D9, D10, P5 |
| PARA-19 AC4 | TC-PARA-19-15 to 17 (3) | API, checked on the page and in the DB | D3, D11, D12, D16, P4, P6 |
| PARA-19 AC5 | TC-PARA-19-18 to 20 (3) | DB, transfer through the page | D12, D16, P6 |
| PARA-20 AC1 | TC-PARA-20-01 to 06 (6) | UI | D4, D5, D16, N2, N3, P2, P7 |
| PARA-20 AC2 | TC-PARA-20-07, 08 (2) | UI | D4, D5, D6, D8, D16, N7 |
| PARA-20 AC3 | TC-PARA-20-09, 10 (2) | UI | D4, D5, D7, D8, D16, N2, N8, P2, P3 |
| PARA-20 AC4 | TC-PARA-20-11 to 18 (8) | API, checked on the page | D13, D16, N4, N5, P4 |
| Total | 38 | 24 UI, 11 API, 3 DB | |

Levels: UI = PARA-19 01 to 14 (14) + PARA-20 01 to 10 (10) = 24; API = PARA-19 15 to 17 (3) + PARA-20 11 to 18 (8) = 11; DB = PARA-19 18 to 20 (3). Total 24 + 11 + 3 = 38.

Planned test files (naming as `tests/para-18-*.spec.js`):

| File | Cases |
|---|---|
| `tests/para-19-transfer.spec.js` | TC-PARA-19-01 to 14 (UI) |
| `tests/para-19-transfer-api.spec.js` | TC-PARA-19-15 to 17 (API) |
| `tests/para-19-transfer-db.spec.js` | TC-PARA-19-18 to 20 (DB) |
| `tests/para-20-reject-transfer.spec.js` | TC-PARA-20-01 to 10 (UI) |
| `tests/para-20-reject-transfer-api.spec.js` | TC-PARA-20-11 to 18 (API) |

Cases that rest on the user decisions N1 to N8 (2026-12-20): TC-PARA-19-02 (N1, named check 3), TC-PARA-20-01 to 10 (N2, check b), TC-PARA-20-09, 10 (N8, same account not selectable), TC-PARA-20-06 (N3), TC-PARA-20-07, 08, 17 (N7), TC-PARA-20-11 to 18 (N4, check 1), TC-PARA-20-11 (N5).

---

# PARA-19: Transfer money between my accounts

## PARA-19 AC1
Criterion: "Given a valid amount and two different accounts, when I click Transfer, then I see "Transfer Complete!" with the amount and both account numbers."
Decisions: D1 (valid amount), D2 (text word for word; amount in cents; both numbers shown), D3 (a source that is not the first account), D15 (transfer made by the test), D17 (UI login), N1 (roles, where the page labels them). Facts: P1, P3, P8.
Common steps for TC-PARA-19-01 to 10: register a DS-T3 customer (setup), log in with `logInToOverview()`, read **before**, open the transfer page (`transferPage.open()`), choose the source, the destination and type the amount (`transfer(amount, fromNumber, toNumber)`), click Transfer (done inside `transfer`), wait for the result section to be visible, then read the outcome. Cases that check balances then open Accounts Overview anew and read **after**.

### TC-PARA-19-01 A transfer of an amount with two decimals from the first account shows "Transfer Complete!"
- Story, criterion: PARA-19 AC1
- Level: UI. Type: positive. Priority: High (R5).
- Preconditions: app running; DS-T3; fresh browser session; **before** holds A, B and C; A's balance is at least the amount.
- Data: source A, destination B, amount 25.50.
- Steps:
  1. Log in as the customer through the UI and read **before**.
  2. Open the transfer page.
  3. Choose A as source and B as destination, type 25.50, click Transfer.
  4. Wait until the result section is visible, then read its text.
- Expected result, two checks reported separately: (1) the text `Transfer Complete!` is visible and exact in the result section (AC1, D2); (2) the error section `#showError` is not visible (R5). (Source: AC1, D1, D2.)

### TC-PARA-19-02 The confirmation shows the amount and both account numbers
- Story, criterion: PARA-19 AC1 ("with the amount and both account numbers")
- Level: UI. Type: positive. Priority: High (R5).
- Decisions: N1 (user decision 2026-12-20) for check 3: the roles are checked only where the page labels them (P1); otherwise only "both shown". Checks 1 and 2 do not rest on N1.
- Preconditions: as TC-PARA-19-01; P1 verified.
- Data: source A, destination B, amount 25.50 (a different customer from TC-PARA-19-01).
- Steps: as TC-PARA-19-01, then read the amount and the two numbers inside the result section.
- Expected result, three checks reported separately: (1) the amount shown, read in cents, equals 2550 (the amount typed; D2); (2) A and B are both visible inside the result section (D2); (3) **(N1, user decision 2026-12-20)** where the page labels the roles (P1), A is shown as the "from" number and B as the "to" number, so a swapped confirmation fails; if the page does not label them, this check is not asserted and the RTM says so. (Source: AC1, D1, D2, N1.)

### TC-PARA-19-03 A transfer from a source that is not the first account shows "Transfer Complete!" with the amount and both numbers
- Story, criterion: PARA-19 AC1 ("two different accounts", not only the first)
- Level: UI. Type: positive, boundary. Priority: High (R4, R5).
- Preconditions: as TC-PARA-19-01; B's balance in **before** is at least the amount.
- Data: source B, destination C, amount 10.5 (one decimal, D1).
- Steps: as TC-PARA-19-01, choosing B and C in step 3.
- Expected result, four checks reported separately: (1) the text `Transfer Complete!` is visible and exact; (2) the amount shown, in cents, equals 1050; (3) B and C are visible inside the result section; (4) the error section is not visible. (Source: AC1, D1, D2, D3.)

### TC-PARA-19-04 The smallest valid amount, 0.01, shows "Transfer Complete!"
- Story, criterion: PARA-19 AC1 ("a valid amount")
- Level: UI. Type: boundary. Priority: High (R1).
- Preconditions: as TC-PARA-19-01.
- Data: source B, destination A, amount 0.01.
- Steps: as TC-PARA-19-01, choosing B and A and typing 0.01 in step 3.
- Expected result, three checks reported separately: (1) the text `Transfer Complete!` is visible and exact; (2) the amount shown, in cents, equals 1; (3) the error section is not visible. (Source: AC1, D1, D2, D3.)

### TC-PARA-19-05 An amount of one cent below the source balance shows "Transfer Complete!"
- Story, criterion: PARA-19 AC1 ("a valid amount", upper end: no maximum other than the source balance, D1)
- Level: UI. Type: boundary. Priority: High (R1, R2).
- Preconditions: as TC-PARA-19-01; the source balance in **before** is greater than 0.01.
- Data: source A, destination C. Amount = A's balance in **before** minus 0.01 (computed in cents, written with two decimals). Nothing is asserted about an amount equal to the balance (D6).
- Steps: as TC-PARA-19-01, typing the computed amount in step 3.
- Expected result, three checks reported separately: (1) the text `Transfer Complete!` is visible and exact; (2) the amount shown, in cents, equals the computed amount; (3) the error section is not visible. (Source: AC1, D1, D2, D6.)
- Note: the whole-number amount (no decimals) is covered for balances (AC2) in TC-PARA-19-10, not for the confirmation.

## PARA-19 AC2
Criterion: "The source balance decreases and the destination balance increases by the amount."
Decisions: D1, D3 (a source that is not the first account), D16 (other accounts keep their balance), D15. Fact: P8.
Common steps for TC-PARA-19-06 to 10: as the common steps of AC1, then open Accounts Overview anew (`overviewPage.open()`) and read **after**. Compute for S and T the difference between **before** and **after**, in cents.

### TC-PARA-19-06 The source balance decreases by exactly the amount (first account)
- Story, criterion: PARA-19 AC2
- Level: UI. Type: positive. Priority: High (R1).
- Preconditions: as TC-PARA-19-01.
- Data: source A, destination B, amount 25.50.
- Steps: common steps of AC2.
- Expected result: S's balance in **before** minus S's balance in **after** equals 2550, to the cent. (Source: AC2, D1.)

### TC-PARA-19-07 The destination balance increases by exactly the amount (first account as source)
- Story, criterion: PARA-19 AC2
- Level: UI. Type: positive. Priority: High (R1).
- Preconditions: as TC-PARA-19-01.
- Data: source A, destination B, amount 12.34 (a different amount from TC-PARA-19-06).
- Steps: common steps of AC2.
- Expected result: T's balance in **after** minus T's balance in **before** equals 1234, to the cent. (Source: AC2, D1. A transfer that credits a different amount from the one debited fails here or in TC-PARA-19-06.)

### TC-PARA-19-08 Source and destination both change by the amount when the source is not the first account
- Story, criterion: PARA-19 AC2
- Level: UI. Type: positive, boundary. Priority: High (R1, R4).
- Preconditions: as TC-PARA-19-03.
- Data: source B, destination C, amount 20.75.
- Steps: common steps of AC2.
- Expected result, three checks reported separately: (1) B's balance dropped by exactly 2075, to the cent; (2) C's balance rose by exactly 2075, to the cent; (3) the two changes are equal (D1, D3: an app that moves the money out of A, or into A, fails 1 or 2, and the failure names A, B and C). (Source: AC2, D1, D3.)

### TC-PARA-19-09 A transfer of one cent changes both balances by exactly one cent
- Story, criterion: PARA-19 AC2
- Level: UI. Type: boundary. Priority: High (R1).
- Preconditions: as TC-PARA-19-01.
- Data: source C, destination A, amount 0.01.
- Steps: common steps of AC2.
- Expected result, two checks reported separately: (1) C's balance dropped by exactly 1 cent; (2) A's balance rose by exactly 1 cent. (Source: AC2, D1, D3. A rounding error on cents fails here.)

### TC-PARA-19-10 The third account keeps its balance after a transfer (user decision D16)
- Story, criterion: PARA-19 AC2 (source and destination change; no other account does)
- Level: UI. Type: negative. Priority: Medium (R2, R4).
- Decision: D16, user decision 2026-12-20 (accounts that are neither source nor destination keep their balance after a transfer).
- Preconditions: as TC-PARA-19-01.
- Data: source A, destination B, amount 7 (a whole number, no decimals, D1); O = C.
- Steps: common steps of AC2.
- Expected result, three checks reported separately: (1) C's balance in **after** equals its balance in **before**, to the cent (D16); (2) B's balance rose by exactly 700 (the whole-number input is accepted as a valid amount, D1); (3) A's balance in **after** is lower than in **before** by exactly 700 (AC2, D1). (Source: AC2, D1, D16.)

## PARA-19 AC3
Criterion: "Each account shows a new transaction ("Funds Transfer Sent" / "Funds Transfer Received")."
Decisions: D9 (Sent on the source and Received on the destination, word for word, with the amount; Debit on the source and Credit on the destination), D10 (no date asserted), D15. Fact: P5.
Common steps for TC-PARA-19-11 to 14: register DS-T3, log in, open the activity page of S (`openActivity()`), set month and type "All" and read the rows (**S-before**). Do the same for T (**T-before**). Open the transfer page and transfer. Open the activity page of S and of T anew, with month and type "All", and read the rows (**S-after**, **T-after**). A row is identified by its description, its amount and its column (never by its date, D10). "New" means that the number of rows with that description and amount is one more in **after** than in **before**.

### TC-PARA-19-11 The source shows a new "Funds Transfer Sent" row with the amount under Debit
- Story, criterion: PARA-19 AC3 (the source account)
- Level: UI. Type: positive. Priority: High (R6).
- Preconditions: DS-T3; P5 verified.
- Data: source A, destination B, amount 31.25.
- Steps: common steps of AC3.
- Expected result, three checks reported separately: (1) **S-after** holds one more row than **S-before** whose description is exactly `Funds Transfer Sent` (D9); (2) that row shows 3125 in the Debit column, in cents (D9); (3) that row has no amount in the Credit column (D9). (Source: AC3, D1, D9, D10.)

### TC-PARA-19-12 The destination shows a new "Funds Transfer Received" row with the amount under Credit
- Story, criterion: PARA-19 AC3 (the destination account)
- Level: UI. Type: positive. Priority: High (R6).
- Preconditions: DS-T3; P5 verified.
- Data: source A, destination B, amount 31.25 (own customer).
- Steps: common steps of AC3.
- Expected result, three checks reported separately: (1) **T-after** holds one more row than **T-before** whose description is exactly `Funds Transfer Received` (D9); (2) that row shows 3125 in the Credit column, in cents (D9); (3) that row has no amount in the Debit column (D9). (Source: AC3, D1, D9, D10.)

### TC-PARA-19-13 Both rows appear when the source is not the first account
- Story, criterion: PARA-19 AC3 ("each account", D3)
- Level: UI. Type: positive, boundary. Priority: High (R4, R6).
- Preconditions: DS-T3; P5 verified.
- Data: source B, destination C, amount 14.40.
- Steps: common steps of AC3.
- Expected result, two checks reported separately: (1) B shows one new row `Funds Transfer Sent` with 1440 under Debit; (2) C shows one new row `Funds Transfer Received` with 1440 under Credit. (Source: AC3, D1, D3, D9, D10.)

### TC-PARA-19-14 The descriptions are not swapped
- Story, criterion: PARA-19 AC3 (which description goes to which account, D9)
- Level: UI. Type: negative. Priority: Medium (R6).
- Preconditions: DS-T3; P5 verified.
- Data: source B, destination A, amount 9.99.
- Steps: common steps of AC3.
- Expected result, three checks reported separately: (1) the transfer was confirmed: "Transfer Complete!" is visible in the result section (AC1, D2); (2) **S-after** holds no new row with the description `Funds Transfer Received` and no new amount of 999 under Credit; (3) **T-after** holds no new row with the description `Funds Transfer Sent` and no new amount of 999 under Debit. (Source: AC3, AC1, D1, D2, D3, D9, D10.)

## PARA-19 AC4
Criterion: "API: POST /transfer?fromAccountId&toAccountId&amount moves the money."
Decisions: D3 (a source that is not the first account), D11 (no success status asserted; success = the balances change by the amount and the two rows of D12 exist), D12, D15, D16, D17. Facts: P4, P6.
Common steps for TC-PARA-19-15 to 17: register DS-T3 (setup), log in through the UI (the account numbers in **before** are the values for `fromAccountId` and `toAccountId`, P4) and read **before**. The test calls `transferViaApi(request, fromAccountId, toAccountId, amount)` with the amount as text with a point. It asserts no status code (D11). It then opens Accounts Overview anew and reads **after**. The transfer under test is the API call itself, never made in setup.

### TC-PARA-19-15 POST transfer from the first account moves the amount
- Story, criterion: PARA-19 AC4
- Level: API, checked on Accounts Overview. Type: positive. Priority: High (R1, R7).
- Preconditions: DS-T3; P4 verified; A's balance is at least the amount.
- Data: source A, destination B, amount 17.25.
- Steps: common steps of AC4.
- Expected result, two checks reported separately: (1) A's balance dropped by exactly 1725, to the cent; (2) B's balance rose by exactly 1725, to the cent. (Source: AC4, D1, D11. No status code is asserted. A call that returns without moving the money fails.)

### TC-PARA-19-16 POST transfer from an account that is not the first moves the amount, and the other account is unchanged
- Story, criterion: PARA-19 AC4 ("moves the money", D3)
- Level: API, checked on Accounts Overview. Type: positive, boundary. Priority: High (R2, R4, R7).
- Preconditions: DS-T3; P4 verified; B's balance is at least the amount.
- Data: source B, destination C, amount 5.05.
- Steps: common steps of AC4.
- Expected result, three checks reported separately: (1) B's balance dropped by exactly 505; (2) C's balance rose by exactly 505; (3) A's balance in **after** equals its balance in **before** (D16). (Source: AC4, D1, D3, D11, D16. An API that ignores `fromAccountId` and takes the money from A fails 1 and 3.)

### TC-PARA-19-17 POST transfer creates exactly one Debit in the source and one Credit in the destination
- Story, criterion: PARA-19 AC4 ("moves the money": the two rows of D12)
- Level: API, checked in the database. Type: positive. Priority: High (R1, R6, R7).
- Preconditions: DS-T3; P4 and P6 verified; SqlTool in the container. This case goes in its own `describe` block with the longer limit of section 1 (it reads the DB twice).
- Data: source C, destination A, amount 8.60. The customer's username.
- Steps:
  1. Log in, read **before**, and read the customer's TRANSACTION rows (**T-before**, with row ID, account, kind and amount).
  2. Call `transferViaApi` with C, A and 8.60.
  3. Read the TRANSACTION rows again (**T-after**) and compute the new rows (row ID not in **T-before**).
- Expected result, three checks reported separately (D12): (1) exactly one new row is in C, and it is a Debit; (2) exactly one new row is in A, and it is a Credit; (3) those two rows are all the new rows, and each has the amount 860 in cents. (Source: AC4, D1, D3, D11, D12. No status code is asserted.)

## PARA-19 AC5
Criterion: "DB: both ACCOUNT balances and two new TRANSACTION rows match."
Decisions: D12 ("match": exactly two new TRANSACTION rows, one Debit in the source and one Credit in the destination, each for the transferred amount; both ACCOUNT balances match Accounts Overview to the cent), D16, D3, D14. The database is read-only: SELECT only through `utils/db.js` (PARA-4 D5, PARA-5 D9). Fact: P6. SqlTool must be in the running container (plan section 7).
The transfer is made through the page, in the test, never in setup (D14, D15). All three cases go in their own `describe` block with the longer limit of section 1.
Common steps for TC-PARA-19-18 to 20: register DS-T3, log in, read **before** (page), read **T-before** (TRANSACTION rows of the customer). Transfer through the page. Open Accounts Overview anew and read **after**. Read the SELECTs named in the case.

### TC-PARA-19-18 The transfer adds one Debit in the source and one Credit in the destination, each for the amount
- Story, criterion: PARA-19 AC5 ("two new TRANSACTION rows")
- Level: DB (transfer through the page). Type: positive, negative. Priority: High (R1, R6).
- Preconditions: DS-T3; P6 verified; SqlTool in the container.
- Data: source A, destination B, amount 26.40. The customer's username.
- Steps: common steps of AC5, then read **T-after** and compute the new rows.
- Expected result, four checks reported separately (D12): (1) exactly one new row is in A, and it is a Debit; (2) exactly one new row is in B, and it is a Credit; (3) the two new rows are all the new rows (nothing in C, nothing else; exactly two); (4) each of the two rows has the amount 2640 in cents. (Source: AC5, D1, D12, D14. A missing row, two credits, or a debit in the wrong account fails the check named.)

### TC-PARA-19-19 Both ACCOUNT balances equal Accounts Overview after a transfer from an account that is not the first
- Story, criterion: PARA-19 AC5 ("both ACCOUNT balances")
- Level: DB (transfer through the page). Type: positive, boundary. Priority: High (R1, R3).
- Preconditions: DS-T3; P6 verified; SqlTool in the container.
- Data: source B, destination C, amount 13.15. The customer's username.
- Steps: common steps of AC5 (the TRANSACTION read is not needed), then read the ACCOUNT rows (`findAccountBalancesByUsername()`).
- Expected result, three checks reported separately: (1) the ACCOUNT balance of B equals B's balance in **after**, in cents (D12); (2) the ACCOUNT balance of C equals C's balance in **after**, in cents (D12); (3) B's ACCOUNT balance is lower than its balance in **before** by exactly 1315, and C's is higher than in **before** by exactly 1315 (the DB reflects the amount, D1, D12). (Source: AC5, D1, D3, D12, D14.)

### TC-PARA-19-20 The ACCOUNT balance of the third account is unchanged after a transfer (user decision D16)
- Story, criterion: PARA-19 AC5 (both ACCOUNT balances; nothing more)
- Level: DB (transfer through the page). Type: negative. Priority: Medium (R2, R4).
- Decision: D16, user decision 2026-12-20.
- Preconditions: DS-T3; P6 verified; SqlTool in the container.
- Data: source A, destination B, amount 6.30; O = C. The customer's username.
- Steps: common steps of AC5, then read the ACCOUNT rows (the TRANSACTION read is not needed).
- Expected result, one check: the ACCOUNT balance of C equals its balance in **before** (from the page), and equals its balance in **after**, to the cent (D12, D16). The absence of a new TRANSACTION row for C is checked in TC-PARA-19-18 check (3), not here. (Source: D1, D12, D14, D16.)

---

# PARA-20: Reject invalid transfers

Common rules for every PARA-20 case: DS-T3 (the source has a known positive balance, read in **before**; the destination is different from the source except in AC3). The transfer page is the only place an attempt is made (UI cases), or the API helper (API cases). **One invalid attempt per test** (plan section 5). Inputs are: the amount as typed text, source, destination.

## PARA-20 AC1
Criterion: "Given an empty, zero, negative or non-numeric amount, then the transfer is refused with an error and no balance changes."
Decisions: D4 (what "refused" means), D5 (balances of S and T checked, transaction rows not), D16 (other accounts), N2 (a blocked submit counts as refused only if some error is visible, wording not asserted), N3 (the non-numeric text is typed and submitted as a customer would, and the refusal rule applies), D15, D17. Facts: P2, P7, P8.
Common steps for TC-PARA-20-01 to 06: register DS-T3 (setup), log in, read **before**. Open the transfer page. Choose S as source and T as destination. Type the amount (or leave it empty). Click Transfer. Wait for the outcome: the result section visible, the error section visible, or (if the page blocks the submit, P2) a visible message at the field. Then open Accounts Overview anew and read **after**. The outcome is judged by the **Refused** rule of section 1.
If the field cannot hold the typed text at all (P7), the case still types and submits as a customer would (N3); the RTM notes that the field refused the text.

### TC-PARA-20-01 An empty amount is refused
- Story, criterion: PARA-20 AC1 ("empty")
- Level: UI. Type: negative, boundary. Priority: High (R2, R3).
- Preconditions: DS-T3; P2 verified.
- Data: source A, destination B, amount empty.
- Steps: common steps of AC1, leaving the amount empty.
- Expected result, three checks reported separately, the **Refused** rule of section 1: (a) `Transfer Complete!` is not visible; (b) some error is visible, in the error section or next to the field, and its wording is not asserted (N2); (c) A, B and C have the same balances in **after** as in **before**, to the cent (D5, D16). (Source: AC1, D4, D5, D16, N2.)

### TC-PARA-20-02 The amount "0" is refused
- Story, criterion: PARA-20 AC1 ("zero")
- Level: UI. Type: negative, boundary. Priority: High (R2, R3).
- Preconditions: DS-T3; P2 verified.
- Data: source A, destination B, amount `0`.
- Steps: common steps of AC1, typing 0.
- Expected result, three checks reported separately, as TC-PARA-20-01: (a) `Transfer Complete!` not visible; (b) some error visible (N2); (c) A, B and C unchanged. (Source: AC1, D4, D5, D16, N2.)

### TC-PARA-20-03 The amount "0.00" is refused
- Story, criterion: PARA-20 AC1 ("zero", with decimals)
- Level: UI. Type: negative, boundary. Priority: High (R2, R3).
- Preconditions: DS-T3; P2 verified.
- Data: source B, destination C, amount `0.00` (a source that is not the first account, D3).
- Steps: common steps of AC1, typing 0.00.
- Expected result: the three checks (a), (b), (c) of TC-PARA-20-01, with A, B and C unchanged. (Source: AC1, D3, D4, D5, D16, N2.)

### TC-PARA-20-04 The amount "-0.01" is refused
- Story, criterion: PARA-20 AC1 ("negative", the smallest)
- Level: UI. Type: negative, boundary. Priority: High (R2, R3).
- Preconditions: DS-T3; P2 and P7 verified.
- Data: source A, destination B, amount `-0.01`.
- Steps: common steps of AC1, typing -0.01.
- Expected result: the three checks (a), (b), (c) of TC-PARA-20-01. In (c), A and B in particular have not changed in either direction (a negative transfer must not move money the other way, R2). (Source: AC1, D4, D5, D16, N2.)

### TC-PARA-20-05 The amount "-25.50" is refused
- Story, criterion: PARA-20 AC1 ("negative", a larger one)
- Level: UI. Type: negative. Priority: High (R2, R3).
- Preconditions: DS-T3; P2 and P7 verified.
- Data: source B, destination C, amount `-25.50`.
- Steps: common steps of AC1, typing -25.50.
- Expected result: the three checks (a), (b), (c) of TC-PARA-20-01, with A, B and C unchanged. (Source: AC1, D3, D4, D5, D16, N2.)

### TC-PARA-20-06 A non-numeric amount is refused (user decision N3)
- Story, criterion: PARA-20 AC1 ("non-numeric")
- Level: UI. Type: negative. Priority: High (R2, R3).
- Decision: N3, user decision 2026-12-20. The test types the text and submits as a customer would. If the field refuses the text (P7), the RTM notes it and the **Refused** rule still applies to what the customer then sees.
- Preconditions: DS-T3; P2 and P7 verified.
- Data: source A, destination C, amount `abc`.
- Steps: common steps of AC1, typing abc.
- Expected result: the three checks (a), (b), (c) of TC-PARA-20-01. (Source: AC1, D4, D5, D16, N2, N3.)

## PARA-20 AC2
Criterion: "Given an amount larger than the source balance, then the transfer is refused (verify actual behavior; log a bug if it's allowed)."
Decisions: D4, D5, D6 (one cent over the source balance is refused; equal to the balance is not asserted), D8 (the expected result is refusal; if the app allows it, the assertion stays and a defect is raised), D16, N7 (the balance is the one on Accounts Overview read just before the attempt). Fact: P8.
Common steps for TC-PARA-20-07 and 08: register DS-T3, log in, read **before**, compute the amount = the source balance in **before** plus 0.01 (in cents, written with two decimals), open the transfer page, choose S and T, type the amount, click Transfer, wait for the outcome, open Accounts Overview anew and read **after**.

### TC-PARA-20-07 An amount one cent over the first account's balance is refused
- Story, criterion: PARA-20 AC2
- Level: UI. Type: negative, boundary. Priority: High (R2, R3).
- Preconditions: DS-T3; A's balance in **before** is greater than zero.
- Data: source A, destination B, amount = A's balance in **before** plus 0.01.
- Steps: common steps of AC2.
- Expected result, three checks reported separately, the **Refused** rule: (a) `Transfer Complete!` is not visible; (b) some error is visible (wording not asserted); (c) A, B and C have the same balances in **after** as in **before**. (Source: AC2, D4, D5, D6, D8, D16, N7. If the transfer is made, the case fails, the assertion is not changed, and a defect is raised.)

### TC-PARA-20-08 An amount one cent over the balance of an account that is not the first is refused
- Story, criterion: PARA-20 AC2 (the source balance of the chosen account, D3)
- Level: UI. Type: negative, boundary. Priority: High (R2, R4).
- Preconditions: DS-T3; B's balance in **before** is greater than zero.
- Data: source B, destination C, amount = B's balance in **before** plus 0.01. A's balance is higher than B's, so an app that checks the wrong account's balance, or the total, would allow it.
- Steps: common steps of AC2.
- Expected result: the three checks (a), (b), (c) of TC-PARA-20-07, with A, B and C unchanged. (Source: AC2, D3, D4, D5, D6, D8, D16, N7.)
- Note: this case assumes that A's balance in **before** is higher than B's. If it is not, the case stops as SETUP ERROR (the data does not discriminate), it is not an app failure.

## PARA-20 AC3
Criterion: "Given the same account as source and destination, then the transfer is refused (verify; log a bug if allowed)."
Decisions: D4, D5, D7 (if the page lets the same account be chosen and submitted, a refusal as in D4 is expected; if the page blocks the submit, that counts as refused), D8, D16, N2 (a visible error when a submit is possible and blocked), N8 (user decision 2026-12-20: if the same account cannot be picked in both lists at all, that counts as refused; no error is required in that branch). Facts: P2, P3.
Common steps for TC-PARA-20-09 and 10: register DS-T3, log in, read **before**, open the transfer page, try to choose the same account in both lists (P3), type a valid amount, click Transfer. If the same account can be picked in both lists, wait for the outcome (result section, error section, or a visible message if the page blocks the submit). If it cannot be picked in both lists (N8), there is nothing to submit: record that, and do not wait for an outcome. Then open Accounts Overview anew and read **after**.

### TC-PARA-20-09 A transfer from the first account to itself is refused
- Story, criterion: PARA-20 AC3
- Level: UI. Type: negative. Priority: High (R2, R3).
- Preconditions: DS-T3; P2 and P3 verified; A's balance is at least the amount.
- Data: source A, destination A, amount 15.20 (a valid amount, D1).
- Steps: common steps of AC3.
- Expected result, two branches, decided by what the page offers (P3):
  - If the same account can be picked in both lists: three checks reported separately, the **Refused** rule, after submitting: (a) `Transfer Complete!` is not visible; (b) some error is visible (N2); (c) A, B and C have the same balances in **after** as in **before**, to the cent.
  - If the same account cannot be picked in both lists (N8, user decision 2026-12-20): the same account cannot be selected in both lists, and no balance changes (A, B and C unchanged on Accounts Overview). No error is required in this branch.
  (Source: AC3, D1, D4, D5, D7, D8, D16, N2, N8.)

### TC-PARA-20-10 A transfer from an account that is not the first to itself is refused
- Story, criterion: PARA-20 AC3 (D3)
- Level: UI. Type: negative. Priority: High (R2, R4).
- Preconditions: DS-T3; P2 and P3 verified; B's balance is at least the amount.
- Data: source B, destination B, amount 4.75.
- Steps: common steps of AC3.
- Expected result, two branches as in TC-PARA-20-09, with B as the account: if B can be picked in both lists, the three checks (a), (b), (c) after submitting, with A, B and C unchanged; if B cannot be picked in both lists (N8, user decision 2026-12-20), B cannot be selected in both lists, and no balance changes (A, B and C unchanged on Accounts Overview), with no error required. (Source: AC3, D1, D3, D4, D5, D7, D8, D16, N2, N8.)

## PARA-20 AC4
Criterion: "API: the same invalid inputs return an error status, not 200."
Decisions: D13 (all invalid cases of AC1 to AC3; any 4xx or 5xx passes; 200 fails; balances must also be unchanged), D16, N4 (other statuses, such as 201, 204 or 3xx, fail), N5 ("empty" is `amount=` with an empty value; a missing parameter is out of scope), N7 (the over-balance amount uses the balance from the overview), D15, D17. Fact: P4.
Common steps for TC-PARA-20-11 to 18: register DS-T3 (setup), log in through the UI and read **before** (the account numbers are the values for `fromAccountId` and `toAccountId`, P4). Call `transferViaApi(request, fromAccountId, toAccountId, amount)` once with the invalid input. Record the status. Open Accounts Overview anew and read **after**. The attempt is the API call itself, never made in setup.
Every case has two checks, reported separately: (1) **Error status**: the status is 400 to 499 or 500 to 599. 200 fails, and any other status fails (N4). (2) **Balances**: A, B and C have the same balances in **after** as in **before**, to the cent (D13, D16). No response body is asserted.

### TC-PARA-20-11 POST transfer with an empty amount returns an error status
- Story, criterion: PARA-20 AC4 (AC1 "empty")
- Level: API, checked on Accounts Overview. Type: negative, boundary. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified.
- Data: source A, destination B, `amount=` with an empty value (N5). A missing `amount` parameter is out of scope.
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2) above. (Source: AC4, D13, D16, N4, N5.)

### TC-PARA-20-12 POST transfer with the amount 0 returns an error status
- Story, criterion: PARA-20 AC4 (AC1 "zero")
- Level: API, checked on Accounts Overview. Type: negative, boundary. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified.
- Data: source A, destination B, amount `0`.
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2). (Source: AC4, D13, D16, N4.)

### TC-PARA-20-13 POST transfer with the amount 0.00 returns an error status
- Story, criterion: PARA-20 AC4 (AC1 "zero", with decimals)
- Level: API, checked on Accounts Overview. Type: negative, boundary. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified.
- Data: source B, destination C, amount `0.00` (D3).
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2). (Source: AC4, D3, D13, D16, N4.)

### TC-PARA-20-14 POST transfer with the amount -0.01 returns an error status
- Story, criterion: PARA-20 AC4 (AC1 "negative", the smallest)
- Level: API, checked on Accounts Overview. Type: negative, boundary. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified.
- Data: source A, destination B, amount `-0.01`.
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2). In (2), money must not have moved in the other direction. (Source: AC4, D13, D16, N4.)

### TC-PARA-20-15 POST transfer with the amount -25.50 returns an error status
- Story, criterion: PARA-20 AC4 (AC1 "negative", a larger one)
- Level: API, checked on Accounts Overview. Type: negative. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified.
- Data: source B, destination C, amount `-25.50`.
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2). (Source: AC4, D3, D13, D16, N4.)

### TC-PARA-20-16 POST transfer with a non-numeric amount returns an error status
- Story, criterion: PARA-20 AC4 (AC1 "non-numeric")
- Level: API, checked on Accounts Overview. Type: negative. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified.
- Data: source A, destination C, amount `abc`.
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2). (Source: AC4, D13, D16, N4.)

### TC-PARA-20-17 POST transfer with an amount one cent over the source balance returns an error status
- Story, criterion: PARA-20 AC4 (AC2)
- Level: API, checked on Accounts Overview. Type: negative, boundary. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified; the source balance in **before** is greater than zero.
- Data: source B, destination C, amount = B's balance in **before** plus 0.01 (N7), written with two decimals.
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2). (Source: AC4, D3, D6, D13, D16, N4, N7.)

### TC-PARA-20-18 POST transfer with the same account as source and destination returns an error status
- Story, criterion: PARA-20 AC4 (AC3)
- Level: API, checked on Accounts Overview. Type: negative. Priority: High (R2, R7).
- Preconditions: DS-T3; P4 verified; A's balance is at least the amount.
- Data: source A, destination A, amount 15.20 (a valid amount, D1).
- Steps: common steps of AC4.
- Expected result: the two checks (1) and (2). (Source: AC4, D1, D13, D16, N4.)

---

# 3. Coverage of the criteria

| Criterion | Cases | Risks covered |
|---|---|---|
| PARA-19 AC1 | TC-PARA-19-01, 02 (N1), 03, 04, 05 | R1, R2, R4, R5 |
| PARA-19 AC2 | TC-PARA-19-06, 07, 08, 09, 10 (D16) | R1, R2, R4 |
| PARA-19 AC3 | TC-PARA-19-11, 12, 13, 14 | R4, R6 |
| PARA-19 AC4 | TC-PARA-19-15, 16, 17 | R1, R2, R4, R6, R7 |
| PARA-19 AC5 | TC-PARA-19-18, 19, 20 (D16) | R1, R2, R3, R4, R6 |
| PARA-20 AC1 | TC-PARA-20-01, 02, 03, 04, 05, 06 | R2, R3 |
| PARA-20 AC2 | TC-PARA-20-07, 08 | R2, R3, R4 |
| PARA-20 AC3 | TC-PARA-20-09, 10 | R2, R3, R4 |
| PARA-20 AC4 | TC-PARA-20-11 to 18 | R2, R7 |

Combinations (D3), source and destination of every case that transfers or attempts:
- Source A (the first account): 01, 02, 05, 06, 07, 10, 11, 12, 15, 18, 20 (PARA-19); 01, 02, 04, 06, 07, 09, 11, 12, 14, 16, 18 (PARA-20).
- Source not the first account (B or C): 03, 04, 08, 09, 13, 14, 16, 17, 19 (PARA-19); 03, 05, 08, 10, 13, 15, 17 (PARA-20).
- Through the page: PARA-19 01 to 14, 18 to 20; PARA-20 01 to 10. Through the API: PARA-19 15 to 17; PARA-20 11 to 18.
- Amount shapes (D1): two decimals (01, 02, 06), one decimal (03), whole number (10), one cent (04, 09), one cent below the balance (05).
- Invalid inputs (PARA-20): empty (01, 11), zero "0" (02, 12), zero "0.00" (03, 13), "-0.01" (04, 14), "-25.50" (05, 15), "abc" (06, 16), one cent over the balance (07, 08, 17), same account (09, 10, 18). Each is covered through the page and through the API (D13).

## 4. User decisions N1 to N8 (2026-12-20) and where they are used

The user accepted the recommended answer to N1 to N7 on 2026-12-20 and decided N8 the same day. They are user decisions, not Jira requirements. A failure on one of these checks is a possible defect, like any other.

| Item | What it asserts | Where |
|---|---|---|
| N1 | Each account number is checked in its role (source as "from", destination as "to") where the page labels them (P1); otherwise only "both shown". | check 3 of TC-PARA-19-02 |
| N2 | A blocked submit counts as refused only if some error is visible (the error section, or a message at the field). The wording is not asserted. | check (b) of TC-PARA-20-01 to 10 |
| N3 | The non-numeric text is typed and submitted as a customer would. The refusal rule applies. The RTM notes if the field refused the text. | TC-PARA-20-06 |
| N4 | Any API status other than 4xx or 5xx fails (200, 201, 204, 3xx). | check (1) of TC-PARA-20-11 to 18 |
| N5 | "Empty amount" through the API is `amount=` with an empty value. A missing parameter is out of scope. | TC-PARA-20-11 |
| N6 | Amounts with more than two decimals are out of scope. Nothing is asserted. | no case |
| N7 | "Larger than the balance" uses the balance on Accounts Overview read just before the attempt. | TC-PARA-20-07, 08, 17 |
| N8 | If the page does not let the same account be picked in both lists, that counts as refused: the case passes if the same account cannot be picked in both lists and no balance changes. No error is required in that branch. | TC-PARA-20-09, 10 |

Every criterion also has checks that do not rest on an N item: PARA-19 AC1 (01, 03, 04, 05, and checks 1 and 2 of 02) and PARA-19 AC2 to AC5 (all cases). In PARA-20, N2 only adds the "error visible" check (b) (and N8 removes it only for a same account that cannot be picked), N4 only makes statuses other than 4xx and 5xx fail, and N7 only says which balance is read. The checks (a) and (c) of AC1 to AC3, the balance check (2) of AC4 and the rule that 200 fails do not rest on an N item.

## 5. Decisions and facts named by the cases

| Item | Cases |
|---|---|
| D1 | PARA-19: 01 to 20; PARA-20: 09, 10, 18 (valid amount) |
| D2 | PARA-19: 01 to 05 |
| D3 | PARA-19: 03, 04, 08, 09, 13, 14, 16, 17, 19; PARA-20: 03, 05, 08, 10, 13, 15, 17 |
| D4 | PARA-20: 01 to 10 |
| D5 | PARA-20: 01 to 10 |
| D6 | PARA-19: 05; PARA-20: 07, 08, 17 |
| D7 | PARA-20: 09, 10 |
| D8 | PARA-20: 07 to 10 |
| N8 | PARA-20: 09, 10 |
| D9 | PARA-19: 11 to 14 |
| D10 | PARA-19: 11 to 14 (no date asserted) |
| D11 | PARA-19: 15 to 17 |
| D12 | PARA-19: 17 to 20 |
| D13 | PARA-20: 11 to 18 |
| D14 | PARA-19: 18 to 20; levels of all cases |
| D15 | all cases (no transfer in setup, `helper.transfer` never used) |
| D16 | PARA-19: 10, 16, 20; PARA-20: 01 to 18 (check c, or check 2) |
| D17 | all cases (UI login; no logged-out case) |
| P1 | PARA-19: 01 to 05 |
| P2 | PARA-20: 01 to 10 |
| P3 | PARA-20: 09, 10, and every page transfer |
| P4 | PARA-19: 15 to 17; PARA-20: 11 to 18 |
| P5 | PARA-19: 11 to 14 |
| P6 | PARA-19: 17 to 20 |
| P7 | PARA-20: 04 to 06 |
| P8 | every page transfer |

## 6. Dependencies and open points

### Verified outcomes of P1 to P8 (2026-12-20)

Recorded from the automation (copied from `docs/rtm/PARA-7.md`). None is an expected result, and none changes a step, data item or expected result of any case. PARA-19 (20 cases) is automated and passed on 2026-12-20. P2 and P7 were confirmed by the PARA-20 tests on 2026-12-20.

| ID | Outcome |
|---|---|
| P1 | Verified. Inside `#showResult`: a heading "Transfer Complete!", then "<amount> has been transferred from account #<from> to account #<to>." with the amount, the source and the destination each in its own element. The roles are labelled, so check 3 of TC-PARA-19-02 (N1) is asserted. |
| P2 | Verified. The page does no check of its own: every submit, even with an empty amount, sends POST `services_proxy/bank/transfer` with `fromAccountId`, `toAccountId` and `amount` in the address. An empty amount got status 400, and the page then showed `#showError` and hid the form (one attempt per page load). Two field messages exist in the page but stayed hidden. Confirmed by the PARA-20 tests: an empty amount and "abc" get an error; zero, negative, over-balance and same-account amounts are accepted and the page shows "Transfer Complete!". |
| P3 | Verified. Both lists offer every account of the customer, with the number as option text, so the same account can be chosen in both. TC-PARA-20-09 and 10 take the branch where it can be picked and submitted (not N8). |
| P4 | Verified. The app's service description (`services/bank?_wadl`) lists POST `services/bank/transfer` with the query parameters `fromAccountId`, `toAccountId` and `amount` (response: a result string). A call without a session moves the money. The amount is sent as text with a point. TC-PARA-19-15 to 17 pass. |
| P5 | Verified. With month and type "All", the description is in the second column and the amount is under Debit (source) or Credit (destination). TC-PARA-19-11 to 14 pass. |
| P6 | Verified. `findTransactionsByUsername()` and `findAccountBalancesByUsername()` read transfer rows correctly. TC-PARA-19-17 to 20 pass. |
| P7 | Verified. The amount field is a plain `type=text` input and its value is sent unchanged. In TC-PARA-20-06 (N3) the field held "abc", the page sent it, the app refused it, and TC-PARA-20-06 passes. |
| P8 | Verified. Both lists are filled by a call after the page has loaded; `TransferPage.waitForAccounts()` waits for the numbers. All page transfers pass. |

### Open points

- **Open questions for the user**: none. No criterion or decision is left unsettled by these cases. Two data notes are not questions: the valid amounts must fit the source balance read in **before** (otherwise SETUP ERROR), and TC-PARA-20-08 needs A's balance to be above B's (otherwise SETUP ERROR).
- **Parallel runs**: PARA-31 and PARA-32 can make a registration in a setup fail at random. A SETUP ERROR that matches one of them is reported as such, not as a PARA-7 failure. No retries. Run one test file at a time and not during the nightly Jenkins build.
- **Open app defects**: PARA-34 (activity dates) does not affect these cases because no date is asserted (D10). PARA-33 (`transfer.htm` after logout) does not apply: logged-out visitors are out of scope (D17).
- **No cleanup**: created customers, accounts and transactions stay in the database. The app's reset and clean services are never called.
- **Database**: SELECT only. SqlTool must be in the running container for TC-PARA-19-17 to 20.
