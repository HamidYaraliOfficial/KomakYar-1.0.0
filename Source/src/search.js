// Offline Persian search: normalisation, synonyms, weights, prefix/substring/fuzzy (edit distance <= 1).
import { norm, tokens } from './lib.js';

const SYN = [
  ['زلزله', 'زمین لرزه', 'زمینلرزه', 'لرزش', 'پسلرزه'],
  ['خونریزی', 'خون', 'خون ریزی', 'بریدگی'],
  ['قلب', 'حمله قلبی', 'سکته قلبی', 'درد قفسه', 'نارسایی'],
  ['سکته', 'سکته مغزی', 'فلج', 'کجی صورت'],
  ['خفگی', 'گرفتگی گلو', 'گیر کردن غذا', 'خفه'],
  ['برق گرفتگی', 'برقگرفتگی', 'برق زدگی', 'شوک برقی'],
  ['سوختگی', 'سوختن', 'آب جوش', 'داغ'],
  ['مسمومیت', 'مسموم', 'سم', 'قرص'],
  ['مونوکسید', 'co', 'گاز مونوکسید', 'منقل', 'بخاری'],
  ['غرق', 'غرق شدگی', 'استخر', 'دریا'],
  ['جنگ', 'بمباران', 'حمله', 'موشک', 'آژیر', 'انفجار'],
  ['آتش', 'آتش سوزی', 'حریق', 'دود'],
  ['سیل', 'آب گرفتگی', 'طغیان'],
  ['نفس', 'تنگی نفس', 'نفس تنگی', 'تنفس', 'آسم'],
  ['بیهوش', 'بیهوشی', 'غش', 'از حال رفتن'],
  ['تشنج', 'صرع', 'غش کردن'],
  ['شکستگی', 'شکسته', 'استخوان'],
  ['مار', 'مارگزیدگی', 'مار گزیده', 'عقرب', 'گزیدگی'],
  ['گرما', 'گرمازدگی', 'آفتاب زدگی', 'گرمازده'],
  ['سرما', 'سرمازدگی', 'یخ زدگی', 'هیپوترمی'],
  ['قند', 'دیابت', 'افت قند'],
  ['آلرژی', 'حساسیت', 'آنافیلاکسی', 'کهیر'],
  ['گاز', 'نشت گاز', 'بوی گاز'],
  ['برق', 'قطع برق', 'خاموشی'],
  ['آب', 'قطع آب', 'آب آشامیدنی'],
  ['ترس', 'اضطراب', 'استرس', 'وحشت'],
  ['کودک', 'بچه', 'طفل'],
  ['نوزاد', 'شیرخوار', 'بچه کوچک'],
  ['سالمند', 'پیر', 'مسن'],
  ['کیف', 'کیف اضطراری', 'کوله'],
];
const SYNMAP = {};
SYN.forEach((g) => { const ns = g.map((x) => norm(x)); ns.forEach((x) => { SYNMAP[x] = (SYNMAP[x] || []).concat(ns.filter((y) => y !== x)); }); });

function ed1(a, b) { // true if edit distance <= 1
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0, j = 0, e = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++e > 1) return false;
    if (la === lb) { if (i + 1 < la && a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; } else { i++; j++; } } // substitution / transposition
    else if (la > lb) i++; else j++;
  }
  return e + (la - i) + (lb - j) <= 1;
}

export function buildIndex(guides, catNames) {
  return guides.map((g) => {
    const steps = []; g.phases.forEach((p) => p.steps.forEach((s) => steps.push(s)));
    const f = {
      title: g.title, en: g.titleEn || '', kw: (g.keywords || []).join(' '), sum: g.summary || '',
      signs: (g.signs || []).join(' '), body: steps.join(' '), cat: catNames[g.cat] || '',
    };
    const o = { g, f: {}, t: {} };
    for (const k in f) { o.f[k] = norm(f[k]); const set = {}; tokens(f[k]).forEach((t) => { set[t] = 1; }); o.t[k] = Object.keys(set); }
    return o;
  });
}
const W = { title: 6, kw: 4, en: 2, sum: 2, signs: 2, cat: 1, body: 1 };

function tokenScore(q, list) { // best match score of token q in a token list
  let best = 0;
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    if (t === q) return 1;
    if (q.length >= 2 && t.indexOf(q) === 0) best = Math.max(best, 0.75);
    else if (q.length >= 3 && t.indexOf(q) > 0) best = Math.max(best, 0.5);
    else if (q.length >= 4 && best < 0.4 && ed1(q, t)) best = 0.4;
  }
  return best;
}

export function search(index, query, cat, age) {
  const qn = norm(query);
  if (!qn) return [];
  const qt = tokens(query).filter((t) => t.length > 0);
  const groups = qt.map((t) => [t].concat(SYNMAP[t] || []));
  const phraseExtra = (SYNMAP[qn] || []);
  const out = [];
  for (let n = 0; n < index.length; n++) {
    const d = index[n];
    if (cat && d.g.cat !== cat) continue;
    if (age && age !== 'all' && d.g.age !== 'all' && d.g.age !== age) continue;
    let score = 0, matched = 0;
    for (let gi = 0; gi < groups.length; gi++) {
      let gbest = 0;
      for (const k in W) {
        for (let si = 0; si < groups[gi].length; si++) {
          const syn = groups[gi][si];
          const parts = syn.split(' ');
          let s = 0;
          if (parts.length > 1) { if (d.f[k].indexOf(syn) >= 0) s = 0.9; } else s = tokenScore(syn, d.t[k]);
          if (si > 0) s *= 0.7; // synonyms weigh less
          gbest = Math.max(gbest, s * W[k]);
        }
      }
      if (gbest > 0) matched++;
      score += gbest;
    }
    if (!matched) continue;
    if (matched < groups.length) score *= 0.5 * (matched / groups.length); // partial token match penalised
    if (d.f.title.indexOf(qn) >= 0) score += 8;
    else if (d.f.kw.indexOf(qn) >= 0) score += 4;
    else for (let i = 0; i < phraseExtra.length; i++) if (d.f.title.indexOf(phraseExtra[i]) >= 0 || d.f.kw.indexOf(phraseExtra[i]) >= 0) { score += 3; break; }
    if (d.g.urgency === 'critical') score *= 1.1;
    out.push({ g: d.g, score });
  }
  out.sort((a, b) => b.score - a.score);
  return out;
}
