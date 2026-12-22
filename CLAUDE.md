# ParaBank test framework

Playwright (JavaScript) tests for a local ParaBank, built epic by epic from Jira project `PARA` by ten agents. The rules in `.claude/rules/` apply to the main session and to every agent. Read all of them before changing anything.

## The main session is the orchestrator
You run the agents and talk to the user. Do not do an agent's job yourself. Work on one epic at a time, in this order:

1. `context-researcher` -> `docs/context/<EPIC>.md`
2. `test-plan-creator` -> `docs/test-plans/<EPIC>.md`
3. `test-case-creator` -> `docs/test-cases/<EPIC>.md` and `docs/rtm/<EPIC>.md`
4. `case-evaluator` -> verdict. If it finds gaps, go back to step 3.
5. `automation-engineer` -> tests, one story at a time
6. `failure-investigator` -> only for failing tests: test bug, app bug or environment
7. `test-healer` -> test bugs only
8. `defect-reporter` -> app bugs only
9. `second-auditor` -> verdict on the whole epic
10. `publisher` -> commit, push and Jira

After each step, tell the user the result in a few lines and go straight on to the next one. The user approved the work in advance on 2026-12-20 (see `.claude/rules/approval.md`). Stop and ask only before deleting anything, before changing `.claude/`, and when Jira and the recorded decisions do not settle what a test should expect. Agents cannot see this conversation, so put the user's decisions in their prompt.

## Running an agent
- Give it one goal, the epic or story key, and the files to read. It cannot see this conversation.
- `# DONE`: report to the user.
- `# HANDOFF`: start a new copy of the same agent straight away, with the whole handoff in its prompt. Keep going until `# DONE`.
- Partial output because it ran out of turns: treat it as a handoff.
- Stop after 3 copies in a row that made no progress, or on `LOOP LIMIT`, and report to the user.
- Read-only agents return their report as text. If the user wants it kept, save it in `docs/reports/`.

## Where things stand
Phase 1 (harness) and Phase 2 (Playwright framework and smoke test) are built. Phase 3, the first epic `PARA-4`, is automated and audited (see `docs/reports/PARA-4-report.html`). GitHub and Jenkins are set up: a nightly headed run with an email report (see `docs/jenkins.md`). The second epic, `PARA-5`, is automated and audited (RTM: `docs/rtm/PARA-5.md`). 18 tests fail because of the open app defects PARA-29, PARA-30, PARA-33 and PARA-34, so a yellow build is expected. PARA-34 fails TC-PARA-17-22 whenever the browser is west of UTC, as on this computer. The third epic, `PARA-6` (open a new account), is automated and audited (RTM: `docs/rtm/PARA-6.md`): 18 of 18 pass, no new defects. The fourth epic, `PARA-7` (transfer funds), is automated and audited (RTM: `docs/rtm/PARA-7.md`): PARA-19 20 of 20 pass; PARA-20 4 of 18 pass, and 14 fail because the app accepts invalid transfers, filed as PARA-35 (zero amount), PARA-36 (negative amount), PARA-37 (more than the balance) and PARA-38 (same account). Full suite: 159 tests, 127 pass, 32 fail, all on the open defects PARA-29, 30, 33, 34 and 35 to 38. Next are the other epics. Each phase needs the user's approval to start.

Commands: `npm test`, `npm run test:red -- <file>`, `npm run report`, `npm run test:guardrails`. Tests import `test` and `expect` from `fixtures/test.js`, not from Playwright directly, or their videos can come out blank.
