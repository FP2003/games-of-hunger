// Gate for the narrative repetition audit.
// Usage: node scripts/narrative-repetition-check.mjs [--in <dir>] [--targets <file>]
// Reads summary.json (written by narrative-repetition-analyse.mjs) and targets.json, prints
// baseline -> current -> target per metric, and exits 1 only if a metric regressed past its
// baseline by more than max(relativeTolerance * baseline, slack). Unmet targets do not fail.
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(name); return i < 0 ? fallback : args[i + 1]; };
const dir = resolve(option('--in', 'examples/narrative-repetition-audit'));
const targetsFile = resolve(option('--targets', 'examples/narrative-repetition-audit/targets.json'));
const summary = JSON.parse(readFileSync(join(dir, 'summary.json'), 'utf8'));
const targets = JSON.parse(readFileSync(targetsFile, 'utf8'));
if (!summary.metrics) { console.error(`${join(dir, 'summary.json')} has no metrics; rerun the analyser.`); process.exit(2); }

const factor = targets.baselineGames / summary.games;
const fmt = v => v === null || v === undefined ? 'n/a' : Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
const rows = [['metric', 'baseline', 'current', 'target', 'status']];
let regressed = 0, met = 0, improved = 0;
for (const [name, t] of Object.entries(targets.metrics)) {
  const raw = summary.metrics[name];
  if (raw === null || raw === undefined) { rows.push([name, fmt(t.baseline), 'n/a', fmt(t.target), 'missing']); continue; }
  const cur = t.scales ? raw * factor : raw;
  const sign = t.direction === 'min' ? -1 : 1; // positive delta = worse
  const worse = sign * (cur - t.baseline);
  const tol = Math.max((targets.relativeTolerance ?? 0.1) * Math.abs(t.baseline), t.slack ?? 0);
  const targetMet = sign * (cur - t.target) <= 0;
  let status;
  if (targetMet) { status = 'met'; met++; }
  else if (worse > tol) { status = 'REGRESSED'; regressed++; }
  else if (worse < 0) { status = 'improved'; improved++; }
  else status = 'unchanged';
  rows.push([name, fmt(t.baseline), t.scales ? `${fmt(cur)} (raw ${fmt(raw)})` : fmt(cur), `${t.direction === 'min' ? '>=' : '<='} ${fmt(t.target)}`, status]);
}
const widths = rows[0].map((_, i) => Math.max(...rows.map(r => r[i].length)));
for (const r of rows) console.log(r.map((c, i) => c.padEnd(widths[i])).join('  '));
console.log(`\n${summary.games} games (baseline ${targets.baselineGames}); ${met} met, ${improved} improved, ${regressed} regressed.`);
process.exit(regressed ? 1 : 0);
