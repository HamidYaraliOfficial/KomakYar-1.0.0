// Shared helpers: DOM, text, dates, storage, native bridge, toast, modals.
export function h(tag, a) {
  const el = document.createElement(tag);
  if (a) for (const k in a) {
    const v = a[k];
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v; // trusted static SVG only
    else if (k === 'st') { for (const s in v) el.style[s] = v[s]; }
    else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
  return el;
}
function add(el, c) {
  if (c == null || c === false) return;
  if (Array.isArray(c)) { for (let i = 0; i < c.length; i++) add(el, c[i]); return; }
  el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
}
export const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };
export const $ = (s, r) => (r || document).querySelector(s);
export const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

const FA = '۰۱۲۳۴۵۶۷۸۹';
export const fa = (s) => String(s).replace(/\d/g, (d) => FA[d]);
export const unfa = (s) => String(s).replace(/[۰-۹]/g, (d) => FA.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
export const pad2 = (n) => (n < 10 ? '0' : '') + n;
export function debounce(fn, ms) { let t; return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(null, a), ms); }; }
export function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---- Persian text normalisation (search) ---- */
export function norm(s, keepZ) {
  s = unfa(String(s || '').toLowerCase())
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[ةۀ]/g, 'ه').replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/ئ/g, 'ی')
    .replace(/[‍‎‏]/g, '')
    .replace(/‌/g, keepZ ? ' ' : '')
    .replace(/[.,;:!?؟،؛()\[\]{}«»"'\-–—_\/\\|…•*+=<>]/g, ' ')
    .replace(/\s+/g, ' ').trim();
  return s;
}
export function tokens(s) {
  const a = norm(s).split(' '), b = norm(s, true).split(' '), seen = {}, out = [];
  a.concat(b).forEach((t) => { if (t && !seen[t]) { seen[t] = 1; out.push(t); } });
  return out;
}

/* ---- Jalali date ---- */
const div = (a, b) => ~~(a / b);
export function toJalali(gy, gm, gd) {
  const g = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = gy <= 1600 ? 0 : 979;
  gy -= gy <= 1600 ? 621 : 1600;
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 365 * gy + div(gy2 + 3, 4) - div(gy2 + 99, 100) + div(gy2 + 399, 400) - 80 + gd + g[gm - 1];
  jy += 33 * div(days, 12053); days %= 12053;
  jy += 4 * div(days, 1461); days %= 1461;
  if (days > 365) { jy += div(days - 1, 365); days = (days - 1) % 365; }
  const jm = days < 186 ? 1 + div(days, 31) : 7 + div(days - 186, 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}
export const JM = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const WD = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
export function jDate(d, withDay) {
  d = d || new Date();
  const j = toJalali(d.getFullYear(), d.getMonth() + 1, d.getDate());
  return (withDay ? WD[d.getDay()] + ' ' : '') + fa(j[2]) + ' ' + JM[j[1] - 1] + ' ' + fa(j[0]);
}
export function jISO(iso) { if (!iso) return ''; const p = String(iso).split('-'); if (p.length < 3) return ''; const j = toJalali(+p[0], +p[1], +p[2]); return fa(j[0] + '/' + pad2(j[1]) + '/' + pad2(j[2])); }
export const dayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };

/* ---- storage (localStorage with in-memory fallback; NOT encrypted) ---- */
const P = 'ky1:';
const mem = {};
let ls = null;
try { ls = window.localStorage; ls.setItem(P + '_t', '1'); ls.removeItem(P + '_t'); } catch (e) { ls = null; }
export const store = {
  persistent: !!ls,
  get(k, d) { try { const v = ls ? ls.getItem(P + k) : mem[k]; return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { const s = JSON.stringify(v); mem[k] = s; try { if (ls) ls.setItem(P + k, s); } catch (e) { return false; } return true; },
  del(k) { delete mem[k]; try { if (ls) ls.removeItem(P + k); } catch (e) { /* ignore */ } },
  keys() { const r = []; try { if (ls) for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (k && k.indexOf(P) === 0) r.push(k.slice(P.length)); } else for (const k in mem) r.push(k); } catch (e) { /* ignore */ } return r; },
  exportAll() { const o = {}; store.keys().forEach((k) => { if (k !== 'pin') o[k] = store.get(k); }); return o; },
  importAll(o) { Object.keys(o || {}).forEach((k) => { if (k !== 'pin' && /^[a-z0-9_-]{1,40}$/i.test(k)) store.set(k, o[k]); }); },
  wipe() { store.keys().forEach((k) => store.del(k)); },
};

/* ---- native bridge (all calls guarded; browser fallbacks for tests/desktop) ---- */
const B = window.KYBridge;
const hold = () => { window.__kySkip = Date.now() + 120000; }; // do not re-lock when returning from dialer/share/print
export const bridge = {
  has: !!B,
  dial(n) {
    n = String(n).replace(/[^0-9+*#]/g, '');
    if (!n) return;
    hold();
    try { if (B && B.dial) B.dial(n); else window.location.href = 'tel:' + n; } catch (e) { toast('باز کردن شماره‌گیر ممکن نشد.'); }
  },
  share(t) {
    hold();
    try {
      if (B && B.share) B.share(String(t));
      else if (navigator.share) navigator.share({ text: String(t) });
      else copyText(t);
    } catch (e) { toast('اشتراک‌گذاری ممکن نشد.'); }
  },
  print(name) { hold(); try { if (B && B.print) B.print(String(name || 'KomakYar')); else window.print(); } catch (e) { toast('چاپ ممکن نشد.'); } },
  keepOn(on) { try { if (B && B.keepOn) B.keepOn(!!on); } catch (e) { /* ignore */ } },
  exit() { try { if (B && B.exit) B.exit(); } catch (e) { /* ignore */ } },
  torch(on) { try { if (B && B.torch) return !!B.torch(!!on); } catch (e) { /* ignore */ } return false; },
};
export function copyText(t) {
  try {
    const ta = h('textarea', { class: 'sr-copy', readonly: true }); ta.value = String(t); document.body.appendChild(ta); ta.select();
    const ok = document.execCommand && document.execCommand('copy'); document.body.removeChild(ta);
    toast(ok ? 'کپی شد.' : 'کپی نشد؛ متن را دستی انتخاب کنید.');
  } catch (e) { toast('کپی نشد.'); }
}

/* ---- toast ---- */
let toastEl = null, toastT = 0;
export function toast(msg, ms) {
  if (!toastEl) { toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(toastEl); }
  toastEl.textContent = msg; toastEl.className = 'toast on';
  clearTimeout(toastT); toastT = setTimeout(() => { toastEl.className = 'toast'; }, ms || 2600);
}

/* ---- modal stack ---- */
const modals = [];
export function openModal(title, body, opts) {
  opts = opts || {};
  const m = { onClose: opts.onClose };
  const close = () => closeModal(m);
  m.el = h('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true', 'aria-label': title || '' },
    h('div', { class: 'modal' + (opts.full ? ' full' : '') },
      h('div', { class: 'modal-h' }, h('h2', { text: title || '' }), h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'بستن', onclick: close, text: '✕' })),
      h('div', { class: 'modal-b' }, body)));
  m.el.addEventListener('click', (e) => { if (e.target === m.el && !opts.sticky) close(); });
  document.body.appendChild(m.el); modals.push(m);
  return { close, el: m.el };
}
function closeModal(m) {
  const i = modals.indexOf(m); if (i < 0) return;
  modals.splice(i, 1); if (m.el.parentNode) m.el.parentNode.removeChild(m.el);
  if (m.onClose) { try { m.onClose(); } catch (e) { /* ignore */ } }
}
export function closeTopModal() { if (!modals.length) return false; closeModal(modals[modals.length - 1]); return true; }
export const modalOpen = () => modals.length > 0;
export function confirmBox(title, msg, okText, onOk, danger) {
  let mm;
  mm = openModal(title, h('div', null, h('p', { text: msg }),
    h('div', { class: 'row-end' },
      h('button', { class: 'btn', type: 'button', onclick: () => mm.close(), text: 'انصراف' }),
      h('button', { class: 'btn ' + (danger ? 'danger' : 'primary'), type: 'button', onclick: () => { mm.close(); onOk(); }, text: okText || 'تأیید' }))));
}

/* ---- per-view cleanup hooks (timers, sensors, audio) ---- */
const leaveFns = [];
export const onLeave = (f) => { leaveFns.push(f); };
export function runLeave() { while (leaveFns.length) { try { leaveFns.pop()(); } catch (e) { /* ignore */ } } }
