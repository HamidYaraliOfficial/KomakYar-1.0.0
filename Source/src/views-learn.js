import { h, fa, store, toast, dayKey, openModal } from './lib.js';
import { G, D } from './data.js';
import { a, secHead, ic, emptyState, disclaimer, list } from './ui.js';
import { ART } from './art.js';
import { go } from './router.js';
import { artBlock } from './ui.js';

const LV = [[0, 'مبتدی'], [100, 'آشنا'], [300, 'آماده'], [600, 'مربی آمادگی']];
const lvl = (xp) => { let i = 0; LV.forEach((l, n) => { if (xp >= l[0]) i = n; }); return { i, name: LV[i][1], next: LV[i + 1] ? LV[i + 1][0] : null }; };
const BADGES = { first: ['اولین آزمون', 'نخستین آزمون را تمام کردید.'], perfect: ['نمرهٔ کامل', 'در یک آزمون همهٔ پاسخ‌ها درست بود.'], scenario: ['سناریو', 'یک سناریوی شبیه‌سازی‌شده را تمام کردید.'], streak3: ['سه روز پیاپی', 'سه روز پشت‌سرهم کار روزانه را انجام دادید.'], daily14: ['۱۴ روز آمادگی', 'برنامهٔ ۱۴ روزه را کامل کردید.'], allq: ['همهٔ آزمون‌ها', 'همهٔ آزمون‌ها را دست‌کم یک‌بار تمام کردید.'] };
const LS = () => Object.assign({ xp: 0, best: {}, badges: [], streak: { last: '', n: 0 }, daily: { done: [] }, sc: {} }, store.get('learn', {}));
const saveL = (l) => store.set('learn', l);
function award(l, id) { if (l.badges.indexOf(id) < 0) { l.badges.push(id); toast('نشان تازه: ' + BADGES[id][0], 3500); } }
function shuffle(arr) { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = x[i]; x[i] = x[j]; x[j] = t; } return x; }

export function learnHub() {
  const l = LS(), L = lvl(l.xp);
  const root = h('div', null, h('h1', { class: 'pt', text: 'آموزش و آزمون' }),
    h('div', { class: 'card lvl' }, h('div', { class: 'lv-n', text: 'سطح: ' + L.name }), h('div', { text: fa(l.xp) + ' امتیاز' + (L.next ? ' — تا سطح بعد: ' + fa(L.next - l.xp) : '') }),
      h('span', { class: 'prog' }, h('span', { class: 'pb', st: { width: (L.next ? Math.min(100, Math.round((l.xp - LV[L.i][0]) * 100 / (L.next - LV[L.i][0]))) : 100) + '%' } }))),
    h('p', { class: 'muted small', text: 'امتیاز و نشان فقط برای انگیزهٔ یادگیری است. هیچ پاداشی به انجام کار خطرناک در شرایط واقعی وابسته نیست و آموزش حضوری را جایگزین نمی‌کند.' }));
  root.appendChild(secHead('برنامهٔ روزانه'));
  root.appendChild(a('/daily', 'item', [h('div', { class: 'item-main' }, h('div', { class: 'item-t', text: 'برنامهٔ ۱۴ روزهٔ آمادگی' }), h('div', { class: 'item-s', text: fa(l.daily.done.length) + ' از ' + fa((D.daily.days || []).length) + ' روز انجام شده | رکورد پیاپی: ' + fa(l.streak.n) + ' روز' }))]));
  root.appendChild(secHead('آزمون‌ها'));
  const ql = h('div', { class: 'list' });
  D.quizzes.quizzes.forEach((q) => { const b = l.best[q.id]; ql.appendChild(a('/quiz/' + q.id, 'item', [h('div', { class: 'item-main' }, h('div', { class: 'item-t', text: q.title }), h('div', { class: 'item-s', text: fa(q.questions.length) + ' پرسش' + (b != null ? ' | بهترین: ' + fa(b) + ' از ' + fa(q.questions.length) : '') }))])); });
  root.appendChild(ql);
  root.appendChild(secHead('سناریوهای شبیه‌سازی‌شده'));
  const sl = h('div', { class: 'list' });
  D.quizzes.scenarios.forEach((s) => sl.appendChild(a('/scenario/' + s.id, 'item', [h('div', { class: 'item-main' }, h('div', { class: 'item-t', text: s.title }), h('div', { class: 'item-s', text: s.intro }))])));
  root.appendChild(sl);
  root.appendChild(secHead('آموزش تصویری'));
  root.appendChild(a('/art', 'item', [h('div', { class: 'item-main' }, h('div', { class: 'item-t', text: 'تصویرهای آموزشی' }), h('div', { class: 'item-s', text: 'نقشه‌های ساده برای فشار روی زخم، CPR، پناه‌گیری و…' }))]));
  root.appendChild(secHead('نشان‌ها'));
  const bw = h('div', { class: 'badges' });
  Object.keys(BADGES).forEach((k) => bw.appendChild(h('div', { class: 'bdg' + (l.badges.indexOf(k) >= 0 ? ' on' : ''), title: BADGES[k][1] }, h('strong', { text: BADGES[k][0] }), h('span', { class: 'small', text: BADGES[k][1] }))));
  root.appendChild(bw); root.appendChild(disclaimer()); return root;
}

export function quizView(id) {
  const q = D.quizzes.quizzes.filter((x) => x.id === id)[0]; if (!q) return h('p', { text: 'آزمون پیدا نشد.' });
  const root = h('div'); let order = shuffle(q.questions), i = 0, score = 0;
  function ask() {
    root.textContent = '';
    if (i >= order.length) return finish();
    const Q = order[i];
    const opts = shuffle(Q.o.map((t, n) => ({ t, ok: n === Q.a })));
    root.appendChild(h('h1', { class: 'pt', text: q.title }));
    root.appendChild(h('p', { class: 'muted small', text: 'پرسش ' + fa(i + 1) + ' از ' + fa(order.length) }));
    root.appendChild(h('span', { class: 'prog' }, h('span', { class: 'pb', st: { width: Math.round(i * 100 / order.length) + '%' } })));
    root.appendChild(h('h2', { class: 'qq', text: Q.q }));
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' }), ol = h('div', { class: 'opts', role: 'group' });
    opts.forEach((o) => { const b = h('button', { type: 'button', class: 'opt', text: o.t }); b.addEventListener('click', () => {
      if (ol.getAttribute('data-done')) return; ol.setAttribute('data-done', '1');
      Array.prototype.forEach.call(ol.children, (c, n) => { if (opts[n].ok) c.className = 'opt right'; });
      if (o.ok) { score++; b.className = 'opt right'; } else b.className = 'opt wrong';
      fb.appendChild(h('div', { class: 'box ' + (o.ok ? 'ok' : 'warn') }, h('strong', { text: o.ok ? 'درست!' : 'درست نبود.' }), h('p', { text: Q.why }), Q.ref && G[Q.ref] ? a('/guide/' + Q.ref, 'btn small', 'خواندن راهنما: ' + G[Q.ref].title) : null));
      fb.appendChild(h('button', { type: 'button', class: 'btn primary', text: i + 1 < order.length ? 'پرسش بعدی' : 'پایان', onclick: () => { i++; ask(); } }));
    }); ol.appendChild(b); });
    root.appendChild(ol); root.appendChild(fb);
  }
  function finish() {
    const l = LS(), n = order.length; l.xp += score * 10; if (l.best[q.id] == null || score > l.best[q.id]) l.best[q.id] = score;
    award(l, 'first'); if (score === n) award(l, 'perfect'); if (D.quizzes.quizzes.every((z) => l.best[z.id] != null)) award(l, 'allq'); saveL(l);
    root.textContent = '';
    root.appendChild(h('h1', { class: 'pt', text: 'نتیجه' })); root.appendChild(h('div', { class: 'card lvl' }, h('div', { class: 'lv-n', text: fa(score) + ' از ' + fa(n) }), h('div', { text: '+' + fa(score * 10) + ' امتیاز | سطح: ' + lvl(l.xp).name })));
    root.appendChild(h('p', { text: score === n ? 'عالی بود! پیشنهاد می‌کنیم آموزش حضوری کمک‌های اولیه را هم بگذرانید.' : 'پاسخ‌های اشتباه را در راهنمای مربوط مرور کنید و دوباره امتحان کنید.' }));
    root.appendChild(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', text: 'تلاش دوباره', onclick: () => { order = shuffle(q.questions); i = 0; score = 0; ask(); } }), a('/learn', 'btn', 'بازگشت')));
  }
  ask(); return root;
}

export function scenarioView(id) {
  const s = D.quizzes.scenarios.filter((x) => x.id === id)[0]; if (!s) return h('p', { text: 'سناریو پیدا نشد.' });
  const root = h('div'); let i = 0, ok = 0;
  function step() {
    root.textContent = ''; root.appendChild(h('h1', { class: 'pt', text: s.title })); root.appendChild(h('div', { class: 'box info' }, h('p', { text: 'شبیه‌سازی آموزشی: ' + s.intro })));
    if (i >= s.steps.length) {
      const l = LS(); l.xp += ok * 10; award(l, 'scenario'); l.sc[id] = ok; saveL(l);
      root.appendChild(h('div', { class: 'card lvl' }, h('div', { class: 'lv-n', text: fa(ok) + ' از ' + fa(s.steps.length) + ' تصمیم درست' })));
      if (s.rel && G[s.rel]) root.appendChild(a('/guide/' + s.rel, 'btn', 'خواندن راهنمای مرتبط'));
      root.appendChild(h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', text: 'تکرار', onclick: () => { i = 0; ok = 0; step(); } }), a('/learn', 'btn', 'بازگشت'))); return;
    }
    const S = s.steps[i], opts = shuffle(S.o.map((t, n) => ({ t, ok: n === S.a })));
    root.appendChild(h('p', { class: 'muted small', text: 'گام ' + fa(i + 1) + ' از ' + fa(s.steps.length) })); root.appendChild(h('h2', { class: 'qq', text: S.q }));
    const fb = h('div', { class: 'fb', 'aria-live': 'polite' }), ol = h('div', { class: 'opts' });
    opts.forEach((o) => { const b = h('button', { type: 'button', class: 'opt', text: o.t }); b.addEventListener('click', () => { if (ol.getAttribute('data-done')) return; ol.setAttribute('data-done', '1'); Array.prototype.forEach.call(ol.children, (c, n) => { if (opts[n].ok) c.className = 'opt right'; }); if (o.ok) ok++; else b.className = 'opt wrong';
      fb.appendChild(h('div', { class: 'box ' + (o.ok ? 'ok' : 'warn') }, h('strong', { text: o.ok ? 'درست!' : 'درست نبود.' }), h('p', { text: S.why }))); fb.appendChild(h('button', { type: 'button', class: 'btn primary', text: 'ادامه', onclick: () => { i++; step(); } })); }); ol.appendChild(b); });
    root.appendChild(ol); root.appendChild(fb);
  }
  step(); return root;
}

export function dailyView() {
  const days = D.daily.days || [], l = LS(), today = dayKey();
  const next = days.filter((d) => l.daily.done.indexOf(d.d) < 0)[0] || days[0];
  const root = h('div', null, h('h1', { class: 'pt', text: 'برنامهٔ ۱۴ روزهٔ آمادگی' }), h('p', { class: 'muted', text: D.daily.note }));
  const doneToday = l.streak.last === today;
  root.appendChild(h('div', { class: 'card' }, h('div', { class: 'small muted', text: 'کار بعدی — روز ' + fa(next.d) }), h('h2', { text: next.t }), h('p', { text: next.task }),
    G[next.ref] ? a('/guide/' + next.ref, 'btn', 'خواندن راهنمای مرتبط') : null,
    h('button', { class: 'btn primary', type: 'button', text: doneToday && l.daily.done.indexOf(next.d) >= 0 ? 'انجام شد ✓' : 'انجام دادم', onclick: () => {
      const L2 = LS(); if (L2.daily.done.indexOf(next.d) < 0) { L2.daily.done.push(next.d); L2.xp += 5; }
      if (L2.streak.last !== today) { const y = new Date(); y.setDate(y.getDate() - 1); L2.streak.n = L2.streak.last === dayKey(y) ? L2.streak.n + 1 : 1; L2.streak.last = today; }
      if (L2.streak.n >= 3) award(L2, 'streak3'); if (L2.daily.done.length >= days.length) award(L2, 'daily14'); saveL(L2); toast('ثبت شد.'); go('/daily');
    } })));
  root.appendChild(secHead('همهٔ روزها'));
  const ul = h('div', { class: 'list' });
  days.forEach((d) => ul.appendChild(h('div', { class: 'brow' + (l.daily.done.indexOf(d.d) >= 0 ? ' done' : '') }, h('div', { class: 'brow-m' }, h('span', { class: 'tk-s', text: l.daily.done.indexOf(d.d) >= 0 ? '✓' : fa(d.d) }), h('div', { class: 'brow-t' }, h('div', { class: 'bt', text: d.t }), h('div', { class: 'small muted', text: d.task }))))));
  root.appendChild(ul);
  root.appendChild(h('button', { class: 'btn danger small', type: 'button', text: 'شروع دوبارهٔ برنامه', onclick: () => { const L3 = LS(); L3.daily.done = []; saveL(L3); go('/daily'); } }));
  return root;
}

export function artGallery() {
  const root = h('div', null, h('h1', { class: 'pt', text: 'آموزش تصویری' }), h('p', { class: 'muted', text: 'نقشه‌های ساده و تقریبی برای یادآوری. آموزش عملی را از مراکز معتبر بگیرید.' }));
  Object.keys(ART).forEach((k) => { const g = D.guides.filter((x) => x.art === k)[0]; root.appendChild(artBlock(k)); if (g) root.appendChild(a('/guide/' + g.id, 'btn small', 'راهنما: ' + g.title)); });
  return root;
}
