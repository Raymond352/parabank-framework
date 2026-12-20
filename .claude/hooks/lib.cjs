// Shared helpers for the harness hooks. CommonJS so it works whatever package.json says.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const STATE = process.env.HARNESS_STATE_DIR || path.join(ROOT, '.claude', 'state');
const HANDOFF = process.env.HARNESS_HANDOFF_DIR || path.join(ROOT, 'handoff');
const RULES = path.join(ROOT, '.claude', 'rules');

const config = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude', 'harness.config.json'), 'utf8'));
// Test overrides, so a handoff can be practised without filling a whole context window.
if (process.env.HARNESS_WARN) config.warnPercent = Number(process.env.HARNESS_WARN);
if (process.env.HARNESS_STOP) config.hardStopPercent = Number(process.env.HARNESS_STOP);

const readInput = () => JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const output = (obj) => process.stdout.write(JSON.stringify(obj));
const safe = (s) => String(s || 'none').replace(/[^\w-]/g, '_');

function loadState(name, fallback) {
  try { return JSON.parse(fs.readFileSync(path.join(STATE, name), 'utf8')); } catch { return fallback; }
}
function saveState(name, value) {
  fs.mkdirSync(STATE, { recursive: true });
  const file = path.join(STATE, name);
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value));
  fs.renameSync(tmp, file);
}

// One key per running agent copy, and one per agent role (which survives a handoff).
const runKey = (i) => `${safe(i.session_id)}__${safe(i.agent_id || 'main')}`;
const roleKey = (i) => `${safe(i.session_id)}__${safe(i.agent_type || 'main')}`;

function ruleFiles() {
  return fs.readdirSync(RULES).filter((f) => f.endsWith('.md')).sort();
}

function agentTranscript(i) {
  if (i.agent_transcript_path) return i.agent_transcript_path;
  const t = i.transcript_path || '';
  if (path.basename(t).startsWith('agent-')) return t;
  const id = String(i.agent_id || '').replace(/^agent-/, '');
  return path.join(path.dirname(t), String(i.session_id), 'subagents', `agent-${id}.jsonl`);
}

// Read only the end of a transcript: they can be very large.
function tailEntries(file, bytes = 1024 * 1024) {
  let fd;
  try {
    const size = fs.statSync(file).size;
    const start = Math.max(0, size - bytes);
    const buf = Buffer.alloc(size - start);
    fd = fs.openSync(file, 'r');
    fs.readSync(fd, buf, 0, buf.length, start);
    const lines = buf.toString('utf8').split('\n');
    if (start > 0) lines.shift();
    return lines.flatMap((l) => { try { return [JSON.parse(l)]; } catch { return []; } });
  } catch { return []; } finally { if (fd !== undefined) fs.closeSync(fd); }
}

// Percent of the context window in use, or null when it is not known yet.
function contextPercent(i) {
  if (!i.agent_id) {
    const s = loadState(`context-${safe(i.session_id)}.json`, null);
    return s && typeof s.percent === 'number' ? s.percent : null;
  }
  const entries = tailEntries(agentTranscript(i));
  for (let n = entries.length - 1; n >= 0; n--) {
    const u = entries[n].message && entries[n].message.usage;
    if (!u) continue;
    const used = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0)
      + (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0);
    if (used > 0) return (used / config.agentWindowTokens) * 100;
  }
  return null;
}

// The last thing the agent said: its explanation of what it is about to do.
function lastExplanation(i) {
  const entries = tailEntries(i.agent_id ? agentTranscript(i) : i.transcript_path || '', 256 * 1024);
  for (let n = entries.length - 1; n >= 0; n--) {
    const e = entries[n];
    if (e.type === 'user' && e.message && typeof e.message.content === 'string') return '';
    if (e.type !== 'assistant' || !e.message || !Array.isArray(e.message.content)) continue;
    const text = e.message.content.filter((b) => b.type === 'text').map((b) => b.text).join(' ').trim();
    if (text) return text.replace(/\s+/g, ' ').slice(0, 400);
  }
  return '';
}

module.exports = {
  ROOT, STATE, HANDOFF, config, readInput, output, safe, loadState, saveState,
  runKey, roleKey, ruleFiles, contextPercent, lastExplanation,
};
