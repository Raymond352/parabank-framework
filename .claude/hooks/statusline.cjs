// Shows context use, and saves it for the hooks: the status line is the only place that receives it.
const lib = require('./lib.cjs');
const i = lib.readInput();
const pct = i.context_window && i.context_window.used_percentage;
if (typeof pct === 'number' && i.session_id) lib.saveState(`context-${lib.safe(i.session_id)}.json`, { percent: pct });
const n = typeof pct === 'number' ? Math.round(pct) : 0;
const bar = '#'.repeat(Math.round(n / 10)).padEnd(10, '-');
const flag = n >= lib.config.warnPercent ? '  HANDOFF NOW' : '';
process.stdout.write(`${(i.model && i.model.display_name) || 'Claude'} | context [${bar}] ${n}% (handoff at ${lib.config.warnPercent}%)${flag}`);
