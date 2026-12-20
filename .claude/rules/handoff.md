# Context limit, handoff and loops

At 70% context the harness tells you to hand off. At 85% it blocks an agent's tools.

1. Finish the small step you are on. Start nothing new.
2. **Agents:** reply with the handoff below as your final message. The harness saves it in `handoff/`.
   **Main session:** write it to `handoff/HANDOFF.md`, then ask the user to type `/clear`. The next session loads it.
3. When the goal is reached, an agent's final message starts with `# DONE`, followed by the result.

```
# HANDOFF
Status: OPEN
Goal: <the original goal, unchanged>
Done: <finished, with file paths>
In progress: <exact state of the unfinished step>
Next step: <the first thing to do>
Decisions: <decisions and approvals from the user, and why>
Problems: <open failures, and how many tries each has had>
Handoff number: <1, 2, ...>
```

Set `Status: CLOSED` in `handoff/HANDOFF.md` once that work is finished.

## Loops
After 3 tries at the same problem without progress, stop and report: what you tried, the last error, your best guess. Do not change the command slightly to get round the counter. Tries carry over through a handoff. A handoff that made progress is not a loop.
