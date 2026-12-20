# Testing

- The app is `http://localhost:8080/parabank/index.htm`. Never use any public ParaBank site.
- Playwright with JavaScript. Google Chrome only (`channel: 'chrome'`), always headless. Only exception, chosen by the user on 2026-12-19: the `Jenkinsfile` runs Chrome headed.
- Screenshot and video on for every test.
- No hard waits: no `waitForTimeout`, `setTimeout` sleeps or `slowMo`. Use auto-waiting locators and `await expect(locator)...` assertions.
- TDD, not BDD: write the test from the acceptance criterion, run it with `npm run test:red -- <file>` and see it fail for the right reason, then write the page object or helper that makes it pass. No Gherkin.
- Expected results come from the Jira acceptance criteria, never from what the app happens to do. If the app disagrees, it is a possible defect: do not change the assertion.
- Every test title starts with its test case ID, for example `TC-PARA-14-01`.
- Tests are independent and create their own data.
- Do not call the app's database reset or clean services without asking: they wipe all test data.

## RTM
One file per epic, `docs/rtm/<EPIC>.md`, with one row per acceptance criterion and these columns:
Story | Acceptance criterion | Test case | Test file | Result | Defect.
A criterion without a test stays in the table, marked `NOT COVERED`.
