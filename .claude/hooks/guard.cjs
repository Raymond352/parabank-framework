// PreToolUse: decides deny / ask / no opinion for every tool call, main session and subagents alike.
const fs = require('fs');
const path = require('path');
const lib = require('./lib.cjs');

const FILE_TOOLS = ['Read', 'Edit', 'Write', 'NotebookEdit', 'Glob', 'Grep'];
const WRITE_TOOLS = ['Edit', 'Write', 'NotebookEdit'];
const SHELLS = ['Bash', 'PowerShell'];
const JIRA = 'mcp__claude_ai_Atlassian__';
const JIRA_WRITES = ['createJiraIssue', 'editJiraIssue', 'addOrEditJiraIssueComment', 'transitionJiraIssue'].map((t) => JIRA + t);

// Where each agent may write. An agent that is not listed may write nothing.
const WRITE_AREAS = {
  'context-researcher': ['docs/context/'],
  'test-plan-creator': ['docs/test-plans/'],
  'test-case-creator': ['docs/test-cases/', 'docs/rtm/'],
  'automation-engineer': ['tests/', 'pages/', 'fixtures/', 'utils/', 'docs/rtm/'],
  'test-healer': ['tests/', 'pages/', 'fixtures/', 'utils/'],
};

const BANNED_HOST = /parabank\.com|parabank\.parasoft\.com/i;
const BANNED_CODE = [
  [/waitForTimeout/, 'waitForTimeout is a hard wait. Use auto-waiting or expect(locator) assertions.'],
  [/\bsetTimeout\s*\(|timers\/promises/, 'setTimeout sleeps are banned. Use auto-waiting or expect(locator) assertions.'],
  [/\bslowMo\b/, 'slowMo is banned.'],
  [/headless\s*:\s*false/, 'Headed runs are banned. Chrome must be headless.'],
  [/['"`](?:Desktop )?(?:firefox|webkit|safari|edge|msedge)['"`]/i, 'Google Chrome is the only allowed browser.'],
  [/\b(?:test|describe|it)\.only\s*\(/, 'test.only hides other tests.'],
];
const BANNED_SHELL = [
  [/--headed\b|--ui\b|--debug\b|\bPWDEBUG\b|playwright\s+(?:codegen|open)\b/i, 'This opens a visible browser. Runs are headless only.'],
  [/\brm\s+(?:-\w+\s+)*-\w*[rRf]/, 'Recursive or forced delete is blocked. Ask the user to do it.'],
  [/\b(?:Remove-Item|ri|rm|del|rd|rmdir)\b[^|;&]*(?:-Recurse|-Force|\s\/s\b)/i, 'Recursive or forced delete is blocked. Ask the user to do it.'],
  [/\bfind\b.*\s-delete\b|\brimraf\b/, 'Bulk delete is blocked. Ask the user to do it.'],
  [/\bgit\s+(?:reset\s+--hard|clean\b|branch\s+-D)/, 'This git command destroys work. Ask the user to do it.'],
  [/\bgit\s+push\b.*(?:--force|--delete|\s-f\b|\s\+)/, 'Force push and remote delete are blocked.'],
  [/--no-verify\b/, 'Skipping git checks is blocked.'],
];
const DELETE_WORD = /\b(?:rm|del|erase|rmdir|rd|unlink|Remove-Item|git\s+rm)\b/i;

const decide = (decision, reason) => {
  lib.output({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } });
  process.exit(0);
};
const deny = (why) => decide('deny', `[harness guard] ${why}`);

// Follow links on the part of the path that exists, so a link cannot lead out of the project.
function realPath(p) {
  let head = p;
  const rest = [];
  while (!fs.existsSync(head) && path.dirname(head) !== head) { rest.unshift(path.basename(head)); head = path.dirname(head); }
  try { head = fs.realpathSync.native(head); } catch { /* keep as written */ }
  return path.join(head, ...rest);
}
function toWindows(p) {
  const m = /^\/([a-zA-Z])(\/.*)?$/.exec(p);
  return process.platform === 'win32' && m ? `${m[1]}:${m[2] || '/'}` : p;
}
const REAL_ROOT = realPath(lib.ROOT);
function relative(p, cwd) {
  const rel = path.relative(REAL_ROOT.toLowerCase(), realPath(path.resolve(cwd || lib.ROOT, toWindows(p))).toLowerCase());
  return rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel) ? null : rel.split(path.sep).join('/');
}

function checkCode(rel, text) {
  if (BANNED_HOST.test(text)) deny(`Only ${lib.config.appOrigin}/parabank may be used, never the public ParaBank sites.`);
  for (const [re, why] of BANNED_CODE) if (re.test(text)) deny(`${rel}: ${why}`);
  for (const [url] of text.matchAll(/https?:\/\/[^\s'"`)<>\\]+/g)) {
    if (url !== lib.config.appOrigin && !url.startsWith(`${lib.config.appOrigin}/`)) deny(`${rel}: ${url} is not allowed. Tests may only use ${lib.config.appOrigin}/parabank.`);
  }
}

function checkShell(i, cmd) {
  if (relative(i.cwd || lib.ROOT, lib.ROOT) === null) deny('The shell is outside the parabank-framework folder. Go back to it first.');
  if (BANNED_HOST.test(cmd)) deny(`Only ${lib.config.appOrigin}/parabank may be used, never the public ParaBank sites.`);
  for (const [re, why] of BANNED_SHELL) if (re.test(cmd)) deny(why);
  for (const [re, why] of BANNED_CODE) if (re.test(cmd)) deny(why);
  if (/(?:^|[\s"'=(:])\.\.(?:[\\/]|["'\s;)]|$)/.test(cmd)) deny('".." is blocked in shell commands. Use paths inside the project; use Write or Edit for file content.');
  if (/(?:^|[\s"'=(])~|\$\{?HOME\b|\$env:(?:USERPROFILE|HOME|APPDATA|LOCALAPPDATA|TEMP|OneDrive)|%(?:USERPROFILE|APPDATA|TEMP)%/i.test(cmd)) deny('The home and temp folders are outside this project.');
  const abs = cmd.matchAll(/(?<![A-Za-z0-9:\/])(?:[A-Za-z]:[\\/][^\s"'`;|&<>)]*|\/[a-zA-Z]\/[^\s"'`;|&<>)]*|\/(?:tmp|etc|usr|home|var|mnt)\b[^\s"'`;|&<>)]*)/g);
  for (const [p] of abs) if (relative(p, lib.ROOT) === null) deny(`${p} is outside the parabank-framework folder.`);
}

function main() {
  const i = lib.readInput();
  const tool = i.tool_name;
  const input = i.tool_input || {};
  const who = i.agent_type || 'main session';
  const isWrite = WRITE_TOOLS.includes(tool);
  const isShell = SHELLS.includes(tool);
  const isJira = JIRA_WRITES.includes(tool);

  // 1. Out of context: nothing but the handoff is allowed.
  const pct = lib.contextPercent(i);
  if (i.agent_id && pct !== null && pct >= lib.config.hardStopPercent) {
    deny(`Context is at ${Math.round(pct)}%. Make no more tool calls. Reply now with your HANDOFF, as .claude/rules/handoff.md describes.`);
  }

  // 2. Stay in the folder.
  let rel = '';
  if (FILE_TOOLS.includes(tool)) {
    const target = input.file_path || input.notebook_path || input.path || i.cwd || lib.ROOT;
    rel = relative(target, i.cwd);
    if (rel === null) deny(`${target} is outside the parabank-framework folder.`);
    if (tool === 'Glob' && /^(?:[A-Za-z]:|[\\/])|(?:^|[\\/])\.\.(?:[\\/]|$)/.test(input.pattern || '')) deny('Glob patterns must stay inside the project.');
  }
  if (isShell) checkShell(i, String(input.command || ''));

  if (!isWrite && !isShell && !isJira) return;

  // 3. Read the rules before doing anything that changes something.
  const read = lib.loadState(`rules-${lib.runKey(i)}.json`, []);
  const missing = lib.ruleFiles().filter((f) => !read.includes(f));
  if (missing.length) deny(`Read the rules first with the Read tool: ${missing.map((f) => `.claude/rules/${f}`).join(', ')}. Then try again.`);

  // 4. Each agent writes only in its own area.
  if (isWrite) {
    if (i.agent_id && !(WRITE_AREAS[i.agent_type] || []).some((a) => rel.startsWith(a))) {
      deny(`${who} may not write ${rel}. Allowed: ${(WRITE_AREAS[i.agent_type] || ['nothing']).join(', ')}.`);
    }
    if (/\.(?:[cm]?js|[cm]?ts|jsx|tsx)$/.test(rel) && !rel.startsWith('.claude/')) {
      checkCode(rel, String(input.content ?? input.new_string ?? input.new_source ?? ''));
    }
  }

  // 5. Jira: this project only.
  if (isJira) {
    const keys = [input.projectKey, input.issueIdOrKey, input.parent].filter(Boolean).map(String);
    const wrong = keys.find((k) => k !== lib.config.jiraProject && !new RegExp(`^${lib.config.jiraProject}-\\d+$`).test(k));
    if (wrong || !keys.length) deny(`Only Jira project ${lib.config.jiraProject} may be changed (got ${wrong || 'no issue key'}).`);
  }

  // 6. The same command keeps failing: stop the loop.
  if (isShell) {
    const fails = lib.loadState(`loops-${lib.roleKey(i)}.json`, {})[String(input.command).trim()] || 0;
    if (fails >= lib.config.maxLoops) {
      deny(`LOOP LIMIT: this command has failed ${fails} times for ${who}. Stop. Report what you tried, the last error and your best guess, and let the user decide.`);
    }
  }

  // 7. Routine work goes through without a prompt. The user chose this on 2026-12-19.
  if (isRoutine(tool, input, rel, i.cwd)) decide('allow', 'Routine work, approved in advance. See .claude/rules/approval.md.');

  // 8. The user still decides on deletes, on discarding work, on changes to the harness itself and on
  //    commands without the sandbox, with the reason in front of them. The user chose this on 2026-12-20.
  const cmd = String(input.command || '');
  const isDelete = isShell && (DELETE_WORD.test(cmd) || DISCARD_WORK.test(cmd));
  const isHarness = (isWrite && rel.startsWith('.claude/')) || (isShell && HARNESS_PATH.test(cmd));
  const noSandbox = isShell && Boolean(input.dangerouslyDisableSandbox);
  if (isDelete || isHarness || noSandbox) {
    const what = isWrite ? `${tool} ${rel}` : `${tool}: ${input.description || 'run a command'}`;
    const why = lib.lastExplanation(i);
    const label = isDelete ? 'DELETE. ' : isHarness ? 'HARNESS CHANGE. ' : 'NO SANDBOX. ';
    decide('ask', `${label}${who} wants to: ${what}. Why: ${why || input.description || 'no explanation given, you may want to refuse and ask'}`);
  }

  // 9. Everything else that passed the checks above is approved in advance. The user chose this on 2026-12-20.
  decide('allow', 'Approved in advance by the user on 2026-12-20. See .claude/rules/approval.md.');
}

// Git commands that throw away uncommitted work count as deletes.
const DISCARD_WORK = /\bgit\s+(?:checkout\s+(?:\S+\s+)*--(?:\s|$)|restore\b|stash\s+(?:drop|clear)\b)/i;
// A shell command that names the harness folder could change it outside the Edit and Write checks.
const HARNESS_PATH = /(?:^|[\s"'=(\/\\])\.claude(?:[\\/]|["'\s;)]|$)/i;

// Routine work: files in these folders, and the two test commands on their own, from the project root.
const ROUTINE_AREAS = ['tests/', 'pages/', 'fixtures/', 'utils/', 'docs/'];
const ROUTINE_COMMAND = /^npm (?:test|run test:red)(?: --(?: tests\/[\w\/-]+\.spec\.js| -g (?:"[\w .-]+"|[\w-]+))+)?$/;
// Test code runs with the user's rights, so code that can start programs or reach files still asks.
const POWERFUL_CODE = /\b(?:child_process|worker_threads)\b|['"`](?:node:)?(?:fs|vm|net|http|https|module)(?:\/promises)?['"`]|\beval\s*\(|\bFunction\s*\(|\bimport\s*\(|\bprocess\.(?:binding|dlopen|getBuiltinModule)\b/;

function isRoutine(tool, input, rel, cwd) {
  if (tool === 'Bash') {
    return relative(cwd || lib.ROOT, lib.ROOT) === '' && !input.dangerouslyDisableSandbox && ROUTINE_COMMAND.test(String(input.command).trim());
  }
  if (!['Edit', 'Write'].includes(tool) || !ROUTINE_AREAS.some((a) => rel.startsWith(a))) return false;
  const file = path.join(REAL_ROOT, rel);
  const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  return !POWERFUL_CODE.test(`${current}\n${input.content ?? input.new_string ?? ''}`);
}

try { main(); } catch (e) {
  process.stderr.write(`[harness guard] Guard failed, so the action is blocked: ${e.message}`);
  process.exit(2);
}
