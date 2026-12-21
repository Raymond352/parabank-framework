# PARA-6 requirements traceability matrix

Test cases are in `docs/test-cases/PARA-6.md`. There are 18 cases, all for PARA-18 (UI 11, API 4, DB 3). All 18 are automated and passed on 2026-12-20, alone and together (18 passed, one worker). P1 to P8 are verified and their outcomes are listed below.
Criteria are quoted word for word from Jira (`docs/context/PARA-6.md`). Expected results rest on the criteria, on the user decisions D1 to D7 of the test plan, and on the user decisions N1, N2 and N3 of 2026-12-20. None of these is a Jira requirement.
All 5 criteria have a row. TC-PARA-18-05 and 06 check that the new balance equals the funding account's loss (D1).

| Story | Acceptance criterion | Test case | Test file | Result | Defect |
|---|---|---|---|---|---|
| PARA-18 | AC1: Given I choose CHECKING or SAVINGS and a funding account, when I click Open New Account, then I see "Account Opened!" with the new account number. | TC-PARA-18-01 (CHECKING from the first account), TC-PARA-18-02 (SAVINGS from the first account), TC-PARA-18-03 (CHECKING from a second account), TC-PARA-18-04 (two openings in a row, each with a new number) | tests/para-18-open-account.spec.js | PASS (4 of 4) | |
| PARA-18 | AC2: The new account appears in Accounts Overview with the minimum deposit as its balance. | TC-PARA-18-05 (CHECKING from the first account, balance equal to the funding account's loss), TC-PARA-18-06 (SAVINGS from a second account, balance equal to the funding account's loss), TC-PARA-18-07 (exactly one account added, user decision N2), TC-PARA-18-08 (chosen types, user decision N3) | tests/para-18-open-account.spec.js | PASS (4 of 4) | |
| PARA-18 | AC3: The funding account's balance drops by the same amount. | TC-PARA-18-09 (first account drops by the new balance), TC-PARA-18-10 (second account drops by the new balance; first account unchanged, check 3, user decision N1), TC-PARA-18-11 (other accounts unchanged, user decision N1) | tests/para-18-open-account.spec.js | PASS (3 of 3) | |
| PARA-18 | AC4: API: POST /createAccount?customerId&newAccountType&fromAccountId creates the account. | TC-PARA-18-12 (CHECKING from the first account), TC-PARA-18-13 (SAVINGS from a second account; first account unchanged, check 4b, user decision N1), TC-PARA-18-14 (type value respected, user decision N3), TC-PARA-18-15 (one account added and nothing else changed, named checks N2 and N1) | tests/para-18-create-account-api.spec.js | PASS (4 of 4) | |
| PARA-18 | AC5: DB: a new ACCOUNT row and matching TRANSACTION rows exist. | TC-PARA-18-16 (new ACCOUNT row for the shown number), TC-PARA-18-17 (one credit in the new account and one debit in the funding account, same amount, D2), TC-PARA-18-18 (no other ACCOUNT or TRANSACTION row, named checks N2 and N1) | tests/para-18-open-account-db.spec.js | PASS (3 of 3) | |

## Totals

| Story | Cases | Criteria with a row |
|---|---|---|
| PARA-18 | 18 (AC1: 4, AC2: 4, AC3: 3, AC4: 4, AC5: 3) | 5 |
| Total | 18 | 5 |

Levels: 11 UI, 4 API, 3 DB. Results: 18 pass, 0 fail, 0 not covered.

## Outcomes of P1 to P8 (verified 2026-12-20, read-only)

None is an expected result. No assumption changed in a way that leaves an expected result unsettled.

| ID | Outcome |
|---|---|
| P1 | Confirmed. "Account Opened!" is the level 1 heading inside `#openAccountResult` (`OpenAccountPage.confirmation`). The number is in `#newAccountId` (`OpenAccountPage.shownNumber()`). |
| P2 | Confirmed. POST `services/bank/createAccount` under the base address, with `customerId`, `newAccountType` and `fromAccountId` as query parameters, as listed by the app's service description (`services/bank?_wadl`). No session sent. The XML response holds an `<account>` with `<id>` (`createAccountViaApi()`). |
| P3 | The service description says `newAccountType` is an integer. The values are read from the `value` of the options in the page's type list (`OpenAccountPage.typeValue()`), never written in a test. |
| P4 | Confirmed. `customerId` from `customerIdViaApi()`. `fromAccountId` is the account number read from Accounts Overview. |
| P5 | Confirmed. Table `TRANSACTION`, no quoting needed. Columns `ID`, `ACCOUNT_ID`, `TYPE` (INTEGER), `DATE`, `AMOUNT` (DECIMAL), `DESCRIPTION` (`findTransactionsByUsername()`). |
| P6 | `TYPE` is an integer: 0 is a credit, 1 is a debit. Checked against `GET services/bank/transactions/{id}` ("Credit" for type 0, "Debit" for type 1). Any other value makes the helper throw. |
| P7 | Confirmed. The activity page shows the type (`activityPage.accountType`). |
| P8 | Confirmed. The funding list holds the account numbers as option text. |

## Known gaps and conditions

- **User decisions N1, N2, N3** (answered "Yes", 2026-12-20): TC-PARA-18-07 (N2), 08 (N3), 11 (N1), 14 (N3), and named checks inside TC-PARA-18-10 (check 3, N1), 13 (check 4b, N1), 15 (N1, N2) and 18 (N1, N2). Every criterion also has at least one case that does not rest on them. A failure on one of them is a possible defect, like any other.
- **Facts** (never expected results): P1 to P8 are verified, see the table above.
- **No fixed amount** (D1): nothing asserts 100.00 or any other fixed amount. The amount comes from before-and-after readings. The 150.25 moved in setup (DS-B) is data, never an expected result.
- **Not tested** (plan section 2): logged-out visitors (PARA-33), funding accounts with too little money, API errors, another customer's funding account, dates and descriptions of the new transactions, Account Activity beyond reading the type.
- **Setup**: the account opening under test is never made by `runSetup` (D7). Setup failures from PARA-31 or PARA-32 are reported as SETUP ERROR. No retries. No setup error happened in the runs above.
- **Time limits**: the UI and API describe blocks use 90 s (registration and setup take time), the DB block 240 s, set through Playwright's timeout setting. This is a limit, not a wait.
- **DB cases** need SqlTool in the running container.
