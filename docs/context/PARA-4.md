# PARA-4 context: Registration and Login

Source: Jira project PARA, read on 2026-12-19 by the context-researcher agent. Read-only: nothing in Jira was changed, commented on or moved.

## Epic goal

**PARA-4 — Registration and Login** (Epic, status: To Do, labels: none)

Epic description, verbatim:

> New customers can register, existing customers can log in and out, and customers who forgot their credentials can look them up.

- Epic-level acceptance criteria: none in Jira.
- Comments on the epic: none.
- Child stories: 3 (PARA-13, PARA-14, PARA-15). The JQL search `project = PARA AND parent = PARA-4 ORDER BY key` returned exactly these 3 and reported no further pages.

## Stories

### PARA-13 — Register a new customer

- Status: To Do
- Labels: db, ui
- Comments: none
- Story text, verbatim: As a new visitor, I want to register with my personal details and a username and password, so that I can use online banking.

Acceptance criteria, verbatim:

- AC1: Given I fill in every required field with valid data and matching passwords, when I click Register, then I'm logged in and see a welcome message with my username.
- AC2: Given I submit with an empty required field, then an error shows next to that field and no account is created.
- AC3: Given the password and confirmation don't match, then I see "Passwords did not match."
- AC4: Given the username already exists, then I see "This username already exists."
- AC5: DB: a new CUSTOMER row and one new ACCOUNT row exist for the user.

### PARA-14 — Log in and log out

- Status: To Do
- Labels: api, ui
- Comments: none
- Story text, verbatim: As a customer, I want to log in with my username and password and log out when I'm done, so that only I can see my accounts.

Acceptance criteria, verbatim:

- AC1: Given valid credentials (e.g. john/demo), when I log in, then I land on Accounts Overview.
- AC2: Given a wrong password or unknown username, then I see an error and stay logged out.
- AC3: Given empty fields, then I see "Please enter a username and password."
- AC4: Given I'm logged in, when I click Log Out, then I return to the home page and protected pages redirect to login.
- AC5: API: GET /login/{username}/{password} returns the customer for valid credentials and an error for invalid ones.

### PARA-15 — Recover forgotten login info

- Status: To Do
- Labels: ui
- Comments: none
- Story text, verbatim: As a customer who forgot my credentials, I want to look them up with my personal details, so that I can get back into my account.

Acceptance criteria, verbatim:

- AC1: Given I enter first name, last name, address, city, state, zip and SSN that match a customer, when I click Find My Login Info, then I'm shown my username and password and logged in.
- AC2: Given the details don't match any customer, then I see an error that the customer wasn't found.
- AC3: Given a required field is empty, then an error shows next to that field.

## Dependencies

- No issue links exist on PARA-4, PARA-13, PARA-14 or PARA-15.
- No story states that it depends on another story.
- Overlaps that Jira does not declare as dependencies:
  - PARA-13 AC1 and PARA-15 AC1 both end with the customer being logged in. PARA-14 AC1 defines the login result (Accounts Overview). Neither PARA-13 nor PARA-15 says where the user lands.
  - PARA-14 AC1 uses the example credentials john/demo. No story creates or describes that customer.

## Open questions for the user

1. PARA-13 AC1 and AC2 refer to "every required field" and "a required field", but no story lists which fields are required. Which fields are required?
2. PARA-13 AC1: the text of the welcome message is not given beyond "a welcome message with my username". What exact text should it show?
3. PARA-13 AC2: the error text shown next to an empty field is not given. Is there one, and what is it?
4. PARA-13 AC4: is the "username already exists" check case-sensitive? Not stated.
5. PARA-13 AC5: how should the CUSTOMER and ACCOUNT rows be verified (which database access, and what counts as "new")? Not stated.
6. PARA-14 AC2: the error text for a wrong password or unknown username is not given. What is it?
7. PARA-14 AC4: which pages are "protected", and what is the "home page"? Neither is named in Jira.
8. PARA-14 AC5: the wording and form of the error response for invalid credentials is not given.
9. PARA-14 AC1: is john/demo an existing seeded customer that tests may rely on, or should tests create their own customer? Not stated.
10. PARA-15 AC1: where does the user land after "logged in"? Only "logged in" is stated. Should it be the same Accounts Overview as PARA-14 AC1, or is it not defined?
11. PARA-15 AC1: "shown my username and password" is written as-is. Should the password be shown in full on the page, or masked? Not stated.
12. PARA-15 AC2: the text of "customer wasn't found" is not given. What is it?
13. PARA-15 AC3: "a required field" is not listed. Which fields are required for the lookup? PARA-15 names first name, last name, address, city, state, zip and SSN as the lookup fields, but does not say all of them are required.
14. Are the dependencies in the "Dependencies" section above intended? Should any story be linked to another in Jira, or is it independent?
