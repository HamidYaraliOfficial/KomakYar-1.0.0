// اعتبارسنجی ساختار محتوای راهنماها. استفاده: node validate-content.mjs <file|dir> [...]
import fs from 'node:fs';
import path from 'node:path';

const CATS = ['firstaid','emergency','war','quake','disaster','infra','mental','vulnerable','travel'];
const URG = ['critical','high','medium','low'];
const AGES = ['all','adult','child','infant'];
const PHASE_KEYS = ['now','next','after'];
const ARTS = ['dch','pressure','recovery','cpr','cpr-infant','choking','burn','fast','uxo','plan','flood','co','fire-exit'];
const CALLS = ['110','115','125','194','121','122'];
const PREFIX = { firstaid:'fa', emergency:'em', war:'wr', quake:'eq', disaster:'ds', infra:'in', mental:'mh', vulnerable:'vu', travel:'tr' };
const fa2en = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const DOSE = /\d+(\.\d+)?\s*(mg|mcg|µg|میلی\s*[‌ ]?گرم|میکروگرم|میلی\s*[‌ ]?لیتر|ml|cc|قرص|آمپول)/i;

function collect(args) {
  const files = [];
  for (const a of args) {
    const st = fs.statSync(a);
    if (st.isDirectory()) for (const f of fs.readdirSync(a).sort()) { if (f.endsWith('.json')) files.push(path.join(a, f)); }
    else files.push(a);
  }
  return files;
}

export function validate(files, { strictRelated = false } = {}) {
  const errors = [], warns = [], all = new Map();
  for (const f of files) {
    let arr;
    try { arr = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { errors.push(`${f}: JSON نامعتبر: ${e.message}`); continue; }
    if (!Array.isArray(arr)) { errors.push(`${f}: باید آرایه باشد`); continue; }
    for (const g of arr) {
      const w = (m, list = errors) => list.push(`${path.basename(f)}#${g && g.id}: ${m}`);
      if (!g || typeof g !== 'object') { errors.push(`${f}: عنصر نامعتبر`); continue; }
      if (typeof g.id !== 'string' || !/^[a-z]{2}-[a-z0-9-]+$/.test(g.id)) { w('id نامعتبر'); continue; }
      if (all.has(g.id)) w('id تکراری');
      all.set(g.id, g);
      if (!CATS.includes(g.cat)) w('cat نامعتبر');
      else if (!g.id.startsWith(PREFIX[g.cat] + '-')) w(`پیشوند id با cat نمی‌خواند (باید ${PREFIX[g.cat]}-)`);
      if (!g.title || typeof g.title !== 'string') w('title ندارد');
      if (!g.titleEn || typeof g.titleEn !== 'string') w('titleEn ندارد');
      if (!g.summary || g.summary.length > 180) w(`summary خالی یا بیش از ۱۸۰ نویسه (${(g.summary||'').length})`);
      if (!URG.includes(g.urgency)) w('urgency نامعتبر');
      if (g.age !== undefined && !AGES.includes(g.age)) w('age نامعتبر');
      if (!Array.isArray(g.keywords) || g.keywords.length < 6 || g.keywords.some(k => typeof k !== 'string' || !k.trim())) w('keywords: حداقل ۶ رشتهٔ غیرخالی');
      if (!Array.isArray(g.phases) || g.phases.length < 1 || g.phases.length > 3) w('phases باید ۱ تا ۳ مورد باشد');
      else {
        const seen = new Set();
        for (const p of g.phases) {
          if (!PHASE_KEYS.includes(p.key)) w(`phase.key نامعتبر: ${p.key}`);
          if (seen.has(p.key)) w(`phase.key تکراری: ${p.key}`); seen.add(p.key);
          if (!p.title) w('phase.title ندارد');
          if (!Array.isArray(p.steps) || p.steps.length < 1 || p.steps.length > 10) w(`phase ${p.key}: steps باید ۱ تا ۱۰ مورد باشد`);
          else for (const s of p.steps) {
            if (typeof s !== 'string' || !s.trim()) w('step خالی');
            else {
              if (s.length > 240) w(`step بلند (${s.length}): ${s.slice(0, 40)}…`, warns);
              if (DOSE.test(fa2en(s))) w(`احتمال دوز/مقدار دارو در step: ${s.slice(0, 50)}…`);
            }
          }
        }
      }
      for (const k of ['signs','dont','callWhen','warnings','related','call']) {
        if (g[k] !== undefined && (!Array.isArray(g[k]) || g[k].some(x => typeof x !== 'string' || !x.trim()))) w(`${k} باید آرایهٔ رشته باشد`);
      }
      for (const k of ['dont','callWhen','warnings','signs']) for (const s of g[k] || []) if (DOSE.test(fa2en(s))) w(`احتمال دوز/مقدار دارو در ${k}: ${s.slice(0, 50)}…`);
      if (['firstaid','emergency'].includes(g.cat)) {
        if (!g.dont || !g.dont.length) w('dont اجباری است');
        if (!g.callWhen || !g.callWhen.length) w('callWhen اجباری است');
      }
      if (g.call && g.call.some(c => !CALLS.includes(c))) w('call نامعتبر');
      if (g.art !== undefined && !ARTS.includes(g.art)) w('art نامعتبر');
      if (!Array.isArray(g.sources) || !g.sources.length) w('sources حداقل یک مورد');
      else for (const s of g.sources) {
        if (!s.org || !s.title) w('source باید org و title داشته باشد');
        if (s.url !== undefined && !/^https:\/\/[^ ]+$/.test(s.url)) w(`source.url نامعتبر: ${s.url}`);
        if (s.year !== undefined && !(Number.isInteger(s.year) && s.year >= 1990 && s.year <= 2026)) w('source.year نامعتبر');
      }
      if (g.region !== undefined && !['general','iran-adapted'].includes(g.region)) w('region نامعتبر');
      if (!g.review || g.review.status !== 'unreviewed' || !g.review.lastReviewed) w('review باید status="unreviewed" و lastReviewed داشته باشد');
      if (/تأیید\s*شده\s*(توسط|ی)\s*(پزشک|متخصص)|approved by|medically reviewed/i.test(JSON.stringify(g))) w('ادعای تأیید پزشکی/تخصصی ممنوع است');
    }
  }
  for (const [id, g] of all) for (const r of g.related || []) if (!all.has(r)) (strictRelated ? errors : warns).push(`${id}: related ناشناس ${r}`);
  return { errors, warns, count: all.size, all };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
  const strict = process.argv.includes('--strict');
  if (!args.length) { console.error('usage: validate-content.mjs <file|dir>... [--strict]'); process.exit(2); }
  const r = validate(collect(args), { strictRelated: strict });
  for (const w of r.warns) console.log('هشدار:', w);
  for (const e of r.errors) console.log('خطا:', e);
  console.log(`راهنما: ${r.count} | خطا: ${r.errors.length} | هشدار: ${r.warns.length}`);
  process.exit(r.errors.length ? 1 : 0);
}
