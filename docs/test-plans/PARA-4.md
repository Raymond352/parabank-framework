# PARA-4 test plan: Registration and Login

Source: `docs/context/PARA-4.md`, read from Jira on 2026-12-19, plus the user decisions below.
This plan sets the approach. Detailed test cases come in the next step.

## 1. Where expected results come from

Expected results come only from the Jira acceptance criteria (AC) and the user decisions in this section. They never come from what the app happens to do. If the app disagrees, it is a possible defect and the assertion stays.

References used in this plan:

- **D1 to D7**: user decisions.
- **Q1 to Q14**: the numbered questions in the context file.
- **N1 to N6**: new points found while planning.

### User decisions, 2026-12-19 (not in Jira)

D5 to D7 were made after this plan was approved.

| ID | Decision | Settles |
|---|---|---|
| D1 | PARA-13 AC5 is verified by querying the database directly. D5 says how the database is reached. | Method part of Q5 |
| D2 | Every field is required. Registration has 11: first name, last name, address, city, state, zip, phone, SSN, username, password and confirmation. Customer lookup has 7: first name, last name, address, city, state, zip and SSN. | Q1, Q13 |
| D3 | Messages are checked for meaning and for the right place. Exact text is checked only where Jira quotes it: "Passwords did not match.", "This username already exists." and "Please enter a username and password." | Q2, Q3, Q6, Q8, Q12 |
| D4 | Protected pages are all the pages in the logged-in Account Services menu, not only Accounts Overview. | "Protected pages" part of Q7 |
| D5 | The database is queried read-only (SELECT only) with HSQLDB's SqlTool, run inside the parabank container with `docker exec`. | Database access part of Q5 |
| D6 | PARA-14 AC5: the error response must be non-empty, must say that the login was invalid (meaning only, no exact text) and must contain no customer record. A server crash such as status 500 alone does not count. No specific status code is required. | Q8, in more detail than D3 |
| D7 | TC-PARA-13-26 (all registration fields empty) also checks in the database that the number of customers with an empty username does not increase. No other check can show that no account was created in that case. | How PARA-13 AC2 is checked when all fields are empty |

### Project rule

Tests are independent and create their own data (`.claude/rules/testing.md`). This settles Q9: no test relies on john/demo, which Jira gives only as an example.

## 2. Scope

### In scope

- PARA-13: register a new customer (5 criteria).
- PARA-14: log in and log out (5 criteria).
- PARA-15: recover forgotten login info (3 criteria).

### Out of scope

| Left out | Why |
|---|---|
| What the protected pages do (transfers, payments and so on) | Only access to them after logout belongs to this epic. |
| Field formats, length limits and special characters | Jira defines no such rules, so there is no expected result. |
| Fields containing only spaces | Jira says "empty" and does not mention spaces. |
| Usernames that differ only in upper or lower case | Waiting for Q4. |
| Landing page after registration or lookup | Jira says only "logged in" (Q10 for the lookup). |
| Session timeout, account lockout, and protected pages for someone who never logged in | No criterion covers them. AC4 is about the state after Log Out. |
| Performance, accessibility, and browsers other than Chrome | Not in the criteria. The project uses Chrome only. |
| Database reset or clean services | They wipe all test data and need separate approval. |

## 3. Risks, highest first

| # | Risk | How the tests address it |
|---|---|---|
| R1 | The lookup reveals credentials to someone whose details do not fully match a customer. | PARA-15 AC2 covers fully unknown details and details where only one of the seven is wrong. Each checks that no credentials are shown (see N4). |
| R2 | Account pages stay reachable after logout. | PARA-14 AC4 checks every page in the Account Services menu, not a sample. |
| R3 | Invalid credentials are accepted, or valid ones rejected. | PARA-14 AC1, AC2 and AC5 cover this through both the UI and the API. |
| R4 | Registration is broken, which also blocks the login and lookup tests that need a customer. | PARA-13 is automated first. Setup failures are reported as setup failures, so one fault is not logged as many defects. |
| R5 | Registration looks successful but stores the wrong records. | PARA-13 AC5 checks the CUSTOMER and ACCOUNT rows in the database (D1, D5). |
| R6 | A rejected registration still creates an account. | PARA-13 AC2 checks the error and also that no account exists (section 5). When all fields are empty, this is checked in the database (D7). |
| R7 | Tests collide because data is never reset and test files can run in parallel. | Each test generates its own unique customer (section 6). |
| R8 | Loose message checks pass on the wrong message. | Each check needs the right place and the right meaning. The three quoted messages are checked exactly. |
| R9 | An assumption in this plan turns out to be wrong. | Assumptions are listed in section 8, and affected test cases must name the one they use. |

## 4. Test levels

| Level | Used for | Tools |
|---|---|---|
| UI | All criteria except PARA-13 AC5 and PARA-14 AC5 | Playwright, headless Chrome, page objects, `fixtures/test.js` |
| API | PARA-14 AC5 | Playwright's built-in request support, so no new dependency |
| DB | PARA-13 AC5, and one check in PARA-13 AC2 (D7) | HSQLDB's SqlTool, run inside the parabank container with `docker exec`, SELECT only (D5) |

The framework currently has only a home page object and a smoke test. This epic needs page objects for registration, the logged-in menu, Accounts Overview and the customer lookup, plus a customer data generator, a way to set up a registered customer and a read-only database query helper. Each is written test first, using `npm run test:red -- <file>`.

**Sign of being logged in:** the Log Out option is available, because PARA-14 AC4 ties it to being logged in. **Logged out** means it is not available.

## 5. Approach per story

### PARA-13: Register a new customer

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | Register with all 11 fields valid. Check that the customer is logged in and that a welcome message contains the username. | Positive |
| AC2 | Mainly UI, one DB check | Leave each of the 11 fields empty in turn, then leave all of them empty. Check for an error next to each empty field and that no account is created. | Negative, boundary |
| AC3 | UI | Use two clearly different passwords, then two that differ by one character. Check the exact message. | Negative, boundary |
| AC4 | UI | Register a customer, then register again with the same username and different personal details. Check the exact message. | Negative |
| AC5 | DB | Register a unique customer. Check for one CUSTOMER row for that customer and exactly one ACCOUNT row belonging to it, linked by `ACCOUNT.CUSTOMER_ID` to `CUSTOMER.ID`. | Positive |

**Checking "no account is created" (AC2):** the visitor must not be logged in, and logging in with the submitted username and password must fail. That login check is impossible when the username or password was the empty field. In those two cases, look up the submitted personal details and expect no customer to be found. This relies on PARA-15 working, so a failure there must be investigated before it is called a registration defect.

When all fields are empty (TC-PARA-13-26), neither the login nor the lookup can show it. That case counts the customers with an empty username in the database before and after submitting, and expects the number not to increase (D7).

### PARA-14: Log in and log out

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | Log in as a customer created by the test, in a fresh browser session. Check that Accounts Overview is shown. | Positive |
| AC2 | UI | Try a real username with a wrong password, then an unknown username. Check for an error and that the visitor stays logged out. | Negative |
| AC3 | UI | Submit with both fields empty, only the username empty, and only the password empty (see N2). Check the exact message. | Negative, boundary |
| AC4 | UI | Log out and check the return to the home page. Then open each protected page by its address and check that the browser is redirected away from it to a page that offers login, without an internal error, and that the page's content is not shown. | Positive, negative |
| AC5 | API | Call `GET /login/{username}/{password}` (full address in P2) with valid credentials and check that the right customer is returned. Repeat with a wrong password and an unknown username, and check for an error response as defined in D6, with no customer record. | Positive, negative |

**Protected pages (AC4):** the list is taken from the menu of the local app (P3) and written out in the test cases, so a page missing from the menu later cannot go unnoticed. The menu sets which pages are covered, not what is expected of them. Each address is first opened while logged in, so a wrong address cannot pass as "protected".

**API errors (AC5):** Jira gives no status code or response format, so none is asserted as a requirement. Under D6, the response must be non-empty, must say that the login was invalid (meaning only) and must contain no customer record. A server crash such as status 500 alone does not count as the error.

### PARA-15: Recover forgotten login info

| AC | Level | Approach | Type |
|---|---|---|---|
| AC1 | UI | In a fresh browser session, look up a customer created by the test using all 7 matching details. Check that the username and password are shown (see Q11) and that the customer is logged in. | Positive |
| AC2 | UI | Look up details that belong to nobody, then a real customer's details with one field wrong, for each of the 7 fields. Check for an error meaning the customer was not found. | Negative, boundary |
| AC3 | UI | Leave each of the 7 fields empty in turn, then leave all of them empty. Check for an error next to each empty field. | Negative, boundary |

## 6. Test data

- Each test generates its own customer. The username and SSN are unique across parallel tests and repeated runs, because the database is not reset.
- All details are made up. No real personal data or credentials are used, since screenshots, videos and API addresses will contain them.
- Tests that need an existing customer register one through the UI. No other way of creating customers has been confirmed.
- Registration leaves the customer logged in, so login and lookup tests then start a fresh browser session. This avoids depending on Log Out.
- "Unknown" usernames and personal details are generated the same way but never registered.
- No test uses data from another test. Created customers stay in the database, as no cleanup method has been approved.

## 7. Prerequisites

All three were resolved on 2026-12-19.

| ID | Needed | Blocks | Owner | Status |
|---|---|---|---|---|
| P1 | How to reach the local ParaBank database: connection details, access, and how the CUSTOMER and ACCOUNT tables are linked. Any new dependency needs the user's approval, and no credentials may go into the repository. | Nothing now. It was needed for PARA-13 AC5, and D7 also relies on it. | User | Resolved. SqlTool 2.7.4 is in the container, and a read-only query run by the user on 2026-12-19 worked. `ACCOUNT.CUSTOMER_ID` is a foreign key to `CUSTOMER.ID`. The username column in CUSTOMER is USERNAME (confirmed during automation on 2026-12-19). |
| P2 | The full local address of the login API. Jira gives only `/login/{username}/{password}`. | Nothing now. It was needed for PARA-14 AC5 automation. | Find in the local app, then record in the test cases | Resolved: `GET http://localhost:8080/parabank/services/bank/login/{username}/{password}` |
| P3 | The list of pages in the Account Services menu and their addresses. | Nothing now. It was needed for the PARA-14 AC4 test cases. | Find in the local app, then record in the test cases | Resolved. Relative to `http://localhost:8080/parabank/`: `openaccount.htm`, `overview.htm`, `transfer.htm`, `billpay.htm`, `findtrans.htm`, `updateprofile.htm`, `requestloan.htm` |

**If the container is recreated:** SqlTool has to be copied into it again. A copy is kept in the project's `tools` folder.

## 8. Open questions and assumptions

The assumptions below let work continue. They are not confirmed requirements, except where the user's answer is noted.

### From the context file

| ID | Question | Until answered |
|---|---|---|
| Q4 | Is the "username already exists" check case-sensitive? | Only an identical username is tested. |
| Q7 (part) | Which page is the "home page"? | Assumed to be `index.htm`, the project's start address. |
| Q10 | Where does the user land after a successful lookup? | Only "logged in" is checked. |
| Q11 | Should the lookup show the password in full or masked? Showing it in full is also a security concern. | Assumed to be in full, as the literal reading of "shown my username and password". |
| Q14 | Are the overlaps between stories intended, and should they be linked in Jira? | Stories are treated as independent, and Jira is not changed. |

### Found while planning

| ID | Question | Until answered |
|---|---|---|
| N1 | In PARA-13, if the password is filled in and the confirmation is empty, is the required-field error or "Passwords did not match." expected? | AC2 is assumed to apply: an error next to the confirmation field. |
| N2 | Does "empty fields" in PARA-14 AC3 mean both fields, or either one? | Either one is assumed to be enough. |
| N3 | What does "redirect to login" in PARA-14 AC4 mean exactly? | **Answered by the user on 2026-12-19.** The first assumption (any page that offers the login form and hides the protected content) is rejected: an internal error page with a login form is not a redirect. The visitor must be redirected away from the protected page to one that offers the login form, without an internal error. |
| N4 | In PARA-15 AC2, does one wrong detail out of seven count as "don't match any customer"? | **Confirmed by the user on 2026-12-19: yes.** AC1 lists all seven as details that match. |
| N5 | Does "new" in PARA-13 AC5 mean rows that belong to the customer just registered? | Assumed yes. A unique customer per test makes this checkable. |
| N6 | Can the epic be closed if PARA-13 AC5 cannot be checked in the database? | No longer applies, because database access works (P1). If access is lost, it applies again: assumed no, and the user decides. |

If a test fails on a point that rests on an assumption, get the user's answer before reporting a defect.

## 9. Entry and exit criteria

### Entry, per story

- The user has approved this plan.
- Test cases exist and `case-evaluator` has passed them.
- The local app is running and the smoke test passes.
- The prerequisites for the criterion being automated are met. P1 to P3 are resolved. For PARA-13 AC5 and TC-PARA-13-26, SqlTool must also be present in the running container.

### Exit

- Every criterion has at least one test case and a row in `docs/rtm/PARA-4.md`.
- Every automated test was first seen to fail for the right reason, and has since been run in full.
- Every remaining failure is explained. App bugs have a defect, reported with the user's approval, and their assertions are unchanged.
- No test bugs remain open.
- PARA-13 AC5 is automated and run. Only if database access is lost may it stay marked `NOT COVERED` in the RTM, and only if the user has accepted that (N6).
- Q4, Q7, Q10, Q11, Q14 and N1 to N5 are answered, or the user has accepted the assumptions. N6 needs an answer only if database access is lost.
- `second-auditor` has given its verdict on the epic.

## 10. Order of work

1. PARA-13 AC1 to AC5, because the other stories need a registered customer. AC5 no longer has to wait, as P1 is resolved.
2. PARA-14.
3. PARA-15.

The AC2 cases of PARA-13 that use the lookup need the lookup page object, so they may be finished alongside PARA-15.

## 11. Coverage of the acceptance criteria

| Story | AC | Criterion in short | Level | Depends on | Status |
|---|---|---|---|---|---|
| PARA-13 | AC1 | Valid registration logs in and welcomes by username | UI | D2, D3 | Planned |
| PARA-13 | AC2 | Empty required field shows an error, no account created | Mainly UI, one DB check | D2, D3, D5, D7, N1, P1 | Planned |
| PARA-13 | AC3 | Passwords do not match | UI | D3 | Planned |
| PARA-13 | AC4 | Username already exists | UI | D3, Q4 | Planned |
| PARA-13 | AC5 | CUSTOMER row and one ACCOUNT row exist | DB | D1, D5, N5, P1 | Planned |
| PARA-14 | AC1 | Valid login opens Accounts Overview | UI | None | Planned |
| PARA-14 | AC2 | Wrong password or unknown username is refused | UI | D3 | Planned |
| PARA-14 | AC3 | Empty login fields | UI | D3, N2 | Planned |
| PARA-14 | AC4 | Logout returns home and protects pages | UI | D4, Q7, N3, P3 | Planned |
| PARA-14 | AC5 | Login API returns the customer or an error | API | D3, D6, P2 | Planned |
| PARA-15 | AC1 | Matching details show the credentials and log in | UI | D2, Q10, Q11 | Planned |
| PARA-15 | AC2 | Details that match nobody show an error | UI | D3, N4 | Planned |
| PARA-15 | AC3 | Empty lookup field shows an error | UI | D2, D3 | Planned |

All 13 criteria have a place in this plan, and none is blocked: 11 mainly through the UI, 1 through the API and 1 through the database. PARA-13 AC2, counted under the UI, also has one database check.
