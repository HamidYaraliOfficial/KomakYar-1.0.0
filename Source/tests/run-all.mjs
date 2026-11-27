#!/usr/bin/env node
// Runs the whole quality gate: content validation -> data validation -> www build (+ES check + CSS lint) -> UI tests -> rebuild comparison (+APK verify).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const steps = [
  ['اعتبارسنجی محتوا (strict)', 'node', ['scripts/build-content.mjs', '--strict'], { KY_TODAY: '2026-11-23' }],
  ['اعتبارسنجی داده‌ها', 'node', ['scripts/validate-data.mjs']],
  ['ساخت www + ES-check + CSS lint', 'node', ['scripts/build-www.mjs']],
  ['تست‌های رابط (Playwright)', 'node', ['tests/ui.test.mjs']],
  ['بازسازی و مقایسه + بررسی APK', 'node', ['tests/rebuild.test.mjs']],
];
fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });
const report = []; let failed = 0;
for (const [name, cmd, args, env] of steps) {
  process.stdout.write(`\n=== ${name} ===\n`);
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', env: { ...process.env, ...(env || {}) } });
  report.push({ step: name, ok: r.status === 0 }); if (r.status !== 0) { failed++; console.log(`✗ ${name}`); }
}
fs.writeFileSync(path.join(ROOT, 'build', 'test-report.json'), JSON.stringify({ failed, steps: report }, null, 1));
console.log(failed ? `\nشکست: ${failed} مرحله` : '\nهمهٔ مراحل با موفقیت گذشت');
process.exit(failed ? 1 : 0);
