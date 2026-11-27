#!/usr/bin/env node
// Verifies a built APK: signature schemes, certificate owner (must not be Android Debug), zipalign, manifest (no debuggable, no permissions), version.
// Usage: node scripts/verify-apk.mjs <apk> [--expect-version 1.0.0]
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, ensureTools, run, apkSchemes, zipEntries } from './lib-apk.mjs';

const apk = process.argv[2];
if (!apk) { console.error('usage: verify-apk.mjs <apk>'); process.exit(2); }
const ev = process.argv.includes('--expect-version') ? process.argv[process.argv.indexOf('--expect-version') + 1] : null;
const tools = ensureTools();
const problems = [], notes = [];
const sch = apkSchemes(apk);
notes.push('signature schemes: ' + JSON.stringify(sch));
if (!sch.v1) problems.push('no v1 signature');
if (!sch.v2) problems.push('no v2 signature');
if (!sch.v3) problems.push('no v3 signature');

const ver = run('java', ['-jar', tools['uber-apk-signer'], '-a', apk, '-y', '--verbose'], { allowFail: true });
notes.push('uber-apk-signer verify:\n' + ver.out.split('\n').filter(l => /verified|signer|SHA|zipalign|v1|v2|v3|Subject|DN|error|WARNING/i.test(l)).join('\n'));
if (/Android Debug/i.test(ver.out)) problems.push('certificate is the Android Debug certificate');
if (!/zipalign\s*:?\s*(verified|true)|VERIFIED|zipalign verified/i.test(ver.out) && /zipalign/i.test(ver.out) && /not\s+(aligned|verified)|invalid/i.test(ver.out)) problems.push('zipalign check failed');
if (ver.status !== 0) problems.push('uber-apk-signer verification exit code ' + ver.status);

const tmp = path.join(ROOT, 'build', 'verify-decoded');
fs.rmSync(tmp, { recursive: true, force: true });
run('java', ['-jar', tools.apktool, 'd', '-s', '-f', apk, '-o', tmp]);
const man = fs.readFileSync(path.join(tmp, 'AndroidManifest.xml'), 'utf8');
const yml = fs.readFileSync(path.join(tmp, 'apktool.yml'), 'utf8');
if (/android:debuggable="true"/.test(man)) problems.push('debuggable=true');
const perms = [...man.matchAll(/<uses-permission[^>]*android:name="([^"]+)"/g)].map(m => m[1]);
if (perms.length) problems.push('permissions present: ' + perms.join(', ')); else notes.push('permissions: none');
for (const [k, re] of [['allowBackup=false', /allowBackup="false"/], ['usesCleartextTraffic=false', /usesCleartextTraffic="false"/], ['supportsRtl=true', /supportsRtl="true"/], ['hardwareAccelerated=true', /hardwareAccelerated="true"/]])
  if (!re.test(man)) problems.push('manifest missing ' + k);
const vc = (yml.match(/versionCode:\s*'?(\d+)/) || [])[1], vn = (yml.match(/versionName:\s*(\S+)/) || [])[1];
const mn = (yml.match(/minSdkVersion:\s*'?(\d+)/) || [])[1], tg = (yml.match(/targetSdkVersion:\s*'?(\d+)/) || [])[1];
notes.push(`versionName ${vn} versionCode ${vc} minSdk ${mn} targetSdk ${tg}`);
if (mn !== '24' || tg !== '34') problems.push('sdk levels not 24/34');
if (ev) { const [a, b, c] = ev.split('.').map(Number); if (vn !== ev || Number(vc) !== a * 10000 + b * 100 + c) problems.push('version mismatch'); }
const listing = zipEntries(apk);
if (/\.so\b/.test(listing)) problems.push('native libraries present');
const arsc = listing.split('\n').find(l => /resources\.arsc/.test(l)) || '';
if (arsc && !/Stored/.test(arsc)) problems.push('resources.arsc is compressed (must be stored for targetSdk >= 30)');
console.log(notes.join('\n'));
if (problems.length) { console.log('\nPROBLEMS:\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('\nAPK verification PASSED');
