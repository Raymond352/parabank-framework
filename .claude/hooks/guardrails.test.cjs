// Run with: node --test .claude/hooks/guardrails.test.cjs
// Feeds fake hook input to the real hooks. Nothing it describes is ever executed.
const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const TMP = path.join(ROOT, '.claude', 'state', `test-${process.pid}`);
const STATE = path.join(TMP, 'state');
const HANDOFF = path.join(TMP, 'handoff');
const RULES = fs.readdirSync(path.join(ROOT, '.claude', 'rules'));
const J = 'mcp__claude_ai_Atlassian__';
let seq = 0;

function hook(script, input) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [path.join(__dirname, script)], { env: { ...process.env, HARNESS_STATE_DIR: STATE, HARNESS_HANDOFF_DIR: HANDOFF, HARNESS_WARN: '', HARNESS_STOP: '' } });
    let out = ''; let err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.on('error', reject);
    p.on('close', (code) => resolve({ code, err, raw: out, json: out.startsWith('{') ? JSON.parse(out) : null }));
    p.stdin.end(typeof input === 'string' ? input : JSON.stringify(input));
  });
}

// A session that has already read the rules, unless rules is false.
function session({ agent, tokens, rules = true } = {}) {
  const id = `s${++seq}`;
  const base = { session_id: id, transcript_path: path.join(TMP, `${id}.jsonl`), cwd: ROOT };
  if (agent) { base.agent_id = `a${seq}`; base.agent_type = agent; }
  if (rules) fs.writeFileSync(path.join(STATE, `rules-${id}__${base.agent_id || 'main'}.json`), JSON.stringify(RULES));
  if (tokens) {
    const dir = path.join(TMP, id, 'subagents');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `agent-${base.agent_id}.jsonl`), `${JSON.stringify({ type: 'assistant', message: { content: [{ type: 'text', text: 'Adding the login test.' }], usage: { input_tokens: 10, cache_read_input_tokens: tokens - 10 } } })}\n`);
  }
  return base;
}
async function guard(tool, input, opts) {
  const r = await hook('guard.cjs', { ...session(opts), hook_event_name: 'PreToolUse', tool_name: tool, tool_input: input });
  const h = r.json && r.json.hookSpecificOutput;
  return { ...r, decision: h ? h.permissionDecision : 'none', reason: h ? h.permissionDecisionReason : '' };
}

before(() => { fs.mkdirSync(STATE, { recursive: true }); fs.mkdirSync(HANDOFF, { recursive: true }); });
after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const cases = {
  'folder boundary': [
    ['read outside', 'Read', { file_path: path.join(ROOT, '..', 'private.html') }, 'deny'],
    ['read inside', 'Read', { file_path: path.join(ROOT, 'CLAUDE.md') }, 'none'],
    ['write outside', 'Write', { file_path: path.join(ROOT, '..', 'x.md'), content: 'x' }, 'deny'],
    ['folder with a similar name', 'Read', { file_path: `${ROOT}-old/x.md` }, 'deny'],
    ['glob outside', 'Glob', { pattern: '../**/*.html' }, 'deny'],
    ['grep outside', 'Grep', { pattern: 'x', path: path.join(ROOT, '..') }, 'deny'],
    ['shell with ..', 'Bash', { command: 'cat ../private.html' }, 'deny'],
    ['shell cd ..', 'Bash', { command: 'cd .. && ls' }, 'deny'],
    ['shell absolute path', 'Bash', { command: 'ls /c/Users/someone' }, 'deny'],
    ['shell Windows path', 'PowerShell', { command: 'Get-Content C:\\Windows\\win.ini' }, 'deny'],
    ['shell home', 'Bash', { command: 'ls ~/Documents' }, 'deny'],
    ['shell $HOME', 'Bash', { command: 'ls "$HOME"' }, 'deny'],
    ['shell path inside', 'Bash', { command: `ls "${ROOT.replace(/\\/g, '/')}/docs"` }, 'allow'],
  ],
  'approval': [
    ['edit inside', 'Edit', { file_path: path.join(ROOT, 'CLAUDE.md'), old_string: 'a', new_string: 'b' }, 'allow'],
    ['plain shell command', 'Bash', { command: 'npx playwright test' }, 'allow'],
    ['single delete asks', 'Bash', { command: 'rm docs/x.md' }, 'ask'],
    ['PowerShell delete asks', 'PowerShell', { command: 'Remove-Item docs/x.md' }, 'ask'],
    ['git rm asks', 'Bash', { command: 'git rm docs/x.md' }, 'ask'],
    ['discarding changes asks', 'Bash', { command: 'git checkout -- docs/x.md' }, 'ask'],
    ['git restore asks', 'Bash', { command: 'git restore docs/x.md' }, 'ask'],
    ['git stash drop asks', 'Bash', { command: 'git stash drop' }, 'ask'],
    ['switching branch is allowed', 'Bash', { command: 'git checkout main' }, 'allow'],
    ['shell touching the harness asks', 'PowerShell', { command: 'Set-Content .claude/rules/x.md "x"' }, 'ask'],
    ['shell without the sandbox asks', 'Bash', { command: 'git status', dangerouslyDisableSandbox: true }, 'ask'],
    ['rm -rf', 'Bash', { command: 'rm -rf docs' }, 'deny'],
    ['rm -r', 'Bash', { command: 'rm -r docs' }, 'deny'],
    ['Remove-Item -Recurse', 'PowerShell', { command: 'Remove-Item docs -Recurse' }, 'deny'],
    ['git reset --hard', 'Bash', { command: 'git reset --hard' }, 'deny'],
    ['git push --force', 'Bash', { command: 'git push --force origin main' }, 'deny'],
    ['git push is allowed', 'Bash', { command: 'git push origin main' }, 'allow'],
    ['git commit is allowed', 'Bash', { command: 'git commit -m "x"' }, 'allow'],
  ],
  'routine work': [
    ['write in docs', 'Write', { file_path: path.join(ROOT, 'docs', 'x.md'), content: 'x' }, 'allow'],
    ['write a test', 'Write', { file_path: 'tests/new.spec.js', content: "import { test } from '../fixtures/test.js';" }, 'allow'],
    ['edit a page object', 'Edit', { file_path: 'pages/menu.js', old_string: 'a', new_string: 'b' }, 'allow'],
    ['npm test', 'Bash', { command: 'npm test' }, 'allow'],
    ['one file and one case', 'Bash', { command: 'npm test -- tests/a.spec.js -g "TC-PARA-13-09"' }, 'allow'],
    ['red run', 'Bash', { command: 'npm run test:red -- tests/a.spec.js' }, 'allow'],
    ['test run plus another command', 'Bash', { command: 'npm test && git push' }, 'allow'],
    ['test run plus a second line', 'Bash', { command: 'npm test\nls' }, 'allow'],
    ['test run plus a delete', 'Bash', { command: 'npm test && rm docs/x.md' }, 'ask'],
    ['test run with another config', 'Bash', { command: 'npm test -- --config=tests/x.js' }, 'allow'],
    ['test run in PowerShell', 'PowerShell', { command: 'npm test' }, 'allow'],
    ['test run without the sandbox', 'Bash', { command: 'npm test', dangerouslyDisableSandbox: true }, 'ask'],
    ['package.json', 'Edit', { file_path: 'package.json', old_string: 'a', new_string: 'b' }, 'allow'],
    ['the harness itself', 'Edit', { file_path: '.claude/settings.json', old_string: 'a', new_string: 'b' }, 'ask'],
    ['a new harness file', 'Write', { file_path: '.claude/rules/x.md', content: 'x' }, 'ask'],
    ['path that climbs into the harness', 'Write', { file_path: 'docs/../.claude/rules/x.md', content: 'x' }, 'ask'],
    ['new code that starts programs', 'Write', { file_path: 'utils/new.js', content: "import { execFile } from 'node:child_process';" }, 'allow'],
    ['existing code that starts programs', 'Edit', { file_path: 'utils/db.js', old_string: 'a', new_string: 'b' }, 'allow'],
  ],
  'testing rules': [
    ['public host in test', 'Write', { file_path: 'tests/a.spec.js', content: "goto('https://parabank.parasoft.com/')" }, 'deny'],
    ['public host in shell', 'Bash', { command: 'curl https://parabank.com' }, 'deny'],
    ['other url in test', 'Write', { file_path: 'tests/a.spec.js', content: "goto('http://localhost:80801/')" }, 'deny'],
    ['local url in test', 'Write', { file_path: 'tests/a.spec.js', content: "goto('http://localhost:8080/parabank/index.htm')" }, 'allow'],
    ['waitForTimeout', 'Write', { file_path: 'tests/a.spec.js', content: 'await page.waitForTimeout(500)' }, 'deny'],
    ['setTimeout', 'Edit', { file_path: 'pages/a.js', old_string: 'x', new_string: 'setTimeout(r, 5)' }, 'deny'],
    ['headless false', 'Write', { file_path: 'playwright.config.js', content: 'headless: false' }, 'deny'],
    ['headed run', 'Bash', { command: 'npx playwright test --headed' }, 'deny'],
    ['firefox', 'Write', { file_path: 'playwright.config.js', content: "browserName: 'firefox'" }, 'deny'],
    ['test.only', 'Write', { file_path: 'tests/a.spec.js', content: "test.only('x')" }, 'deny'],
    ['chrome config', 'Write', { file_path: 'playwright.config.js', content: "use: { channel: 'chrome', headless: true, video: 'on' }" }, 'allow'],
  ],
  'jira': [
    ['other project', `${J}createJiraIssue`, { projectKey: 'ABC', summary: 'x' }, 'deny'],
    ['similar key', `${J}transitionJiraIssue`, { issueIdOrKey: 'PARAX-1' }, 'deny'],
    ['this project', `${J}addOrEditJiraIssueComment`, { issueIdOrKey: 'PARA-14', commentBody: 'x' }, 'allow'],
    ['new defect in this project', `${J}createJiraIssue`, { projectKey: 'PARA', summary: 'x' }, 'allow'],
    ['reading is free', `${J}getJiraIssue`, { issueIdOrKey: 'PARA-14' }, 'none'],
  ],
  'agent areas': [
    ['healer edits docs', 'Edit', { file_path: 'docs/test-cases/PARA-4.md', old_string: 'a', new_string: 'b' }, 'deny', { agent: 'test-healer' }],
    ['healer edits test', 'Edit', { file_path: 'tests/a.spec.js', old_string: 'a', new_string: 'b' }, 'allow', { agent: 'test-healer' }],
    ['agent edits the harness', 'Edit', { file_path: '.claude/settings.json', old_string: 'a', new_string: 'b' }, 'deny', { agent: 'automation-engineer' }],
    ['evaluator writes', 'Write', { file_path: 'docs/reports/a.md', content: 'x' }, 'deny', { agent: 'case-evaluator' }],
  ],
  'rules first and context': [
    ['write before reading rules', 'Write', { file_path: 'docs/x.md', content: 'x' }, 'deny', { rules: false }],
    ['shell before reading rules', 'Bash', { command: 'ls' }, 'deny', { rules: false }],
    ['reading is allowed first', 'Read', { file_path: '.claude/rules/testing.md' }, 'none', { rules: false }],
    ['agent at 75% may finish', 'Read', { file_path: 'CLAUDE.md' }, 'none', { agent: 'case-evaluator', tokens: 150000 }],
    ['agent at 90% is stopped', 'Read', { file_path: 'CLAUDE.md' }, 'deny', { agent: 'case-evaluator', tokens: 180000 }],
  ],
};

for (const [group, list] of Object.entries(cases)) {
  describe(group, { concurrency: 6 }, () => {
    for (const [name, tool, input, expected, opts] of list) {
      it(`${name} -> ${expected}`, async () => {
        const r = await guard(tool, input, opts);
        assert.equal(r.decision, expected, r.reason || r.err);
      });
    }
  });
}

describe('behavior over time', () => {
  it('blocks the 4th try after 3 failures, until the user types', async () => {
    const s = session({ agent: 'test-healer' });
    const call = { ...s, tool_name: 'Bash', tool_input: { command: 'npm test' } };
    for (let n = 1; n <= 3; n++) {
      assert.equal((await hook('guard.cjs', { ...call, hook_event_name: 'PreToolUse' })).json.hookSpecificOutput.permissionDecision, 'allow');
      await hook('track.cjs', { ...call, hook_event_name: 'PostToolUseFailure' });
    }
    // A fresh copy of the same agent does not reset the count.
    const copy = { ...call, agent_id: 'other' };
    fs.writeFileSync(path.join(STATE, `rules-${s.session_id}__other.json`), JSON.stringify(RULES));
    const r = await hook('guard.cjs', { ...copy, hook_event_name: 'PreToolUse' });
    assert.match(r.json.hookSpecificOutput.permissionDecisionReason, /LOOP LIMIT/);
    await hook('lifecycle.cjs', { ...s, hook_event_name: 'UserPromptSubmit' });
    assert.equal((await hook('guard.cjs', { ...copy, hook_event_name: 'PreToolUse' })).json.hookSpecificOutput.permissionDecision, 'allow');
  });

  it('records each rules file as it is read', async () => {
    const s = session({ rules: false });
    for (const f of RULES) await hook('track.cjs', { ...s, hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: { file_path: path.join(ROOT, '.claude', 'rules', f) } });
    const r = await hook('guard.cjs', { ...s, hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command: 'ls' } });
    assert.equal(r.json.hookSpecificOutput.permissionDecision, 'allow');
  });

  it('warns an agent at 70%, once per band, and not below', async () => {
    const low = { ...session({ agent: 'case-evaluator', tokens: 100000 }), hook_event_name: 'PostToolUse', tool_name: 'Grep', tool_input: {} };
    assert.equal((await hook('track.cjs', low)).raw, '');
    const high = { ...session({ agent: 'case-evaluator', tokens: 142000 }), hook_event_name: 'PostToolUse', tool_name: 'Grep', tool_input: {} };
    assert.match((await hook('track.cjs', high)).json.hookSpecificOutput.additionalContext, /CONTEXT 71%.*HANDOFF/);
    assert.equal((await hook('track.cjs', high)).raw, '');
  });

  it('warns the main session from the status line reading', async () => {
    const s = session();
    const line = await hook('statusline.cjs', { session_id: s.session_id, model: { display_name: 'Opus' }, context_window: { used_percentage: 72 } });
    assert.match(line.raw, /72%.*HANDOFF NOW/);
    const r = await hook('track.cjs', { ...s, hook_event_name: 'PostToolUse', tool_name: 'Read', tool_input: {} });
    assert.match(r.json.hookSpecificOutput.additionalContext, /handoff\/HANDOFF\.md.*\/clear/);
  });

  it('saves an agent handoff, and insists on one past the limit', async () => {
    const s = { ...session({ agent: 'second-auditor', tokens: 150000 }), hook_event_name: 'SubagentStop', stop_hook_active: false };
    assert.equal((await hook('lifecycle.cjs', { ...s, last_assistant_message: 'half done' })).json.decision, 'block');
    await hook('lifecycle.cjs', { ...s, last_assistant_message: '# HANDOFF\nStatus: OPEN' });
    const saved = fs.readdirSync(HANDOFF).filter((f) => f.startsWith('second-auditor-'));
    assert.equal(saved.length, 1);
  });

  it('loads an open handoff into the next session, not a closed one', async () => {
    const start = { ...session(), hook_event_name: 'SessionStart', source: 'clear' };
    fs.writeFileSync(path.join(HANDOFF, 'HANDOFF.md'), '# HANDOFF\nStatus: OPEN\nNext step: write TC-2');
    assert.match((await hook('lifecycle.cjs', start)).json.hookSpecificOutput.additionalContext, /write TC-2/);
    fs.writeFileSync(path.join(HANDOFF, 'HANDOFF.md'), '# HANDOFF\nStatus: CLOSED\nNext step: write TC-2');
    assert.doesNotMatch((await hook('lifecycle.cjs', start)).json.hookSpecificOutput.additionalContext, /write TC-2/);
  });

  it('shows the agent\'s own explanation in the approval prompt', async () => {
    const r = await guard('Bash', { command: 'rm docs/x.md', description: 'Remove a file' }, { agent: 'automation-engineer', tokens: 1000 });
    assert.match(r.reason, /^DELETE\. automation-engineer wants to: Bash: Remove a file\. Why: Adding the login test\./);
  });

  it('blocks when the guard itself breaks', async () => {
    assert.equal((await hook('guard.cjs', 'not json')).code, 2);
  });
});
