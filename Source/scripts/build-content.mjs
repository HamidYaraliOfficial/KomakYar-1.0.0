#!/usr/bin/env node
// Expands the compact authoring files in content/src/*.mjs into the full guide JSON in content/guides/*.json and validates them.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import SRC from '../content/sources.mjs';
import { validate } from './validate-content.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', 'content');
const TODAY = process.env.KY_TODAY || '2026-11-23'; // fixed content date => reproducible builds
const split = (s, re) => (Array.isArray(s) ? s : String(s || '').split(re).map(x => x.trim()).filter(Boolean));
const PH = { now: 'اقدامات فوری', next: 'اقدامات بعدی', after: 'پس از بحران' };
const NOTE = 'تهیه‌شده از منابع نام‌برده؛ بازبینی پزشکی یا تخصصی انجام نشده است و این متن جایگزین آموزش حضوری و نظر متخصص نیست.';

export function expand(g) {
  const phases = [];
  for (const k of ['now', 'next', 'after']) if (g[k] && g[k].length) phases.push({ key: k, title: g[k + 'T'] || PH[k], steps: g[k] });
  const sources = split(g.src, /\s+/).map(id => { const s = SRC[id]; if (!s) throw new Error(`${g.id}: منبع ناشناس ${id}`); const o = { org: s.org, title: s.title }; if (s.url) o.url = s.url; if (s.year) o.year = s.year; o.v = s.v; return o; });
  const out = { id: g.id, cat: g.cat, title: g.t, titleEn: g.e, summary: g.s, urgency: g.u, age: g.age || 'all', keywords: split(g.k, /[،,]/), phases };
  if (g.signs) out.signs = g.signs;
  if (g.dont) out.dont = g.dont;
  if (g.cw) out.callWhen = g.cw;
  if (g.call) out.call = split(g.call, /\s+/);
  if (g.w) out.warnings = g.w;
  if (g.rel) out.related = split(g.rel, /\s+/);
  if (g.art) out.art = g.art;
  out.sources = sources;
  out.region = g.region || 'general';
  out.review = { status: 'unreviewed', lastReviewed: TODAY, note: g.note || NOTE };
  return out;
}

const srcDir = path.join(root, 'src'), outDir = path.join(root, 'guides');
fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.json')) fs.rmSync(path.join(outDir, f));
const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.mjs')).sort();
for (const f of files) {
  const mod = (await import(pathToFileURL(path.join(srcDir, f)).href)).default;
  fs.writeFileSync(path.join(outDir, f.replace(/\.mjs$/, '.json')), JSON.stringify(mod.map(expand), null, 1));
}
const strict = process.argv.includes('--strict');
const r = validate(files.map(f => path.join(outDir, f.replace(/\.mjs$/, '.json'))), { strictRelated: strict });
for (const w of r.warns) console.log('هشدار:', w);
for (const e of r.errors) console.log('خطا:', e);
console.log(`راهنما: ${r.count} | خطا: ${r.errors.length} | هشدار: ${r.warns.length}`);
process.exit(r.errors.length ? 1 : 0);
