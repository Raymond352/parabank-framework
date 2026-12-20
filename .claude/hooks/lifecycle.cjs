// SessionStart, UserPromptSubmit, SubagentStart, SubagentStop.
const fs = require('fs');
const path = require('path');
const lib = require('./lib.cjs');

const i = lib.readInput();
const context = (text) => lib.output({ hookSpecificOutput: { hookEventName: i.hook_event_name, additionalContext: text } });
const rulesList = () => lib.ruleFiles().map((f) => `.claude/rules/${f}`).join(', ');

if (i.hook_event_name === 'SessionStart') {
  let text = `[harness] Before changing anything, read: ${rulesList()}.`;
  try {
    const handoff = fs.readFileSync(path.join(lib.HANDOFF, 'HANDOFF.md'), 'utf8');
    if (/^Status:\s*OPEN/mi.test(handoff)) text += `\n\n[harness] An open handoff from the last session follows. Tell the user where things stand, then continue from "Next step".\n\n${handoff.slice(0, 8000)}`;
  } catch { /* no handoff waiting */ }
  context(text);
}

// A typed message means the user has seen the report, so the loop counters start again.
if (i.hook_event_name === 'UserPromptSubmit') {
  const prefix = `loops-${lib.safe(i.session_id)}__`;
  try {
    for (const f of fs.readdirSync(lib.STATE)) if (f.startsWith(prefix)) fs.unlinkSync(path.join(lib.STATE, f));
  } catch { /* no state yet */ }
}

if (i.hook_event_name === 'SubagentStart') {
  context(`[harness] You are ${i.agent_type}. First read: ${rulesList()}. Writes, shell commands and Jira changes are blocked until you have.`);
}

if (i.hook_event_name === 'SubagentStop') {
  const pct = lib.contextPercent(i);
  const message = String(i.last_assistant_message || '');
  const isHandoff = /^#*\s*HANDOFF\b/m.test(message);
  if (pct !== null && pct >= lib.config.warnPercent && !isHandoff && !/^#*\s*DONE\b/m.test(message) && !i.stop_hook_active) {
    lib.output({ decision: 'block', reason: 'You are past the context limit. Reply with "# DONE" and your result if the goal is reached, or "# HANDOFF" as .claude/rules/handoff.md describes.' });
  } else if (isHandoff) {
    // Saved by the harness so that read-only agents can hand off too.
    fs.mkdirSync(lib.HANDOFF, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    fs.writeFileSync(path.join(lib.HANDOFF, `${lib.safe(i.agent_type)}-${stamp}.md`), `<!-- saved by harness at ${pct === null ? 'unknown' : Math.round(pct)}% context -->\n${message}\n`);
  }
}
