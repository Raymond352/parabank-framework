import { execFile } from 'node:child_process';

// Read-only access to the ParaBank database: HSQLDB's SqlTool, run inside the running container.
// The connection settings are read inside the container at run time, from ParaBank's own properties file.
// They are never written in this project and never printed.
const CONTAINER = 'parabank';
const TIMEOUT_MS = 60_000;

// Runs inside the container. $1 is the SQL text. The settings stay in the container's environment.
const CONTAINER_SCRIPT = `
P=/usr/local/tomcat/webapps/parabank/WEB-INF/classes/jdbc.properties
get() { grep "^$1=" "$P" | head -n 1 | cut -d= -f2- | tr -d '\\r'; }
exec java -cp /opt/sqltool-2.7.4.jar:/usr/local/tomcat/webapps/parabank/WEB-INF/lib/hsqldb-2.7.4.jar \\
  org.hsqldb.cmdline.SqlTool --inlineRc "url=$(get jdbc.url),user=$(get jdbc.username),password=$(get jdbc.password)" --sql "$2"
`;

// Only a single SELECT is allowed. No ";" inside, no "\\" (SqlTool commands), no SELECT ... INTO (creates a table).
export function assertSelectOnly(sql) {
  const text = String(sql).trim().replace(/;\s*$/, '');
  if (!/^select\s/i.test(text) || /[;\\]/.test(text) || /\binto\b/i.test(text)) {
    throw new Error('Database helper: only a single read-only SELECT is allowed.');
  }
  return text;
}

// Keeps lines that could carry connection settings out of error messages.
const safeLines = (text) =>
  String(text)
    .split('\n')
    .filter((line) => line.trim() && !/jdbc:|password|passwd|user=|url=/i.test(line))
    .slice(0, 5)
    .join(' | ');

export function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

// Name of the username column in CUSTOMER, read from INFORMATION_SCHEMA.COLUMNS on 2026-12-19.
const USERNAME_COLUMN = 'USERNAME';

// Rows of a query that returns only whole numbers: the lines of SqlTool's table that hold only integers.
function numberRows(output) {
  return output
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^\d+(\s+\d+)*$/.test(line))
    .map((line) => line.split(/\s+/).map(Number));
}

// How many CUSTOMER rows have an empty username (empty string or NULL).
export async function countCustomersWithEmptyUsername() {
  const output = await runSqlTool(
    `SELECT COUNT(*) AS N FROM CUSTOMER WHERE ${USERNAME_COLUMN} IS NULL OR ${USERNAME_COLUMN} = ''`,
  );
  const rows = numberRows(output);
  if (rows.length !== 1) throw new Error('Database helper: could not read the customer count from the query output.');
  return rows[0][0];
}

// One entry per CUSTOMER row with this username: its ID and how many ACCOUNT rows point to it, in one query.
export async function findCustomersByUsername(username) {
  const output = await runSqlTool(
    'SELECT c.ID AS CUSTOMER_ID, (SELECT COUNT(*) FROM ACCOUNT a WHERE a.CUSTOMER_ID = c.ID) AS ACCOUNTS ' +
      `FROM CUSTOMER c WHERE c.${USERNAME_COLUMN} = ${sqlString(username)}`,
  );
  return numberRows(output).map(([customerId, accountCount]) => ({ customerId, accountCount }));
}

// Returns SqlTool's text output for one SELECT.
export function runSqlTool(sql) {
  const text = assertSelectOnly(sql);
  return new Promise((resolve, reject) => {
    execFile(
      'docker',
      ['exec', CONTAINER, 'sh', '-c', CONTAINER_SCRIPT, 'sh', 'sqltool', `${text};`],
      { timeout: TIMEOUT_MS, maxBuffer: 10 * 1024 * 1024, windowsHide: true },
      (error, stdout, stderr) => {
        if (!error) return resolve(stdout);
        if (error.code === 'ENOENT') return reject(new Error('Database helper: the docker command was not found.'));
        if (error.killed) return reject(new Error(`Database helper: the query took longer than ${TIMEOUT_MS / 1000} s.`));
        const detail = safeLines(stderr) || safeLines(stdout);
        if (/No such container|is not running/i.test(stderr)) {
          return reject(new Error(`Database helper: the container "${CONTAINER}" is not running. ${detail}`));
        }
        if (/Could not find or load main class|ClassNotFound|No such file/i.test(stderr)) {
          return reject(new Error(`Database helper: SqlTool or the HSQLDB driver is missing in the container. ${detail}`));
        }
        reject(new Error(`Database helper: the query failed. ${detail}`));
      },
    );
  });
}
