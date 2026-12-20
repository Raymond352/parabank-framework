// PostToolUse / PostToolUseFailure: records rules read, counts repeated failures, warns at 70% context.
const path = require('path');
const lib = require('./lib.cjs');

const i = lib.readInput();
const input = i.tool_input || {};
const failed = i.hook_event_name === 'PostToolUseFailure';
const notes = [];

if (i.tool_name === 'Read' && !failed && input.file_path) {
  const file = path.resolve(i.cwd || lib.ROOT, input.file_path);
  const name = path.basename(file);
  const inRules = path.dirname(file).toLowerCase() === path.join(lib.ROOT, '.claude', 'rules').toLowerCase();
  const key = `rules-${lib.runKey(i)}.json`;
  const read = lib.loadState(key, []);
  if (inRules && !read.includes(name)) lib.saveState(key, [...read, name]);
}

if (['Bash', 'PowerShell'].includes(i.tool_name) && !i.is_interrupt) {
  const key = `loops-${lib.roleKey(i)}.json`;
  const counts = lib.loadState(key, {});
  const cmd = String(input.command || '').trim();
  if (failed) {
    counts[cmd] = (counts[cmd] || 0) + 1;
    lib.saveState(key, counts);
    notes.push(`[harness] This command has now failed ${counts[cmd]} of ${lib.config.maxLoops} allowed times.`);
  } else if (counts[cmd]) {
    delete counts[cmd];
    lib.saveState(key, counts);
  }
}

const pct = lib.contextPercent(i);
if (pct !== null && pct >= lib.config.warnPercent) {
  // Remind once per 5% band, not on every call.
  const band = Math.floor(pct / 5);
  const key = `warned-${lib.runKey(i)}.json`;
  if (lib.loadState(key, -1) < band) {
    lib.saveState(key, band);
    notes.push(i.agent_id
      ? `[harness] CONTEXT ${Math.round(pct)}%: finish the small step you are on, start nothing new, then reply with your HANDOFF as .claude/rules/handoff.md describes. A fresh copy of you will continue.`
      : `[harness] CONTEXT ${Math.round(pct)}%: finish the current small step, write handoff/HANDOFF.md as .claude/rules/handoff.md describes, then ask the user to type /clear.`);
  }
}

if (notes.length) lib.output({ hookSpecificOutput: { hookEventName: i.hook_event_name, additionalContext: notes.join('\n') } });
