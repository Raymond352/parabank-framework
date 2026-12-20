// The "red" step of TDD: succeeds only when the given tests run and fail.
// Usage: npm run test:red -- tests/some.spec.js
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

const args = process.argv.slice(2);
const stop = (message) => {
  console.error(`\nNOT RED: ${message}`);
  process.exit(1);
};
if (!args.length) stop('name the test file, for example: npm run test:red -- tests/smoke.spec.js');

const resultFile = 'test-results/red.json';
mkdirSync('test-results', { recursive: true });
rmSync(resultFile, { force: true });

const run = spawnSync(
  process.execPath,
  ['node_modules/@playwright/test/cli.js', 'test', ...args, '--reporter=list,json'],
  { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_JSON_OUTPUT_FILE: resultFile } },
);
if (run.status === 0) stop('the tests passed, so they do not prove anything new yet.');

let result;
try {
  result = JSON.parse(readFileSync(resultFile, 'utf8'));
} catch {
  stop('Playwright did not produce a result. See the error above.');
}
const loadErrors = (result.errors ?? []).map((e) => e.message ?? '');
// A missing import also reports "No tests found", so only reject when that is the only error.
if (loadErrors.length && loadErrors.every((m) => m.includes('No tests found'))) stop('no tests were found in that file.');
if (!loadErrors.length && !result.stats?.unexpected) stop('no test failed. See the output above.');

console.log('\nRED: the tests fail. Check above that the reason is the missing code, not a typo.');
