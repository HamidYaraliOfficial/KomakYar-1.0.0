#!/usr/bin/env node
// Offline APK build WITHOUT the Android SDK: web payload -> apktool WebView shell -> zipalign -> v1+v2+v3 signature.
// Requires: Node 18+, JDK 11+, a release keystore (scripts/make-keystore.sh). Refuses debug keys.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, ensureTools, run, loadKeystore, certInfo, apkSchemes, sha256File } from './lib-apk.mjs';

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const [maj, min, pat] = pkg.version.split('.').map(Number);
const versionCode = maj * 10000 + min * 100 + pat;
const outDir = path.resolve(process.env.KY_APK_OUT || path.join(ROOT, 'build', 'apk-out'));
const work = path.join(ROOT, 'build', 'apk-work');
const www = path.join(ROOT, 'dist', 'www');
if (!fs.existsSync(path.join(www, 'index.html'))) throw new Error('dist/www missing - run "npm run build:www" first');

const tools = ensureTools();
const ks = loadKeystore();
if (!fs.existsSync(ks.file)) throw new Error('keystore file not found: ' + ks.file);
const cert = certInfo(ks);
if (/Android Debug/i.test(cert.owner) || /androiddebugkey/i.test(ks.alias || '')) throw new Error('refusing to sign with a debug key: ' + cert.owner);
if (!/Hamid Yarali/.test(cert.owner)) console.warn('warning: certificate owner is not the expected developer:', cert.owner);
console.log('signing certificate:', cert.owner, '\nSHA-256:', cert.sha256);

fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });
const shell = path.join(work, 'shell');
fs.cpSync(path.join(ROOT, 'android', 'apktool-shell'), shell, { recursive: true });
let yml = fs.readFileSync(path.join(shell, 'apktool.yml'), 'utf8');
yml = yml.replace(/versionCode: '?\d+'?/, `versionCode: '${versionCode}'`).replace(/versionName: .*/, `versionName: ${pkg.version}`);
fs.writeFileSync(path.join(shell, 'apktool.yml'), yml);
fs.cpSync(www, path.join(shell, 'assets', 'www'), { recursive: true });

const unsigned = path.join(work, 'unsigned.apk');
run('java', ['-jar', tools.apktool, 'b', shell, '-o', unsigned]);
console.log('apktool build ok');

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
const sign = run('java', ['-jar', tools['uber-apk-signer'], '-a', unsigned, '--ks', ks.file, '--ksAlias', ks.alias,
  '--ksPass', ks.storePw, '--ksKeyPass', ks.keyPw, '-o', outDir, '--allowResign', '--verifySha256', cert.sha256]);
const signed = fs.readdirSync(outDir).find(f => f.endsWith('-aligned-signed.apk'));
if (!signed) throw new Error('signer produced no apk:\n' + sign.out);
const final = path.join(outDir, `komakyar-${pkg.version}-release.apk`);
fs.renameSync(path.join(outDir, signed), final);
for (const f of fs.readdirSync(outDir)) if (f !== path.basename(final)) fs.rmSync(path.join(outDir, f), { recursive: true, force: true });

const sch = apkSchemes(final);
if (!sch.v2) throw new Error('build FAILED: APK has no v2 signature');
fs.writeFileSync(final + '.sha256', `${sha256File(final)}  ${path.basename(final)}\n`);
console.log(`OK ${final}\nversionName ${pkg.version} versionCode ${versionCode}\nschemes`, JSON.stringify(sch));
