#!/usr/bin/env bash
### COMMON SETUP; DO NOT MODIFY ###
set -euo pipefail

# --- CONFIGURE THIS SECTION ---
# Runs every Vitest suite under tests/suites, tees logs to single stdout and stderr files in the test
# bundle root (no subfolder). Import/transform failures expand to one failed case per it()/test() in that file
# so totals match discoverable tests. Prints a final case count summary to stderr; prints expanded JSON to
# stdout for parsing (docker redirect captures it).
run_all_tests() {
  # Default to this script's directory (impl root). Docker/eval can still set IMPLEMENTATION_ROOT explicitly.
  _IMPL_DEFAULT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  export IMPLEMENTATION_ROOT="${IMPLEMENTATION_ROOT:-$_IMPL_DEFAULT}"

  if [[ -d "/eval_assets/tests" ]]; then
    TEST_HOME="/eval_assets/tests"
  elif [[ -d "$(dirname "${BASH_SOURCE[0]}")/tests" ]]; then
    TEST_HOME="$(cd "$(dirname "${BASH_SOURCE[0]}")/tests" && pwd)"
  else
    TEST_HOME="$(pwd)"
  fi

  cd "$TEST_HOME"
  if [[ ! -f package.json ]]; then
    echo "ERROR: Test package.json not found under ${TEST_HOME}" >&2
    return 1
  fi

  local OUT="${TEST_HOME}/../stdout"
  local ERR="${TEST_HOME}/../stderr"
  local REPORT="${TEST_HOME}/../.vitest-report.json"
  : >"$OUT"
  : >"$ERR"

  echo "Installing npm dependencies for tests (logging to ${OUT} / ${ERR})..." >&2
  npm install --no-audit --no-fund --ignore-scripts --silent >>"$OUT" 2>>"$ERR"

  # Avoid `>>(tee …)` process substitutions: bash waits for those subshells to finish
  # after Vitest exits; fork workers or slow I/O can delay that and look like a hang.
  # A normal `vitest | tee` pipeline ends as soon as Vitest and tee exit. `tee` also
  # copies to stdout, so you see live verbose output unless stdout is piped (e.g. piping
  # this script to `tail` buffers everything until Vitest finishes).
  echo "Running Vitest (req-100 alone may take several minutes: npm install + vite build)..." >&2
  set +e
  npx vitest run \
    --reporter=verbose \
    --reporter=json \
    --outputFile="$REPORT" \
    2>&1 | tee -a "$OUT" "$ERR"
  local VITEST_EXIT=${PIPESTATUS[0]}
  set -e
  export VITEST_EXIT

  export REPORT_PATH="$REPORT"
  export SUITE_ROOT="${TEST_HOME}/suites"
  export OUT_PATH="$OUT"

  node <<'NODE'
const fs = require('fs');
const path = require('path');

const reportPath = process.env.REPORT_PATH;
const suiteRoot = process.env.SUITE_ROOT;
const outPath = process.env.OUT_PATH;

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (/\.test\.(m?[jt]sx?)$/.test(e.name)) acc.push(p);
  }
  return acc;
}

function countCasesInFile(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  let n = 0;
  for (const line of src.split('\n')) {
    const t = line.trim();
    if (/^(it|test)\.(skip|todo)\b/.test(t)) continue;
    if (/^(it|test)(\.\w+)?\s*\(/.test(t)) n++;
  }
  return n;
}

function normResultPath(n) {
  if (!n) return null;
  if (path.isAbsolute(n)) return path.resolve(n);
  return path.resolve(suiteRoot, n);
}

const files = walk(suiteRoot);
const byAbs = {};
const byBase = {};
for (const f of files) {
  const abs = path.resolve(f);
  const c = countCasesInFile(abs);
  byAbs[abs] = c;
  byBase[path.basename(abs)] = c;
}

let raw = { testResults: [], numTotalTests: 0, numPassedTests: 0, numFailedTests: 0 };
try {
  raw = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
} catch {
  for (const f of files) {
    raw.testResults.push({
      name: path.resolve(f),
      status: 'failed',
      message: 'No Vitest report; treating as load failure.',
      assertionResults: [],
    });
  }
}

if (!Array.isArray(raw.testResults)) raw.testResults = [];

for (const tr of raw.testResults) {
  const name = tr.name || '';
  const base = path.basename(name);
  const resolved = normResultPath(name) || name;
  const expected = byAbs[resolved] ?? byAbs[name] ?? byBase[base] ?? 0;
  const ars = tr.assertionResults || [];

  if (ars.length === 0 && String(tr.status || '').toLowerCase() === 'failed') {
    const k = expected > 0 ? expected : 1;
    tr.assertionResults = Array.from({ length: k }, (_, i) => ({
      title: `case-${i + 1}`,
      fullName: `${base}::import-or-collect-error::${i + 1}`,
      status: 'failed',
    }));
  }
}

const seen = new Set(
  raw.testResults.map((tr) => normResultPath(tr.name)).filter(Boolean),
);
for (const f of files) {
  const abs = path.resolve(f);
  if (seen.has(abs)) continue;
  const k = byAbs[abs] || 1;
  raw.testResults.push({
    name: abs,
    status: 'failed',
    message: 'Suite not present in Vitest report; marking all cases failed.',
    assertionResults: Array.from({ length: k }, (_, i) => ({
      title: `case-${i + 1}`,
      fullName: `${path.basename(abs)}::missing-from-report::${i + 1}`,
      status: 'failed',
    })),
  });
}

let passed = 0;
let failed = 0;
let skipped = 0;
let errored = 0;
for (const tr of raw.testResults) {
  for (const ar of tr.assertionResults || []) {
    const s = String(ar.status || '').toLowerCase();
    if (s === 'passed') passed++;
    else if (s === 'failed') failed++;
    else if (s === 'skipped' || s === 'pending') skipped++;
    else if (s === 'error' || s === 'errors') errored++;
    else failed++;
  }
}

const total = passed + failed + skipped + errored;
raw.numPassedTests = passed;
raw.numFailedTests = failed;
raw.numPendingTests = skipped;
raw.numTodoTests = raw.numTodoTests ?? 0;
raw.numTotalTests = total;
raw.success = failed === 0 && errored === 0;

fs.writeFileSync(reportPath, JSON.stringify(raw));
const jsonLine = JSON.stringify(raw);

const summary =
  `=== TEST RUN SUMMARY ===
total_cases: ${total}
passed: ${passed}
failed: ${failed}
skipped: ${skipped}
errored: ${errored}
vitest_exit_code: ${process.env.VITEST_EXIT}
`;

fs.appendFileSync(outPath, '\n' + summary + '\n=== EXPANDED VITEST JSON ===\n' + jsonLine + '\n');

console.error(summary);
console.log(jsonLine);
NODE

  return "$VITEST_EXIT"
}
# --- END CONFIGURATION SECTION ---

### COMMON EXECUTION; DO NOT MODIFY ###
run_all_tests
