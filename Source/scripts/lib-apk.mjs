// Shared helpers for build-apk.mjs / verify-apk.mjs (no third-party dependencies).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TOOLS = process.env.KY_TOOLS_DIR || path.join(ROOT, 'tools');
export const TOOL_SPECS = [
  { file: 'apktool_2.11.1.jar',
    url: 'https://github.com/iBotPeaches/Apktool/releases/download/v2.11.1/apktool_2.11.1.jar',
    sha256: '56d59c524fc764263ba8d345754d8daf55b1887818b15cd3b594f555d249e2db' },
  { file: 'uber-apk-signer-1.3.0.jar',
    url: 'https://github.com/patrickfav/uber-apk-signer/releases/download/v1.3.0/uber-apk-signer-1.3.0.jar',
    sha256: 'e1299fd6fcf4da527dd53735b56127e8ea922a321128123b9c32d619bba1d835' },
];
const CLEAN_ENV = { ...process.env, JAVA_TOOL_OPTIONS: process.env.JAVA_TOOL_OPTIONS || '', _JAVA_OPTIONS: '' };
// keep the proxy/truststore options if the environment needs them (they only add "Picked up" noise on stderr)
const JENV = { ...process.env };

export const sha256File = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

export function ensureTools() {
  fs.mkdirSync(TOOLS, { recursive: true });
  for (const t of TOOL_SPECS) {
    const f = path.join(TOOLS, t.file);
    if (!fs.existsSync(f)) {
      console.log('downloading', t.file);
      execFileSync('curl', ['-fL', '--retry', '3', '-o', f, t.url], { stdio: 'inherit' });
    }
    const h = sha256File(f);
    if (h !== t.sha256) { fs.rmSync(f); throw new Error(`SHA-256 mismatch for ${t.file}: ${h}`); }
  }
  return Object.fromEntries(TOOL_SPECS.map(t => [t.file.split(/[-_]\d/)[0], path.join(TOOLS, t.file)]));
}

export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', env: opts.env || JENV, cwd: opts.cwd, maxBuffer: 1 << 28 });
  const text = (r.stdout || '') + (r.stderr || '');
  const clean = text.split('\n').filter(l => !/^Picked up /.test(l)).join('\n');
  if (r.status !== 0 && !opts.allowFail) throw new Error(`${cmd} ${args[0] || ''} failed (${r.status}):\n${clean.slice(-4000)}`);
  return { status: r.status, out: clean };
}

export function readProps(f) {
  const o = {};
  for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Za-z0-9_.]+)\s*=\s*(.*)$/); if (m) o[m[1]] = m[2];
  }
  return o;
}

/** Locate keystore config: env vars first, else keystore.properties (KY_KEYSTORE_PROPS, ../Keystore, ./keystore.properties). */
export function loadKeystore() {
  if (process.env.KY_KEYSTORE) {
    return { file: process.env.KY_KEYSTORE, alias: process.env.KY_KEY_ALIAS, storePw: process.env.KY_KEYSTORE_PASSWORD, keyPw: process.env.KY_KEY_PASSWORD || process.env.KY_KEYSTORE_PASSWORD };
  }
  const cands = [process.env.KY_KEYSTORE_PROPS, path.join(ROOT, '..', 'Keystore', 'keystore.properties'), path.join(ROOT, 'keystore.properties')].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) {
    const p = readProps(c);
    return { file: path.resolve(path.dirname(c), p.storeFile), alias: p.keyAlias, storePw: p.storePassword, keyPw: p.keyPassword || p.storePassword };
  }
  throw new Error('No release keystore configured. Run scripts/make-keystore.sh <dir> (or set KY_KEYSTORE/KY_KEYSTORE_PASSWORD/KY_KEY_ALIAS/KY_KEY_PASSWORD). The build refuses to fall back to a debug key.');
}

export function certInfo(ks) {
  const env = { ...JENV, KY_PW_TMP: ks.storePw };
  const { out } = run('keytool', ['-list', '-v', '-keystore', ks.file, '-alias', ks.alias, '-storepass:env', 'KY_PW_TMP'], { env });
  const owner = (out.match(/Owner:\s*(.*)/) || [])[1] || '';
  const sha256 = ((out.match(/SHA256:\s*([0-9A-F:]+)/i) || [])[1] || '').replace(/:/g, '').toLowerCase();
  const until = (out.match(/Valid from:.*until:\s*(.*)/) || [])[1] || '';
  const algo = (out.match(/Signature algorithm name:\s*(.*)/) || [])[1] || '';
  const keysize = (out.match(/Subject Public Key Algorithm:\s*(.*)/) || [])[1] || '';
  return { owner: owner.trim(), sha256, until: until.trim(), algo: algo.trim(), key: keysize.trim() };
}

/** Parse the APK Signing Block and return the list of scheme ids present (independent of uber-apk-signer). */
export function apkSchemes(apkPath) {
  const b = fs.readFileSync(apkPath);
  let eocd = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) if (b.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a zip');
  const cdOff = b.readUInt32LE(eocd + 16);
  const out = { v1: false, v2: false, v3: false, v31: false };
  // v1: META-INF/*.SF + *.RSA in the zip
  const s = b.toString('latin1');
  out.v1 = /META-INF\/[^\/\0]+\.SF/.test(s) && /META-INF\/[^\/\0]+\.(RSA|DSA|EC)/.test(s);
  if (b.slice(cdOff - 16, cdOff).toString('latin1') !== 'APK Sig Block 42') return out;
  const blkSize = Number(b.readBigUInt64LE(cdOff - 24));
  let p = cdOff - blkSize - 8 + 8;           // first pair
  const end = cdOff - 24;
  while (p < end) {
    const len = Number(b.readBigUInt64LE(p)); const id = b.readUInt32LE(p + 8);
    if (id === 0x7109871a) out.v2 = true; if (id === 0xf05368c0) out.v3 = true; if (id === 0x1b93ad61) out.v31 = true;
    p += 8 + len;
  }
  return out;
}

export function zipEntries(apkPath) {
  const r = run('unzip', ['-v', apkPath]); return r.out;
}
