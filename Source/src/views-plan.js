import { h, fa, unfa, store, bridge, toast, jDate, jISO, toJalali, uid, openModal, confirmBox, onLeave } from './lib.js';
import { G, D, NUM, CATS } from './data.js';
import { go, href } from './router.js';
import { a, secHead, chips, stepper, dialBtn, dialRow, ic, field, textInput, textArea, disclaimer, list, emptyState } from './ui.js';

/* ================= Go-bag ================= */
const BAG0 = { a: 2, c: 0, i: 0, e: 0, days: 3, climate: 'mild', needs: {}, packed: {}, inv: {}, custom: [] };
export function bagView() {
  const B = D.bag, st = Object.assign({}, BAG0, store.get('bag', {})); st.needs = st.needs || {}; st.packed = st.packed || {}; st.inv = st.inv || {}; st.custom = st.custom || [];
  const save = () => { store.set('bag', st); };
  const root = h('div', { class: 'printable' });
  const out = h('div');
  const cj = toJalali(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
  const clim = () => B.climate.filter((c) => c.id === st.climate)[0] || B.climate[0];
  const cnt = { adult: () => st.a, child: () => st.c, infant: () => st.i, elder: () => st.e };
  const total = () => st.a + st.c + st.i + st.e;
  function applies(it) {
    if (it.who && !cnt[it.who]()) return false;
    if (it.need && !st.needs[it.need]) return false;
    if (it.climate && it.climate.indexOf(st.climate) < 0) return false;
    return total() > 0;
  }
  function qty(it) {
    const T = total(), NI = st.a + st.c + st.e; let n = null;
    if (it.mode === 'perPersonDay') n = it.n * st.days * (it.id === 'food' ? NI : T) * (it.id === 'water' ? clim().waterFactor : 1);
    else if (it.mode === 'perPerson') n = it.n * (it.who ? cnt[it.who]() : T);
    else if (it.mode === 'perFamily') n = it.n;
    return n == null ? null : Math.ceil(n);
  }
  const weight = (it) => { const n = qty(it); return it.wt * (n == null ? 1 : n); };
  function expState(inv) {
    const m = inv && inv.exp ? unfa(inv.exp).match(/^(\d{4})[\/\-](\d{1,2})/) : null; if (!m) return '';
    const y = +m[1], mo = +m[2], diff = (y - cj[0]) * 12 + (mo - cj[1]);
    return diff < 0 ? 'expired' : diff <= 2 ? 'soon' : 'ok';
  }
  function draw() {
    out.textContent = '';
    const items = B.items.filter(applies);
    let tw = 0, pw = 0, packed = 0;
    items.forEach((it) => { const w = weight(it); tw += w; if (st.packed[it.id]) { pw += w; packed++; } });
    st.custom.forEach((c) => { if (c.done) packed++; });
    const totalCount = items.length + st.custom.length;
    out.appendChild(h('div', { class: 'summary' }, h('div', null, h('strong', { text: fa(packed) + ' از ' + fa(totalCount) }), ' مورد آماده است'),
      h('div', null, 'وزن تقریبی کل: ', h('strong', { text: 'حدود ' + fa(tw.toFixed(1)) + ' کیلوگرم' }), ' | آمادهٔ شده: ', h('strong', { text: 'حدود ' + fa(pw.toFixed(1)) + ' کیلوگرم' })),
      tw > 15 ? h('div', { class: 'muted small', text: 'وزن زیاد است؛ آب را بین چند نفر یا بین کیف و انبار خانه تقسیم کنید.' }) : null));
    B.groups.forEach((g) => {
      const gi = items.filter((i) => i.g === g.id); if (!gi.length) return;
      out.appendChild(secHead(g.title));
      gi.forEach((it) => out.appendChild(row(it)));
    });
    out.appendChild(secHead('وسایل شخصی من'));
    st.custom.forEach((c) => out.appendChild(customRow(c)));
    const inp = h('input', { type: 'text', placeholder: 'نام وسیلهٔ جدید…', 'aria-label': 'وسیلهٔ جدید', autocomplete: 'off' });
    out.appendChild(h('form', { class: 'addrow noprint', onsubmit: (e) => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; st.custom.push({ id: uid(), t, done: false }); save(); draw(); } }, inp, h('button', { class: 'btn primary', type: 'submit', text: 'افزودن' })));
    out.appendChild(h('p', { class: 'muted small', text: B.disclaimer }));
  }
  function row(it) {
    const q = qty(it), inv = st.inv[it.id] || {}, es = expState(inv), open = h('div', { class: 'more', hidden: true });
    const chk = h('button', { type: 'button', class: 'tick', role: 'checkbox', 'aria-checked': st.packed[it.id] ? 'true' : 'false', 'aria-label': it.t, onclick: () => { if (st.packed[it.id]) delete st.packed[it.id]; else st.packed[it.id] = 1; save(); draw(); } }, h('span', { class: 'tk', text: '✓' }));
    const info = h('button', { type: 'button', class: 'icon-btn noprint', 'aria-label': 'جزئیات و موجودی', onclick: () => { open.hidden = !open.hidden; }, text: 'ⓘ' });
    open.appendChild(h('p', { class: 'muted small', text: it.basis || 'مقدار پیشنهادی ساده است و باید با نیاز واقعی خانواده تنظیم شود.' }));
    open.appendChild(h('div', { class: 'inv' },
      h('label', null, 'موجودی: ', h('input', { type: 'text', inputmode: 'numeric', value: inv.n || '', 'aria-label': 'موجودی ' + it.t, oninput: (e) => { (st.inv[it.id] = st.inv[it.id] || {}).n = e.target.value; save(); } })),
      h('label', null, 'تاریخ انقضا (سال/ماه شمسی): ', h('input', { type: 'text', inputmode: 'numeric', placeholder: '۱۴۰۶/۰۳', value: inv.exp || '', 'aria-label': 'انقضا ' + it.t, onchange: (e) => { (st.inv[it.id] = st.inv[it.id] || {}).exp = e.target.value; save(); draw(); } }))));
    return h('div', { class: 'brow' + (st.packed[it.id] ? ' done' : '') + (it.ess ? ' ess' : '') },
      h('div', { class: 'brow-m' }, chk, h('div', { class: 'brow-t' }, h('div', { class: 'bt', text: it.t }),
        h('div', { class: 'bq', text: q != null ? fa(q) + ' ' + it.unit : it.unit }),
        es === 'expired' ? h('div', { class: 'exp bad', text: 'تاریخ انقضا گذشته است' }) : es === 'soon' ? h('div', { class: 'exp warnx', text: 'انقضا نزدیک است' }) : null), info), open);
  }
  function customRow(c) {
    return h('div', { class: 'brow' + (c.done ? ' done' : '') }, h('div', { class: 'brow-m' },
      h('button', { type: 'button', class: 'tick', role: 'checkbox', 'aria-checked': c.done ? 'true' : 'false', 'aria-label': c.t, onclick: () => { c.done = !c.done; save(); draw(); } }, h('span', { class: 'tk', text: '✓' })),
      h('div', { class: 'brow-t' }, h('div', { class: 'bt', text: c.t })),
      h('button', { type: 'button', class: 'icon-btn noprint', 'aria-label': 'حذف', onclick: () => { st.custom = st.custom.filter((x) => x !== c); save(); draw(); }, text: '🗑' })));
  }
  const cfg = h('div', { class: 'card noprint' }, h('h2', { text: 'خانوادهٔ شما' }),
    stepper('بزرگسال', st.a, 0, 20, (v) => { st.a = v; save(); draw(); }), stepper('کودک (۱ تا ۱۲)', st.c, 0, 20, (v) => { st.c = v; save(); draw(); }),
    stepper('نوزاد (زیر ۱ سال)', st.i, 0, 10, (v) => { st.i = v; save(); draw(); }), stepper('سالمند (۶۵+)', st.e, 0, 10, (v) => { st.e = v; save(); draw(); }),
    h('p', { class: 'fl', text: 'مدت آمادگی:' }), chips(B.horizons.map((x) => ({ v: String(x.days), t: x.label })), String(st.days), (v) => { st.days = +v; save(); draw(); }, 'مدت'),
    h('p', { class: 'fl', text: 'اقلیم:' }), chips(B.climate.map((x) => ({ v: x.id, t: x.label })), st.climate, (v) => { st.climate = v; save(); draw(); }, 'اقلیم'),
    h('p', { class: 'fl', text: 'نیازهای ویژه (فقط برای فهرست؛ هیچ دارو یا دوزی پیشنهاد نمی‌شود):' }),
    h('div', { class: 'checks' }, B.needs.map((n) => h('label', { class: 'chk' }, h('input', { type: 'checkbox', checked: !!st.needs[n.id], onchange: (e) => { st.needs[n.id] = e.target.checked; save(); draw(); } }), ' ' + n.label))));
  root.appendChild(h('h1', { class: 'pt', text: 'کیف اضطراری خانواده' }));
  root.appendChild(h('p', { class: 'muted', text: 'مقادیر بر پایهٔ منابع نام‌برده و شرایط وارد‌شده محاسبه می‌شوند؛ قانون قطعی نیستند.' }));
  root.appendChild(cfg); root.appendChild(out);
  root.appendChild(h('div', { class: 'actions noprint' },
    h('button', { class: 'btn', type: 'button', text: 'اشتراک فهرست', onclick: () => bridge.share(bagText(st, B, applies, qty)) }),
    h('button', { class: 'btn', type: 'button', text: 'چاپ / PDF', onclick: () => bridge.print('KomakYar - bag') }),
    h('button', { class: 'btn danger', type: 'button', text: 'پاک‌کردن علامت‌ها', onclick: () => confirmBox('پاک‌کردن علامت‌ها', 'همهٔ علامت‌های «آماده شد» پاک شود؟', 'پاک شود', () => { st.packed = {}; st.custom.forEach((c) => { c.done = false; }); save(); draw(); }, true) })));
  draw(); return root;
}
function bagText(st, B, applies, qty) {
  const L = ['فهرست کیف اضطراری (کمک‌یار)', 'اعضا: بزرگسال ' + fa(st.a) + '، کودک ' + fa(st.c) + '، نوزاد ' + fa(st.i) + '، سالمند ' + fa(st.e) + ' | مدت: ' + fa(st.days) + ' روز', ''];
  B.groups.forEach((g) => { const it = B.items.filter((i) => i.g === g.id && applies(i)); if (!it.length) return; L.push(g.title + ':'); it.forEach((i) => { const q = qty(i); L.push((st.packed[i.id] ? '[✓] ' : '[ ] ') + i.t + (q != null ? ' — ' + fa(q) + ' ' + i.unit : '')); }); L.push(''); });
  if (st.custom.length) { L.push('وسایل شخصی:'); st.custom.forEach((c) => L.push((c.done ? '[✓] ' : '[ ] ') + c.t)); }
  return L.join('\n');
}

/* ================= Family plan ================= */
const PLAN0 = { members: [], address: '', meet1: '', meet2: '', outName: '', outPhone: '', school: '', gas: '', pets: '', meds: '', notes: '' };
export function planView() {
  const st = Object.assign({}, PLAN0, store.get('plan', {})); st.members = st.members || [];
  const save = () => store.set('plan', st);
  const root = h('div', { class: 'printable' }, h('h1', { class: 'pt', text: 'برنامهٔ اضطراری خانواده' }),
    h('p', { class: 'muted noprint', text: 'اطلاعات فقط روی همین گوشی ذخیره می‌شود (رمزگذاری نمی‌شود). اطلاعات حساس را فقط در حد لازم بنویسید.' }));
  const mem = h('div');
  const wallet = h('div', { class: 'wallet' });
  function drawMembers() {
    mem.textContent = '';
    st.members.forEach((m) => {
      mem.appendChild(h('div', { class: 'card member' },
        field('نام', textInput(m.name, (v) => { m.name = v; save(); drawWallet(); })),
        field('نسبت یا سن', textInput(m.role, (v) => { m.role = v; save(); drawWallet(); })),
        field('شمارهٔ تماس', textInput(m.phone, (v) => { m.phone = v; save(); drawWallet(); }, { inputmode: 'tel', dir: 'ltr' })),
        field('گروه خونی (اختیاری)', textInput(m.blood, (v) => { m.blood = v; save(); drawWallet(); }, { dir: 'ltr' })),
        field('حساسیت‌ها و بیماری‌های مهم', textArea(m.med, (v) => { m.med = v; save(); drawWallet(); }, { rows: 2 })),
        h('button', { class: 'btn danger small noprint', type: 'button', text: 'حذف این عضو', onclick: () => confirmBox('حذف عضو', 'این عضو حذف شود؟', 'حذف', () => { st.members = st.members.filter((x) => x !== m); save(); drawMembers(); drawWallet(); }, true) })));
    });
    if (!st.members.length) mem.appendChild(emptyState('هنوز عضوی ثبت نشده است.'));
  }
  function drawWallet() {
    wallet.textContent = '';
    wallet.appendChild(h('h2', { text: 'کارت اضطراری خانواده' }));
    st.members.forEach((m) => wallet.appendChild(h('div', { class: 'wm' }, h('strong', { text: m.name || '—' }), ' ' + (m.role || ''), m.phone ? h('span', { dir: 'ltr', class: 'ph', text: ' ' + m.phone }) : null, m.blood ? ' | گروه خونی: ' + m.blood : '', m.med ? h('div', { class: 'small', text: 'توجه پزشکی: ' + m.med }) : null)));
    [['نشانی', st.address], ['محل ملاقات نزدیک', st.meet1], ['محل ملاقات دورتر', st.meet2], ['تماس خارج از شهر', (st.outName || '') + ' ' + (st.outPhone || '')], ['مدرسه/محل کار', st.school], ['محل شیر گاز/آب/برق', st.gas], ['داروها (فهرست طبق نسخه)', st.meds], ['حیوانات خانگی', st.pets]].forEach((p) => { if (p[1] && String(p[1]).trim()) wallet.appendChild(h('div', { class: 'wl' }, h('strong', { text: p[0] + ': ' }), p[1])); });
    wallet.appendChild(h('div', { class: 'wl small', text: 'اورژانس ۱۱۵ | پلیس ۱۱۰ | آتش‌نشانی ۱۲۵ — تاریخ: ' + jDate() }));
  }
  const addBtn = h('button', { class: 'btn primary noprint', type: 'button', text: 'افزودن عضو خانواده', onclick: () => { st.members.push({ id: uid(), name: '', role: '', phone: '', blood: '', med: '' }); save(); drawMembers(); drawWallet(); } });
  root.appendChild(secHead('اعضای خانواده')); root.appendChild(mem); root.appendChild(addBtn);
  root.appendChild(secHead('اطلاعات مشترک'));
  root.appendChild(h('div', { class: 'card' },
    field('نشانی محل سکونت', textInput(st.address, (v) => { st.address = v; save(); drawWallet(); })),
    field('محل ملاقات نزدیک خانه (مثلاً پارک یا ورودی کوچه)', textInput(st.meet1, (v) => { st.meet1 = v; save(); drawWallet(); })),
    field('محل ملاقات دورتر (اگر نشد به خانه برگردیم)', textInput(st.meet2, (v) => { st.meet2 = v; save(); drawWallet(); })),
    field('نام فرد تماس خارج از شهر', textInput(st.outName, (v) => { st.outName = v; save(); drawWallet(); })),
    field('شمارهٔ فرد تماس خارج از شهر', textInput(st.outPhone, (v) => { st.outPhone = v; save(); drawWallet(); }, { inputmode: 'tel', dir: 'ltr' })),
    field('مدرسه یا محل کار اعضا', textInput(st.school, (v) => { st.school = v; save(); drawWallet(); })),
    field('محل شیر اصلی گاز، آب و کلید برق', textInput(st.gas, (v) => { st.gas = v; save(); drawWallet(); })),
    field('داروهای مصرفی (فقط نام طبق نسخه؛ بدون توصیه یا دوز از سوی اپ)', textArea(st.meds, (v) => { st.meds = v; save(); drawWallet(); }, { rows: 2 })),
    field('حیوانات خانگی', textInput(st.pets, (v) => { st.pets = v; save(); drawWallet(); })),
    field('یادداشت‌ها', textArea(st.notes, (v) => { st.notes = v; save(); }, { rows: 3 }))));
  root.appendChild(secHead('برنامهٔ ارتباط'));
  root.appendChild(h('ul', { class: 'plain' }, ['در بحران، پیامک بفرستید و تماس را کوتاه نگه دارید تا خطوط آزاد بماند.', 'اگر خانواده جدا شد، ابتدا به محل ملاقات نزدیک و در صورت لزوم دورتر بروید.', 'همه شمارهٔ فرد تماس خارج از شهر را بدانند و وضعیت خود را به او اطلاع دهند.'].map((t) => h('li', { text: t }))));
  root.appendChild(secHead('کارت قابل چاپ')); drawMembers(); drawWallet(); root.appendChild(wallet);
  root.appendChild(h('div', { class: 'actions noprint' },
    h('button', { class: 'btn', type: 'button', text: 'اشتراک متن برنامه', onclick: () => bridge.share(wallet.innerText || wallet.textContent) }),
    h('button', { class: 'btn', type: 'button', text: 'چاپ / PDF', onclick: () => bridge.print('KomakYar - family plan') })));
  root.appendChild(disclaimer());
  return root;
}

/* ================= Numbers ================= */
export function applyNumberOverrides() {
  const o = store.get('nums', { over: {}, custom: [] });
  Object.keys(o.over || {}).forEach((id) => { if (NUM[id] && NUM[id].status !== 'inactive') { if (o.over[id].n) NUM[id].n = o.over[id].n; if (o.over[id].title) NUM[id].title = o.over[id].title; } });
}
export function numbersView() {
  const st = store.get('nums', { over: {}, custom: [] }); st.over = st.over || {}; st.custom = st.custom || [];
  const save = () => store.set('nums', st);
  const root = h('div', null, h('h1', { class: 'pt', text: 'شماره‌های اضطراری' }),
    h('div', { class: 'box info' }, h('p', { text: D.numbers.note })));
  const out = h('div');
  const STL = { active: 'فعال', limited: 'تأیید محدود', inactive: 'غیرفعال تا راستی‌آزمایی' };
  function draw() {
    out.textContent = '';
    D.numbers.numbers.forEach((n) => {
      const editing = h('div', { class: 'edit', hidden: true });
      const ni = textInput(n.n, () => { }, { inputmode: 'tel', dir: 'ltr', 'aria-label': 'شماره' }), ti = textInput(n.title, () => { }, { 'aria-label': 'عنوان' });
      editing.appendChild(h('div', { class: 'row2' }, field('شماره', ni), field('عنوان', ti)));
      editing.appendChild(h('div', { class: 'row-end' },
        h('button', { class: 'btn', type: 'button', text: 'بازنشانی', onclick: () => { delete st.over[n.id]; save(); location.reload(); } }),
        h('button', { class: 'btn primary', type: 'button', text: 'ذخیره', onclick: () => { const v = String(ni.value).replace(/[^0-9]/g, ''); if (!v) { toast('شمارهٔ معتبر وارد کنید.'); return; } st.over[n.id] = { n: unfa(v), title: ti.value }; save(); n.n = unfa(v); n.title = ti.value; draw(); toast('ذخیره شد.'); } })));
      out.appendChild(h('div', { class: 'card num ' + n.status },
        h('div', { class: 'num-h' }, h('div', null, h('div', { class: 'num-n', text: fa(n.n) }), h('div', { class: 'num-t', text: n.title })), h('span', { class: 'badge st-' + n.status, text: STL[n.status] })),
        n.when ? h('p', { class: 'small', text: n.when }) : null,
        dialBtn(n.id), h('p', { class: 'muted small', text: 'منبع: ' + n.src + (n.lastVerified ? ' | آخرین راستی‌آزمایی: ' + jISO(n.lastVerified) : ' | راستی‌آزمایی نشده') }),
        n.status !== 'inactive' ? h('button', { class: 'btn small noprint', type: 'button', text: 'ویرایش', onclick: () => { editing.hidden = !editing.hidden; } }) : null, editing));
    });
    root.appendChild(out);
  }
  draw();
  root.appendChild(secHead('دفترچهٔ شماره‌های مهم من'));
  const mine = h('div');
  function drawMine() {
    mine.textContent = '';
    st.custom.forEach((c) => mine.appendChild(h('div', { class: 'card num' }, h('div', { class: 'num-h' }, h('div', null, h('div', { class: 'num-n', dir: 'ltr', text: fa(c.n) }), h('div', { class: 'num-t', text: c.t }), c.note ? h('div', { class: 'small', text: c.note }) : null)),
      h('div', { class: 'row-end' }, h('button', { class: 'dial', type: 'button', onclick: () => { bridge.dial(c.n); toast('شماره‌گیر باز شد؛ تماس را خودتان برقرار کنید.'); } }, h('span', { class: 'dn', text: 'شماره‌گیری' })),
        h('button', { class: 'btn danger small', type: 'button', text: 'حذف', onclick: () => { st.custom = st.custom.filter((x) => x !== c); save(); drawMine(); } })))));
    if (!st.custom.length) mine.appendChild(emptyState('شمارهٔ خانواده، همسایه، پزشک یا شرکت‌های خدماتی منطقهٔ خود را اینجا ذخیره کنید.'));
  }
  drawMine(); root.appendChild(mine);
  const nm = textInput('', () => { }, { placeholder: 'نام (مثلاً شرکت گاز منطقه)', 'aria-label': 'نام' }), nn = textInput('', () => { }, { placeholder: 'شماره', inputmode: 'tel', dir: 'ltr', 'aria-label': 'شماره' }), nt = textInput('', () => { }, { placeholder: 'توضیح (اختیاری)', 'aria-label': 'توضیح' });
  root.appendChild(h('div', { class: 'card noprint' }, nm, nn, nt, h('button', { class: 'btn primary', type: 'button', text: 'افزودن به دفترچه', onclick: () => { const v = unfa(nn.value).replace(/[^0-9+*#]/g, ''); if (!nm.value.trim() || !v) { toast('نام و شمارهٔ معتبر لازم است.'); return; } st.custom.push({ id: uid(), t: nm.value.trim(), n: v, note: nt.value.trim() }); save(); nm.value = nn.value = nt.value = ''; drawMine(); } })));
  return root;
}

/* ================= Checklists ================= */
const GROUPS = { home: 'خانه و خانواده', crisis: 'بحران و ماندن در خانه', travel: 'سفر', mine: 'چک‌لیست‌های من' };
export function checklistsView() {
  const st = store.get('ck', { ticks: {}, custom: [] });
  const root = h('div', null, h('h1', { class: 'pt', text: 'چک‌لیست‌ها' }), h('p', { class: 'muted', text: 'قابل تیک‌زدن و ذخیره روی همین گوشی. می‌توانید چک‌لیست سفارشی (مثلاً برای سفر) بسازید.' }));
  const mkRow = (id, title, done, total, cls) => a('/checklist/' + id, 'item ' + (cls || ''), [h('div', { class: 'item-main' }, h('div', { class: 'item-t', text: title }), h('div', { class: 'item-s', text: fa(done) + ' از ' + fa(total) + ' انجام شده' })), h('span', { class: 'prog' }, h('span', { class: 'pb', st: { width: (total ? Math.round(done * 100 / total) : 0) + '%' } }))]);
  Object.keys(GROUPS).forEach((gk) => {
    if (gk === 'mine') return;
    const ls = D.checklists.lists.filter((l) => l.group === gk); if (!ls.length) return;
    root.appendChild(secHead(GROUPS[gk])); const lst = h('div', { class: 'list' });
    ls.forEach((l) => lst.appendChild(mkRow(l.id, l.title, Object.keys(st.ticks[l.id] || {}).length, l.items.length)));
    root.appendChild(lst);
  });
  root.appendChild(secHead(GROUPS.mine)); const mine = h('div', { class: 'list' });
  st.custom.forEach((c) => mine.appendChild(mkRow(c.id, c.title, c.items.filter((i) => i.done).length, c.items.length)));
  if (!st.custom.length) mine.appendChild(emptyState('هنوز چک‌لیست سفارشی نساخته‌اید.'));
  root.appendChild(mine);
  root.appendChild(h('button', { class: 'btn primary wide noprint', type: 'button', text: 'ساخت چک‌لیست سفارشی', onclick: () => newList(st) }));
  return root;
}
function newList(st) {
  const title = textInput('', () => { }, { placeholder: 'عنوان (مثلاً سفر شمال)', 'aria-label': 'عنوان' });
  const items = textArea('', () => { }, { rows: 6, placeholder: 'هر مورد در یک خط', 'aria-label': 'موارد' });
  const tpl = h('select', { 'aria-label': 'شروع از الگو' }, h('option', { value: '', text: 'خالی' }), D.checklists.lists.map((l) => h('option', { value: l.id, text: 'از روی: ' + l.title })));
  tpl.addEventListener('change', () => { const l = D.checklists.lists.filter((x) => x.id === tpl.value)[0]; if (l) { items.value = l.items.join('\n'); if (!title.value) title.value = l.title + ' (من)'; } });
  let m; m = openModal('چک‌لیست جدید', h('div', null, field('عنوان', title), field('الگو', tpl), field('موارد', items),
    h('button', { class: 'btn primary', type: 'button', text: 'ساخت', onclick: () => { const t = title.value.trim(); const arr = items.value.split('\n').map((x) => x.trim()).filter(Boolean); if (!t || !arr.length) { toast('عنوان و دست‌کم یک مورد لازم است.'); return; } const id = 'c-' + uid(); st.custom.push({ id, title: t, items: arr.map((x) => ({ t: x, done: false })) }); store.set('ck', st); m.close(); go('/checklist/' + id); } })));
}
export function checklistView(id) {
  const st = store.get('ck', { ticks: {}, custom: [] }); const save = () => store.set('ck', st);
  const builtin = D.checklists.lists.filter((l) => l.id === id)[0], custom = st.custom.filter((c) => c.id === id)[0];
  if (!builtin && !custom) return h('div', null, h('p', { text: 'چک‌لیست پیدا نشد.' }), a('/checklists', 'btn', 'بازگشت'));
  const title = builtin ? builtin.title : custom.title;
  const root = h('div', { class: 'printable' }, h('h1', { class: 'pt', text: title }));
  const out = h('div');
  const items = () => builtin ? builtin.items.map((t, i) => ({ t, done: !!(st.ticks[id] || {})[i], i })) : custom.items.map((x, i) => ({ t: x.t, done: x.done, i }));
  function draw() {
    out.textContent = ''; const its = items(), d = its.filter((x) => x.done).length;
    out.appendChild(h('div', { class: 'summary' }, h('strong', { text: fa(d) + ' از ' + fa(its.length) + ' انجام شده' }), h('span', { class: 'prog' }, h('span', { class: 'pb', st: { width: (its.length ? Math.round(d * 100 / its.length) : 0) + '%' } }))));
    its.forEach((x) => {
      const row = h('div', { class: 'brow' + (x.done ? ' done' : '') }, h('div', { class: 'brow-m' },
        h('button', { type: 'button', class: 'tick', role: 'checkbox', 'aria-checked': x.done ? 'true' : 'false', 'aria-label': x.t, onclick: () => { if (builtin) { const t = (st.ticks[id] = st.ticks[id] || {}); if (t[x.i]) delete t[x.i]; else t[x.i] = 1; } else custom.items[x.i].done = !custom.items[x.i].done; save(); draw(); } }, h('span', { class: 'tk', text: '✓' })),
        h('div', { class: 'brow-t' }, h('div', { class: 'bt', text: x.t })),
        custom ? h('button', { type: 'button', class: 'icon-btn noprint', 'aria-label': 'حذف مورد', onclick: () => { custom.items.splice(x.i, 1); save(); draw(); }, text: '🗑' }) : null));
      out.appendChild(row);
    });
    if (custom) { const inp = h('input', { type: 'text', placeholder: 'مورد جدید…', 'aria-label': 'مورد جدید', autocomplete: 'off' }); out.appendChild(h('form', { class: 'addrow noprint', onsubmit: (e) => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; custom.items.push({ t, done: false }); save(); draw(); } }, inp, h('button', { class: 'btn primary', type: 'submit', text: 'افزودن' }))); }
  }
  root.appendChild(out); draw();
  const rel = builtin && builtin.rel ? builtin.rel.split(' ').map((r) => G[r]).filter(Boolean) : [];
  if (rel.length) { root.appendChild(secHead('راهنماهای مرتبط')); root.appendChild(list(rel)); }
  root.appendChild(h('div', { class: 'actions noprint' },
    h('button', { class: 'btn', type: 'button', text: 'اشتراک', onclick: () => bridge.share(title + '\n' + items().map((x) => (x.done ? '[✓] ' : '[ ] ') + x.t).join('\n')) }),
    h('button', { class: 'btn', type: 'button', text: 'چاپ / PDF', onclick: () => bridge.print('KomakYar - ' + title) }),
    h('button', { class: 'btn', type: 'button', text: 'پاک‌کردن علامت‌ها', onclick: () => { if (builtin) delete st.ticks[id]; else custom.items.forEach((x) => { x.done = false; }); save(); draw(); } }),
    custom ? h('button', { class: 'btn danger', type: 'button', text: 'حذف چک‌لیست', onclick: () => confirmBox('حذف چک‌لیست', 'این چک‌لیست حذف شود؟', 'حذف', () => { st.custom = st.custom.filter((c) => c.id !== id); save(); go('/checklists'); }, true) }) : null));
  return root;
}
