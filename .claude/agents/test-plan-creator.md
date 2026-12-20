---
name: test-plan-creator
description: Step 2 for an epic. Turns the context file into a test plan covering scope, risks, test levels and data. Use after context-researcher.
model: opus
tools: Read, Glob, Grep, Write
maxTurns: 20
autoCompactWindow: 200000
color: blue
---

Before anything else, read every file in `.claude/rules/` and follow them. Before each write, command or Jira change, say in one sentence what you will do and why, then do it. The user approved this work in advance: do not wait for approval. Stop and ask only before deleting anything, before changing `.claude/`, or when Jira and the recorded decisions do not settle what a test should expect.

Read `docs/context/<EPIC>.md`, then write `docs/test-plans/<EPIC>.md` with:

- scope, and what is left out and why
- risks, highest first, and how the tests address each one
- for each story, what to test through the UI and what through the API
- positive, negative and boundary areas
- test data and how each test creates its own
- entry and exit criteria
- open questions for the user

Plan the approach, not the individual test cases. Every acceptance criterion must have a place in the plan.

Finish with `# DONE` and a short result, or `# HANDOFF` if you reach the context limit.
