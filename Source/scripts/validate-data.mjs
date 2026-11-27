// Cross-reference checks for the non-guide data files (bag, numbers, checklists, quizzes, daily).
import fs from 'node:fs';
import path from 'node:path';
import SRC from '../content/sources.mjs';

export function loadData(root) {
  const rd = (f) => JSON.parse(fs.readFileSync(path.join(root, 'content', 'data', f), 'utf8'));
  return { bag: rd('bag.json'), numbers: rd('numbers.json'), checklists: rd('checklists.json'), quizzes: rd('quizzes.json'), daily: rd('daily.json') };
}
export function validateData(guides, data) {
  const errs = [], ids = new Set(guides.map(g => g.id));
  const need = (ok, msg) => { if (!ok) errs.push(msg); };
  const srcOk = (s, where) => String(s || '').split(/\s+/).filter(Boolean).forEach(x => need(SRC[x], `${where}: منبع ناشناس ${x}`));
  const textBan = /(\d+|[۰-۹]+)\s*(میلی‌?گرم|میلی‌?لیتر|mg|ml)\b/i;
  // bag
  const gset = new Set(data.bag.groups.map(g => g.id)), bids = new Set();
  for (const it of data.bag.items) {
    need(gset.has(it.g), `bag ${it.id}: گروه ناشناس`); need(!bids.has(it.id), `bag: id تکراری ${it.id}`); bids.add(it.id);
    need(['perPersonDay', 'perPerson', 'perFamily', 'usual', 'enough'].includes(it.mode), `bag ${it.id}: mode نامعتبر`);
    if (['perPersonDay', 'perPerson', 'perFamily'].includes(it.mode)) need(typeof it.n === 'number' && it.n > 0, `bag ${it.id}: n لازم است`);
    need(typeof it.wt === 'number', `bag ${it.id}: وزن لازم است`); srcOk(it.src, `bag ${it.id}`);
    need(!textBan.test((it.t || '') + (it.basis || '')), `bag ${it.id}: دوز/مقدار دارویی مجاز نیست`);
    if (it.mode === 'perPersonDay') need(it.basis && it.src, `bag ${it.id}: مقدار روزانه باید مبنا و منبع داشته باشد`);
  }
  // numbers: only 110/115/125 active; 112 inactive
  for (const n of data.numbers.numbers) {
    if (n.id === '112') need(n.status === 'inactive', 'شمارهٔ ۱۱۲ باید غیرفعال بماند');
    if (['110', '115', '125'].includes(n.id)) need(n.status === 'active', `شمارهٔ ${n.id} باید فعال باشد`);
    if (['194', '121', '122'].includes(n.id)) need(n.status === 'limited', `شمارهٔ ${n.id} باید «تأیید محدود» باشد`);
  }
  // checklists
  const cids = new Set();
  for (const l of data.checklists.lists) {
    need(!cids.has(l.id), `checklist: id تکراری ${l.id}`); cids.add(l.id); need(l.items.length >= 3, `checklist ${l.id}: کم‌تر از ۳ مورد`); srcOk(l.src, `checklist ${l.id}`);
    String(l.rel || '').split(/\s+/).filter(Boolean).forEach(r => need(ids.has(r), `checklist ${l.id}: related ناشناس ${r}`));
    for (const t of l.items) need(!textBan.test(t), `checklist ${l.id}: دوز دارویی مجاز نیست`);
  }
  // quizzes
  const qids = new Set();
  const chkQ = (Q, where) => {
    need(Array.isArray(Q.o) && Q.o.length >= 3 && Q.o.length <= 5, `${where}: تعداد گزینه‌ها`); need(Number.isInteger(Q.a) && Q.a >= 0 && Q.a < Q.o.length, `${where}: پاسخ نامعتبر`);
    need(new Set(Q.o).size === Q.o.length, `${where}: گزینهٔ تکراری`); need(Q.why && Q.why.length > 8, `${where}: توضیح لازم است`);
    if (Q.ref) need(ids.has(Q.ref), `${where}: ref ناشناس ${Q.ref}`); srcOk(Q.src, where);
  };
  for (const z of data.quizzes.quizzes) { need(!qids.has(z.id), `quiz تکراری ${z.id}`); qids.add(z.id); for (const Q of z.questions) { need(!qids.has(Q.id), `question تکراری ${Q.id}`); qids.add(Q.id); chkQ(Q, `quiz ${z.id}/${Q.id}`); } }
  for (const s of data.quizzes.scenarios) { need(!qids.has(s.id), `scenario تکراری ${s.id}`); qids.add(s.id); if (s.rel) need(ids.has(s.rel), `scenario ${s.id}: rel ناشناس`); s.steps.forEach((S, i) => chkQ(S, `scenario ${s.id}/${i}`)); }
  // daily
  data.daily.days.forEach((d, i) => { need(d.d === i + 1, `daily: ترتیب روز ${i + 1}`); need(ids.has(d.ref), `daily ${d.d}: ref ناشناس ${d.ref}`); });
  return errs;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const dir = path.join(root, 'content', 'guides');
  const guides = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const errs = validateData(guides, loadData(root));
  errs.forEach(e => console.log('خطا:', e)); console.log(`داده‌ها: خطا ${errs.length}`); process.exit(errs.length ? 1 : 0);
}
