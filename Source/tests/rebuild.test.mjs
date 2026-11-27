// Rebuild-from-source comparison: build the web payload (and APK, when a keystore is present) twice and compare.
// Byte-identical APKs are NOT expected (apktool stamps zip entry times); entry names/sizes/CRC-32 must be identical.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, check, results } from './helpers.mjs';

const sh = (cmd, args, env) => { const r = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } }); return { ok: r.status === 0, out: (r.stdout || '') + (r.stderr || '') }; };
const info = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'dist', 'www', 'build-info.json'), 'utf8')).files.map((f) => f.file + ':' + f.sha256).join('\n');
const entries = (apk) => sh('unzip', ['-v', apk]).out.split('\n').filter((l) => /^\s*\d+\s+\S+\s+\d+\s+-?\d+%\s+\S+\s+\S+\s+[0-9a-f]{8}\s/.test(l)).map((l) => { const p = l.trim().split(/\s+/); return p[p.length - 1] + ':' + p[0] + ':' + p[6]; }).sort().join('\n');

console.log('\n[R] بازسازی از روی منبع و مقایسه');
const a = sh('node', ['scripts/build-www.mjs']); check('ساخت اول www موفق', a.ok, a.out.slice(-300)); const h1 = info();
const b = sh('node', ['scripts/build-www.mjs']); check('ساخت دوم www موفق', b.ok, b.out.slice(-300)); const h2 = info();
check('خروجی www دو ساخت دقیقاً یکسان است (SHA-256 همهٔ فایل‌ها)', h1 === h2 && h1.length > 100);
const ksDir = path.resolve(ROOT, '..', 'Keystore');
if (process.env.KY_KEYSTORE || fs.existsSync(path.join(ksDir, 'keystore.properties')) || fs.existsSync(path.join(ROOT, 'keystore.properties'))) {
  const out = path.join(ROOT, 'build', 'apk-out'); const apk = path.join(out, 'komakyar-1.0.0-release.apk');
  const r1 = sh('node', ['scripts/build-apk.mjs']); check('ساخت اول APK موفق', r1.ok, r1.out.slice(-400)); const e1 = entries(apk);
  const r2 = sh('node', ['scripts/build-apk.mjs']); check('ساخت دوم APK موفق', r2.ok, r2.out.slice(-400)); const e2 = entries(apk);
  check('محتوای APK دو ساخت یکسان است (نام، اندازه و CRC همهٔ ورودی‌ها)', e1 === e2 && e1.split('\n').length > 10, 'تفاوت یا فهرست خالی');
  const v = sh('node', ['scripts/verify-apk.mjs', apk, '--expect-version', '1.0.0']); check('verify-apk: امضا v1+v2+v3، بدون مجوز، بدون debuggable، نسخه ۱٫۰٫۰', v.ok && /PASSED/.test(v.out), v.out.slice(-500));
} else console.log('  - کلید انتشار پیدا نشد؛ مقایسهٔ APK رد شد (فقط www مقایسه شد)');
const failed = results.filter((r) => !r.ok);
console.log(`\nRebuild: ${results.length - failed.length}/${results.length} موفق`);
process.exit(failed.length ? 1 : 0);
