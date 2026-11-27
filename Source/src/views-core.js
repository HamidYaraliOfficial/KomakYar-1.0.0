import { h, fa, store, bridge, toast, jISO, dayKey, debounce, norm } from './lib.js';
import { G, D, CATS, CATNAMES, AGES, URG, NUM, SRCV, byCat } from './data.js';
import { buildIndex, search } from './search.js';
import { go, back, href } from './router.js';
import { a, put, secHead, box, urgBadge, bm, list, guideItem, chips, dialRow, dialBtn, artBlock, ic, tile, emptyState, disclaimer } from './ui.js';
import { getS } from './settings.js';

let IDX = null;
const idx = () => IDX || (IDX = buildIndex(D.guides, CATNAMES));

export function home() {
  const s = h('div', { class: 'home' });
  s.appendChild(h('div', { class: 'hero' },
    h('div', { class: 'brand' }, h('span', { class: 'logo', html: '<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path class="lg1" d="M24 3l17 6v13c0 11-7 18-17 23C14 40 7 33 7 22V9z"/><path class="lg2" d="M14 24l10-9 10 9v9H14z"/><rect class="lg3" x="21" y="26" width="6" height="7"/></svg>' }),
      h('div', null, h('h1', { text: 'کمک‌یار' }), h('p', { class: 'sub', text: 'راهنمای آفلاین آمادگی، کمک‌های اولیه و ایمنی' }))),
    h('form', { class: 'searchbar', role: 'search', onsubmit: (e) => { e.preventDefault(); const q = e.target.q.value; go('/search' + (q ? '?q=' + encodeURIComponent(q) : '')); } },
      h('input', { name: 'q', type: 'search', placeholder: 'جست‌وجو: مثلاً خونریزی، زلزله، گرفتگی گلو', 'aria-label': 'جست‌وجو', autocomplete: 'off' }),
      h('button', { class: 'btn primary', type: 'submit', text: 'جست‌وجو' }))));
  s.appendChild(a('/emergency', 'sos', [h('span', { class: 'sos-t', text: 'اضطراری؟ همین حالا' }), h('span', { class: 'sos-s', text: 'مراحل فوری، گام‌به‌گام و بی‌اینترنت' })]));
  s.appendChild(h('div', { class: 'quick' }, h('p', { class: 'muted small', text: 'تماس سریع (فقط شماره‌گیر گوشی باز می‌شود؛ تماس را خودتان برقرار می‌کنید):' }), dialRow(['115', '110', '125'], true)));
  s.appendChild(secHead('موضوع‌ها'));
  const t = h('div', { class: 'tiles' });
  ['firstaid', 'emergency', 'war', 'quake', 'disaster', 'infra', 'mental', 'vulnerable', 'travel'].forEach((k) => {
    t.appendChild(tile(k === 'firstaid' ? '/firstaid' : k === 'emergency' ? '/emergency' : '/cat/' + k, CATS[k].ic, CATS[k].t, fa(byCat(k).length) + ' راهنما', 'c-' + k));
  });
  s.appendChild(t);
  s.appendChild(secHead('ابزارهای آمادگی'));
  const t2 = h('div', { class: 'tiles' });
  t2.appendChild(tile('/bag', 'bag', 'کیف اضطراری', 'فهرست و وزن'));
  t2.appendChild(tile('/plan', 'plan', 'برنامهٔ خانواده', 'برگهٔ قابل چاپ'));
  t2.appendChild(tile('/numbers', 'phone', 'شماره‌های اضطراری', 'قابل ویرایش'));
  t2.appendChild(tile('/tools', 'tools', 'ابزارها', 'چراغ‌قوه، قطب‌نما…'));
  t2.appendChild(tile('/checklists', 'check', 'چک‌لیست‌ها', 'قابل تیک‌زدن'));
  t2.appendChild(tile('/learn', 'book', 'آموزش و آزمون', 'برنامهٔ روزانه'));
  s.appendChild(t2);
  // daily tip
  const days = D.daily.days || [];
  if (days.length) {
    const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
    const d = days[doy % days.length];
    s.appendChild(a('/guide/' + d.ref, 'tip', [h('span', { class: 'tip-l', text: 'کار کوچک امروز' }), h('strong', { text: d.t }), h('span', { text: d.task })]));
  }
  const rec = store.get('recent', []).filter((id) => G[id]);
  if (rec.length) { s.appendChild(secHead('اخیراً دیده‌اید')); s.appendChild(list(rec.slice(0, 4).map((id) => G[id]))); }
  const b = bm.get().filter((id) => G[id]);
  if (b.length) { s.appendChild(secHead('نشان‌شده‌ها', a('/bookmarks', 'more-l', 'همه'))); s.appendChild(list(b.slice(0, 3).map((id) => G[id]))); }
  s.appendChild(disclaimer());
  return s;
}

export function emergency() {
  const s = h('div', null,
    h('h1', { class: 'pt', text: 'مرکز اضطراری' }),
    h('div', { class: 'box crit' }, h('h3', { text: 'اگر جان کسی در خطر است' }), h('p', { text: 'اول با ۱۱۵ (اورژانس)، ۱۱۰ (پلیس) یا ۱۲۵ (آتش‌نشانی) تماس بگیرید، سپس راهنمای مناسب را دنبال کنید.' })),
    dialRow(['115', '110', '125'], true), h('p', { class: 'muted small', text: 'دکمه‌ها فقط صفحهٔ شماره‌گیر را باز می‌کنند؛ تماس بدون اقدام شما برقرار نمی‌شود.' }),
    secHead('سناریوهای فوری'));
  const order = ['em-severe-injury', 'em-bleeding', 'em-choking', 'em-fire', 'em-gas-leak', 'em-earthquake', 'em-trapped-rubble', 'em-war-threat', 'em-explosion-sound', 'em-poisoning', 'em-electric-shock', 'em-flood', 'em-road-accident', 'em-storm', 'em-missing-family', 'em-power-outage', 'em-water-outage', 'em-network-outage'];
  const items = order.map((id) => G[id]).filter(Boolean);
  byCat('emergency').forEach((g) => { if (items.indexOf(g) < 0) items.push(g); });
  const grid = h('div', { class: 'sgrid' });
  items.forEach((g) => grid.appendChild(a('/guide/' + g.id, 'scn u-' + g.urgency, [h('span', { class: 'scn-t', text: g.title }), h('span', { class: 'scn-s', text: g.summary })])));
  s.appendChild(grid);
  s.appendChild(a('/firstaid', 'btn wide', 'مرکز کمک‌های اولیه'));
  return s;
}

const FA_GROUPS = [
  ['قلب، تنفس و احیا', 'fa-cardiac-arrest fa-cpr-adult fa-cpr-child fa-cpr-infant fa-aed fa-choking-adult fa-choking-child fa-choking-infant fa-breathing fa-heart-attack fa-chest-pain fa-stroke'],
  ['خونریزی، زخم و سوختگی', 'fa-bleeding fa-wounds fa-burns fa-nosebleed fa-eye-injury fa-shock'],
  ['استخوان، مفصل و سر', 'fa-fracture fa-sprain fa-head-injury fa-spine'],
  ['مسمومیت، آلرژی و گزش', 'fa-poison-drug fa-poison-food fa-co-poisoning fa-anaphylaxis fa-allergy fa-animal-bite fa-snakebite'],
  ['محیط و وضعیت بدن', 'fa-unconscious fa-seizure fa-heatstroke fa-hypothermia fa-dehydration fa-electric-shock fa-drowning fa-low-sugar'],
];
export function firstaid() {
  const s = h('div', null, h('h1', { class: 'pt', text: 'کمک‌های اولیه' }),
    h('div', { class: 'box crit' }, h('p', { text: 'در خطر جانی ابتدا ۱۱۵. این راهنماها جایگزین آموزش عملی نیستند؛ دوره‌های معتبر کمک‌های اولیه و CPR را از مراکز مجاز بگذرانید.' })), dialRow(['115'], true));
  const out = h('div'); let age = 'all';
  const draw = () => {
    out.textContent = '';
    FA_GROUPS.forEach((grp) => {
      const gs = grp[1].split(' ').map((id) => G[id]).filter((g) => g && (age === 'all' || g.age === 'all' || g.age === age));
      if (!gs.length) return;
      out.appendChild(secHead(grp[0])); out.appendChild(list(gs));
    });
  };
  s.appendChild(h('p', { class: 'fl', text: 'فیلتر سن:' }));
  s.appendChild(chips(Object.keys(AGES).map((k) => ({ v: k, t: AGES[k] })), age, (v) => { age = v; draw(); }, 'فیلتر سن'));
  draw(); s.appendChild(out); return s;
}

export function category(c) {
  if (!CATS[c]) return notFound();
  const s = h('div', null, h('h1', { class: 'pt', text: CATS[c].t }), h('p', { class: 'muted', text: CATS[c].d }));
  if (c === 'war') s.appendChild(h('div', { class: 'box warn' }, h('h3', { text: 'یادآوری مهم' }), h('p', { text: 'این بخش فقط دربارهٔ ایمنی و کاهش آسیب غیرنظامیان است؛ هیچ مکانی همیشه امن نیست و دستور رسمی مراجع مقدم است.' })));
  if (c === 'mental') s.appendChild(h('div', { class: 'box info' }, h('p', { text: 'این راهنماها حمایت اولیه‌اند و جایگزین درمان تخصصی نیستند. اگر به فکر آسیب‌زدن به خود یا دیگران هستید، فوراً با ۱۱۵ تماس بگیرید یا نزدیک‌ترین فرد مورد اعتماد و مرکز درمانی را مطلع کنید.' })));
  const items = byCat(c);
  s.appendChild(list(items)); return s;
}

export function guide(id) {
  const g = G[id]; if (!g) return notFound();
  const rec = store.get('recent', []).filter((x) => x !== id); rec.unshift(id); store.set('recent', rec.slice(0, 8));
  const prog = store.get('prog', {}); const mine = prog[id] || {};
  const savep = () => { if (Object.keys(mine).length) prog[id] = mine; else delete prog[id]; store.set('prog', prog); };
  const el = h('article', { class: 'guide u-' + g.urgency + (g.cat === 'emergency' || g.urgency === 'critical' ? ' big' : '') });
  el.appendChild(h('div', { class: 'g-meta' }, urgBadge(g.urgency), g.age !== 'all' ? h('span', { class: 'tag', text: AGES[g.age] }) : null, a(g.cat === 'firstaid' ? '/firstaid' : g.cat === 'emergency' ? '/emergency' : '/cat/' + g.cat, 'tag', CATS[g.cat].t),
    g.region === 'iran-adapted' ? h('span', { class: 'tag', text: 'تطبیق‌یافته برای ایران' }) : null));
  el.appendChild(h('h1', { class: 'pt', text: g.title })); el.appendChild(h('p', { class: 'lead', text: g.summary }));
  // actions
  const star = h('button', { type: 'button', class: 'btn' + (bm.has(id) ? ' on' : ''), onclick: () => { const on = bm.toggle(id); star.className = 'btn' + (on ? ' on' : ''); star.textContent = on ? 'نشان‌شده ✓' : 'نشان‌کردن'; } }, bm.has(id) ? 'نشان‌شده ✓' : 'نشان‌کردن');
  el.appendChild(h('div', { class: 'actions noprint' }, star,
    h('button', { type: 'button', class: 'btn', text: 'اشتراک‌گذاری متن', onclick: () => bridge.share(shareText(g)) }),
    h('button', { type: 'button', class: 'btn', text: 'چاپ / PDF', onclick: () => bridge.print('KomakYar - ' + g.title) })));
  // call
  const calls = (g.call || []).filter((n) => NUM[n]);
  if (calls.length) {
    el.appendChild(h('div', { class: 'callbar noprint' }, h('p', { class: 'fl', text: 'تماس:' }), dialRow(calls, true),
      calls.some((n) => NUM[n].status === 'limited') ? h('p', { class: 'muted small', text: 'شمارهٔ شرکت‌های خدماتی (گاز/برق/آب) را در بخش «شماره‌های اضطراری» با منبع رسمی منطقهٔ خود تطبیق دهید.' }) : null));
  }
  put(el, box('warn', 'هشدار', g.warnings));
  put(el, artBlock(g.art));
  if (g.signs && g.signs.length) put(el, box('info', 'نشانه‌ها', g.signs));
  // phases
  const ph = h('div', { class: 'phases' }), tabs = h('div', { class: 'tabs noprint', role: 'tablist' }), panes = [];
  g.phases.forEach((p, pi) => {
    const ol = h('ol', { class: 'steps' });
    p.steps.forEach((t, si) => {
      const k = pi + '.' + si; const row = h('li', { class: 'step' + (mine[k] ? ' done' : '') });
      const btn = h('button', { type: 'button', class: 'tick', role: 'checkbox', 'aria-checked': mine[k] ? 'true' : 'false', 'aria-label': 'انجام شد: ' + t,
        onclick: () => { if (mine[k]) delete mine[k]; else mine[k] = 1; row.className = 'step' + (mine[k] ? ' done' : ''); btn.setAttribute('aria-checked', mine[k] ? 'true' : 'false'); savep(); } }, h('span', { class: 'tk', text: '✓' }));
      row.appendChild(btn); row.appendChild(h('span', { class: 'st', text: t })); ol.appendChild(row);
    });
    const pane = h('section', { class: 'phase', role: 'tabpanel' }, h('h2', { class: 'ph-t', text: p.title }), ol); panes.push(pane); ph.appendChild(pane);
  });
  const show = (i) => { panes.forEach((p, n) => { p.className = 'phase' + (n === i ? ' on' : ''); }); Array.prototype.forEach.call(tabs.children, (b, n) => { b.className = 'tab' + (n === i ? ' on' : ''); b.setAttribute('aria-selected', n === i ? 'true' : 'false'); }); };
  if (g.phases.length > 1) { g.phases.forEach((p, i) => tabs.appendChild(h('button', { type: 'button', role: 'tab', class: 'tab', text: p.title, onclick: () => show(i) }))); el.appendChild(tabs); show(0); } else { panes.forEach((p) => { p.className = 'phase on'; }); }
  el.appendChild(ph);
  if (g.phases.length) el.appendChild(h('button', { type: 'button', class: 'btn small noprint', text: 'پاک‌کردن علامت‌های مراحل', onclick: () => { Object.keys(mine).forEach((k) => delete mine[k]); savep(); go('/guide/' + id); } }));
  put(el, box('dont', 'این کارها را نکنید', g.dont));
  put(el, box('call', 'چه زمانی کمک بگیرید', g.callWhen));
  const rel = (g.related || []).map((r) => G[r]).filter(Boolean);
  if (rel.length) { el.appendChild(secHead('راهنماهای مرتبط')); el.appendChild(list(rel)); }
  // sources + review
  const src = h('details', { class: 'sources' }, h('summary', { text: 'منابع و وضعیت بازبینی' }),
    h('p', { class: 'review', text: 'وضعیت: بازبینی تخصصی نشده. تاریخ تهیه: ' + jISO(g.review.lastReviewed) + '. ' + g.review.note }));
  const ul = h('ul', { class: 'srcs' });
  g.sources.forEach((s) => ul.appendChild(h('li', null, h('strong', { text: s.org }), ' — ', s.title, s.year ? ' (' + fa(s.year) + ')' : '',
    h('div', { class: 'muted small', text: SRCV[s.v] || '' }), s.url ? h('div', { class: 'url', dir: 'ltr', text: s.url }) : null)));
  src.appendChild(ul); src.appendChild(h('p', { class: 'muted small', text: 'پیوندها فقط برای ارجاع نمایش داده می‌شوند؛ اپ به اینترنت دسترسی ندارد.' }));
  el.appendChild(src); el.appendChild(disclaimer());
  return el;
}
function shareText(g) {
  const L = [g.title, g.summary, ''];
  g.phases.forEach((p) => { L.push(p.title + ':'); p.steps.forEach((s, i) => L.push(fa(i + 1) + '. ' + s)); L.push(''); });
  if (g.dont && g.dont.length) { L.push('نکنید:'); g.dont.forEach((d) => L.push('- ' + d)); L.push(''); }
  L.push('منبع: اپ کمک‌یار (بازبینی تخصصی نشده). در خطر جانی با ۱۱۵ تماس بگیرید.');
  return L.join('\n');
}

export function searchView(q) {
  const s = h('div', null, h('h1', { class: 'pt', text: 'جست‌وجو' }));
  let cat = '', age = 'all';
  const input = h('input', { type: 'search', placeholder: 'عبارت را بنویسید…', 'aria-label': 'جست‌وجو', autocomplete: 'off', value: q || '' });
  const out = h('div', { class: 'results', 'aria-live': 'polite' });
  const run = () => {
    out.textContent = '';
    const v = input.value.trim();
    if (!v) { out.appendChild(emptyState('یک واژه بنویسید؛ مثلاً «خونریزی»، «زلزله»، «برق‌گرفتگی» یا «کودک».')); return; }
    const r = search(idx(), v, cat, age);
    out.appendChild(h('p', { class: 'muted small', text: fa(r.length) + ' نتیجه' }));
    if (!r.length) { out.appendChild(emptyState('نتیجه‌ای پیدا نشد. واژهٔ دیگری امتحان کنید یا املا را ساده‌تر بنویسید.')); out.appendChild(dialRow(['115'])); return; }
    out.appendChild(list(r.slice(0, 40).map((x) => x.g), { showCat: true }));
  };
  const deb = debounce(run, 120);
  input.addEventListener('input', deb);
  s.appendChild(h('div', { class: 'searchbar' }, input));
  const cats = [{ v: '', t: 'همه' }].concat(Object.keys(CATS).map((k) => ({ v: k, t: CATS[k].t })));
  s.appendChild(chips(cats, '', (v) => { cat = v; run(); }, 'فیلتر موضوع'));
  s.appendChild(chips(Object.keys(AGES).map((k) => ({ v: k, t: AGES[k] })), 'all', (v) => { age = v; run(); }, 'فیلتر سن'));
  s.appendChild(out); run();
  setTimeout(() => { try { input.focus(); } catch (e) { /* ignore */ } }, 60);
  return s;
}

export function bookmarks() {
  const l = bm.get().map((id) => G[id]).filter(Boolean);
  return h('div', null, h('h1', { class: 'pt', text: 'نشان‌شده‌ها' }), l.length ? list(l, { showCat: true }) : emptyState('هنوز راهنمایی را نشان نکرده‌اید. روی ستارهٔ هر راهنما بزنید.'));
}

export function notFound() { return h('div', null, h('h1', { class: 'pt', text: 'صفحه پیدا نشد' }), h('p', { text: 'نشانی درخواست‌شده وجود ندارد.' }), a('/', 'btn primary', 'بازگشت به خانه')); }
