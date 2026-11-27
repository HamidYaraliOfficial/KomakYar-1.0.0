import { h, fa, store, bridge, toast, jISO, jDate, openModal, confirmBox, copyText } from './lib.js';
import { D, G, CATS, SRCV, VERSION } from './data.js';
import { a, secHead, chips, field, textInput, disclaimer, ic, tile, dialRow } from './ui.js';
import { getS, setS, applySettings } from './settings.js';
import { go } from './router.js';

export function moreView() {
  const t = h('div', { class: 'tiles' });
  [['/bookmarks', 'star', 'نشان‌شده‌ها'], ['/learn', 'book', 'آموزش و آزمون'], ['/checklists', 'check', 'چک‌لیست‌ها'], ['/numbers', 'phone', 'شماره‌ها'], ['/settings', 'settings', 'تنظیمات'], ['/sources', 'info', 'منابع و اعتبار'], ['/privacy', 'lock', 'حریم خصوصی'], ['/about', 'info', 'دربارهٔ کمک‌یار']].forEach((x) => t.appendChild(tile(x[0], x[1], x[2])));
  return h('div', null, h('h1', { class: 'pt', text: 'بیشتر' }), t);
}

export function settingsView() {
  const s = getS(), root = h('div', null, h('h1', { class: 'pt', text: 'تنظیمات' }));
  root.appendChild(h('div', { class: 'card' }, h('h2', { text: 'ظاهر' }),
    h('p', { class: 'fl', text: 'تم:' }), chips([{ v: 'auto', t: 'خودکار' }, { v: 'light', t: 'روشن' }, { v: 'dark', t: 'تیره' }, { v: 'contrast', t: 'کنتراست بالا' }], s.theme, (v) => setS('theme', v), 'تم'),
    h('p', { class: 'fl', text: 'اندازهٔ نوشته:' }), chips([{ v: '0', t: 'کوچک' }, { v: '1', t: 'معمولی' }, { v: '2', t: 'بزرگ' }, { v: '3', t: 'خیلی بزرگ' }], String(s.fs), (v) => setS('fs', +v), 'اندازه نوشته'),
    toggle('حالت ساده (متن درشت‌تر، صفحهٔ خلوت‌تر)', s.simple, (v) => setS('simple', v)),
    toggle('حالت ذخیرهٔ انرژی (تم تیره، بدون انیمیشن)', s.saver, (v) => { setS('saver', v); if (v) bridge.keepOn(false); }),
    toggle('روشن ماندن صفحه هنگام خواندن راهنما', s.keepAwake, (v) => { setS('keepAwake', v); bridge.keepOn(v); })));
  root.appendChild(pinCard());
  root.appendChild(h('div', { class: 'card' }, h('h2', { text: 'داده‌های شما' }), h('p', { class: 'muted small', text: 'همه‌چیز فقط روی همین گوشی در حافظهٔ برنامه ذخیره می‌شود و رمزگذاری نمی‌شود. بک‌آپ خودکار اندروید خاموش است.' }),
    h('button', { class: 'btn', type: 'button', text: 'خروجی گرفتن (متن JSON)', onclick: exportData }), ' ',
    h('button', { class: 'btn', type: 'button', text: 'وارد کردن از متن', onclick: importData }), ' ',
    h('button', { class: 'btn danger', type: 'button', text: 'حذف همهٔ داده‌ها', onclick: () => confirmBox('حذف همهٔ داده‌ها', 'همهٔ تنظیمات، نشان‌ها، کیف، برنامهٔ خانواده، یادداشت‌ها و امتیازها پاک می‌شود. ادامه می‌دهید؟', 'حذف کن', () => { store.wipe(); applySettings(); toast('همه‌چیز حذف شد.'); go('/'); location.reload(); }, true) })));
  const diag = (window.KY && window.KY.errors) || [];
  root.appendChild(h('div', { class: 'card' }, h('h2', { text: 'اطلاعات فنی' }), h('pre', { class: 'diag', dir: 'ltr', text: ['نسخه ' + VERSION, 'ذخیره‌سازی ماندگار: ' + (store.persistent ? 'بله' : 'خیر (فقط حافظهٔ موقت)'), 'پل بومی: ' + (bridge.has ? 'متصل' : 'ندارد'), navigator.userAgent, diag.length ? 'خطاها:\n' + diag.join('\n') : 'خطایی ثبت نشده'].join('\n') })));
  return root;
}
function toggle(label, on, set) {
  const b = h('button', { type: 'button', class: 'switch' + (on ? ' on' : ''), role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': label }, h('span', { class: 'knob' }));
  b.addEventListener('click', () => { on = !on; b.className = 'switch' + (on ? ' on' : ''); b.setAttribute('aria-checked', on ? 'true' : 'false'); set(on); });
  return h('div', { class: 'trow' }, h('span', { text: label }), b);
}
function exportData() {
  const txt = JSON.stringify(store.exportAll());
  const ta = h('textarea', { class: 'preview', rows: 8, readonly: true, dir: 'ltr' }); ta.value = txt;
  openModal('خروجی داده‌ها', h('div', null, h('p', { class: 'muted small', text: 'این متن شامل اطلاعات شخصی شماست؛ با دقت ذخیره یا ارسال کنید. قفل رمز در خروجی نیست.' }), ta,
    h('div', { class: 'row-end' }, h('button', { class: 'btn', type: 'button', text: 'کپی', onclick: () => copyText(txt) }), h('button', { class: 'btn primary', type: 'button', text: 'اشتراک‌گذاری', onclick: () => bridge.share(txt) }))));
}
function importData() {
  const ta = h('textarea', { class: 'preview', rows: 8, dir: 'ltr', placeholder: 'متن JSON را اینجا بچسبانید' }); let m;
  m = openModal('وارد کردن داده‌ها', h('div', null, h('p', { class: 'muted small', text: 'داده‌های هم‌نام جایگزین می‌شوند.' }), ta, h('button', { class: 'btn primary', type: 'button', text: 'وارد کن', onclick: () => { try { const o = JSON.parse(ta.value); if (!o || typeof o !== 'object') throw new Error('x'); store.importAll(o); m.close(); toast('وارد شد.'); location.reload(); } catch (e) { toast('متن معتبر نیست.'); } } })));
}

/* ---- PIN (UI lock only; not encryption) ---- */
const enc = (s) => { const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255; return a; };
const hex = (buf) => Array.prototype.map.call(new Uint8Array(buf), (b) => (b < 16 ? '0' : '') + b.toString(16)).join('');
export const pinSupported = () => !!(window.crypto && window.crypto.subtle && window.crypto.getRandomValues);
function derive(pin, saltHex) {
  const salt = new Uint8Array(saltHex.match(/../g).map((x) => parseInt(x, 16)));
  return window.crypto.subtle.importKey('raw', enc(pin), { name: 'PBKDF2' }, false, ['deriveBits']).then((k) => window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 60000, hash: 'SHA-256' }, k, 256)).then(hex);
}
export const hasPin = () => !!store.get('pin', null);
export function verifyPin(pin) { const p = store.get('pin', null); if (!p) return Promise.resolve(true); return derive(pin, p.s).then((x) => x === p.h); }
function pinCard() {
  const card = h('div', { class: 'card' }, h('h2', { text: 'قفل رمز برنامه (اختیاری)' }), h('p', { class: 'muted small', text: 'فقط ورود به برنامه را قفل می‌کند و داده‌ها را رمزگذاری نمی‌کند. دکمه‌های تماس اضطراری روی صفحهٔ قفل همیشه در دسترس‌اند. در صورت فراموشی رمز، تنها راه حذف همهٔ داده‌هاست.' }));
  const out = h('div'); card.appendChild(out);
  function draw() {
    out.textContent = '';
    if (!pinSupported()) { out.appendChild(h('p', { class: 'muted', text: 'این دستگاه از رمزنگاری لازم پشتیبانی نمی‌کند؛ قفل رمز در دسترس نیست.' })); return; }
    if (hasPin()) out.appendChild(h('div', { class: 'row-end' }, h('button', { class: 'btn', type: 'button', text: 'تغییر رمز', onclick: setPin }), h('button', { class: 'btn danger', type: 'button', text: 'برداشتن قفل', onclick: () => confirmBox('برداشتن قفل', 'قفل رمز برداشته شود؟', 'بردار', () => { store.del('pin'); draw(); toast('قفل برداشته شد.'); }, true) })));
    else out.appendChild(h('button', { class: 'btn primary', type: 'button', text: 'تنظیم رمز (۴ تا ۸ رقم)', onclick: setPin }));
  }
  function setPin() {
    const i1 = h('input', { type: 'password', inputmode: 'numeric', maxlength: 8, 'aria-label': 'رمز', autocomplete: 'off' }), i2 = h('input', { type: 'password', inputmode: 'numeric', maxlength: 8, 'aria-label': 'تکرار رمز', autocomplete: 'off' }); let m;
    m = openModal('تنظیم رمز', h('div', null, field('رمز (۴ تا ۸ رقم)', i1), field('تکرار رمز', i2), h('button', { class: 'btn primary', type: 'button', text: 'ذخیره', onclick: () => {
      const a1 = i1.value.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); if (!/^\d{4,8}$/.test(a1)) { toast('رمز باید ۴ تا ۸ رقم باشد.'); return; } if (a1 !== i2.value.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))) { toast('تکرار رمز یکسان نیست.'); return; }
      const sb = window.crypto.getRandomValues(new Uint8Array(16)), sh = hex(sb); derive(a1, sh).then((x) => { store.set('pin', { s: sh, h: x }); m.close(); draw(); toast('قفل فعال شد.'); }).catch(() => toast('ذخیرهٔ رمز ناموفق بود.'));
    } })));
  }
  draw(); return card;
}
export function lockScreen(onOk) {
  let val = ''; let fails = 0, until = 0;
  const dots = h('div', { class: 'dots', 'aria-live': 'polite' }), msg = h('p', { class: 'status', text: '' });
  const drawDots = () => { dots.textContent = ''; for (let i = 0; i < Math.max(4, val.length); i++) dots.appendChild(h('span', { class: 'dot' + (i < val.length ? ' on' : '') })); };
  const root = h('div', { class: 'lock', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'قفل برنامه' }, h('h1', { text: 'کمک‌یار قفل است' }), dots, msg);
  const press = (k) => {
    if (Date.now() < until) { msg.textContent = 'کمی صبر کنید و دوباره امتحان کنید.'; return; }
    if (k === 'ok') { if (val.length < 4) return; verifyPin(val).then((ok) => { if (ok) { onOk(); } else { fails++; val = ''; drawDots(); msg.textContent = 'رمز نادرست است.'; if (fails >= 5) { until = Date.now() + 30000; fails = 0; msg.textContent = 'تلاش‌های ناموفق زیاد بود؛ ۳۰ ثانیه صبر کنید.'; } } }); return; }
    if (k === 'del') val = val.slice(0, -1); else if (val.length < 8) val += k; drawDots();
  };
  const pad = h('div', { class: 'pad' });
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].forEach((k) => pad.appendChild(h('button', { type: 'button', class: 'key' + (k === 'ok' ? ' ok' : ''), 'aria-label': k === 'del' ? 'حذف' : k === 'ok' ? 'ورود' : k, onclick: () => press(k), text: k === 'del' ? '⌫' : k === 'ok' ? 'ورود' : fa(k) })));
  root.appendChild(pad);
  root.appendChild(h('p', { class: 'muted small', text: 'تماس اضطراری (فقط شماره‌گیر باز می‌شود):' }));
  root.appendChild(dialRow(['115', '110', '125'], true));
  root.appendChild(h('button', { class: 'btn danger small', type: 'button', text: 'رمز را فراموش کرده‌ام (حذف همهٔ داده‌ها)', onclick: () => confirmBox('حذف همهٔ داده‌ها', 'برای برداشتن قفل، همهٔ داده‌های برنامه حذف می‌شود. ادامه می‌دهید؟', 'حذف کن', () => { store.wipe(); location.reload(); }, true) }));
  drawDots(); return root;
}

export function sourcesView() {
  const use = {}; D.guides.forEach((g) => g.sources.forEach((s) => { const k = s.org + '|' + s.title; (use[k] = use[k] || { s, n: 0 }).n++; }));
  const rows = Object.keys(use).map((k) => use[k]).sort((x, y) => y.n - x.n);
  const cnt = { read: 0, listed: 0, org: 0 }; rows.forEach((r) => { cnt[r.s.v] = (cnt[r.s.v] || 0) + 1; });
  const root = h('div', null, h('h1', { class: 'pt', text: 'منابع و اعتبار محتوا' }),
    h('div', { class: 'box warn' }, h('h3', { text: 'مهم' }), h('p', { text: 'محتوای کمک‌یار از منابع نام‌برده تهیه شده و توسط پزشک یا متخصص ایمنی بازبینی نشده است. این اپ جایگزین آموزش حضوری، پزشک، اورژانس یا دستور مراجع رسمی نیست.' })),
    h('div', { class: 'card' }, h('h2', { text: 'روش کار' }), h('ul', { class: 'plain' }, ['فقط از سازمان‌های معتبر (AHA، صلیب سرخ، IFRC، ICRC، WHO، CDC، Ready.gov و…) استفاده شده است.', 'اعداد و ترتیب مراحل کلیدی (مثل CPR و گرفتگی گلو) با صفحات رسمی همان‌ها تطبیق داده شد.', 'هر راهنما وضعیت «بازبینی نشده» و تاریخ تهیه دارد.', 'دوز دارو، دستور نظامی، خنثی‌سازی مهمات و شناسایی ماده شیمیایی از بو عمداً نیامده است.', 'اگر منبعی دقیقاً ادعایی را پشتیبانی نمی‌کرد، آن ادعا نوشته نشد.'].map((t) => h('li', { text: t })))),
    h('div', { class: 'card' }, h('h2', { text: 'سطح راستی‌آزمایی منابع' }), h('p', { text: fa(cnt.read) + ' منبع: ' + SRCV.read }), h('p', { text: fa(cnt.listed) + ' منبع: ' + SRCV.listed }), h('p', { text: fa(cnt.org) + ' منبع: ' + SRCV.org })));
  root.appendChild(secHead('فهرست منابع (' + fa(rows.length) + ')'));
  const ul = h('ul', { class: 'srcs' });
  rows.forEach((r) => ul.appendChild(h('li', null, h('strong', { text: r.s.org }), ' — ' + r.s.title + (r.s.year ? ' (' + fa(r.s.year) + ')' : ''), h('div', { class: 'muted small', text: SRCV[r.s.v] + ' | در ' + fa(r.n) + ' راهنما' }), r.s.url ? h('div', { class: 'url', dir: 'ltr', text: r.s.url }) : null)));
  root.appendChild(ul);
  root.appendChild(h('p', { class: 'muted small', text: 'تاریخ تهیهٔ محتوا: ' + jISO('2026-11-23') + ' | شمارهٔ ۱۱۲ هلال‌احمر تا راستی‌آزمایی با مرجع رسمی غیرفعال است.' }));
  return root;
}
export function privacyView() {
  return h('div', null, h('h1', { class: 'pt', text: 'حریم خصوصی' }), h('div', { class: 'card' }, h('ul', { class: 'plain' }, [
    'کمک‌یار هیچ مجوزی از اندروید نمی‌خواهد؛ نه اینترنت، نه موقعیت، نه دوربین، نه میکروفون، نه مخاطبین.',
    'هیچ داده‌ای به جایی ارسال نمی‌شود؛ هیچ تحلیل‌گر، تبلیغ یا ردیاب وجود ندارد و برنامه کاملاً آفلاین است.',
    'اطلاعات شما (برنامهٔ خانواده، یادداشت‌ها، کیف، امتیازها) فقط در حافظهٔ همین برنامه روی گوشی ذخیره می‌شود و رمزگذاری نمی‌شود.',
    'قفل رمز اختیاری فقط ورود به برنامه را قفل می‌کند و داده‌ها را رمزگذاری نمی‌کند.',
    'بک‌آپ خودکار اندروید برای برنامه خاموش است؛ با حذف برنامه داده‌ها از بین می‌روند. از «خروجی گرفتن» در تنظیمات استفاده کنید.',
    'دکمهٔ تماس فقط صفحهٔ شماره‌گیر را باز می‌کند و بدون اقدام شما تماسی برقرار نمی‌شود.',
    'اشتراک‌گذاری فقط با انتخاب شما و از طریق منوی اشتراک‌گذاری اندروید انجام می‌شود.',
    'چراغ‌قوه از طریق سامانهٔ اندروید روشن می‌شود و نیاز به مجوز دوربین ندارد؛ در برخی دستگاه‌ها ممکن است در دسترس نباشد.'].map((t) => h('li', { text: t })))), disclaimer());
}
export function aboutView() {
  return h('div', null, h('h1', { class: 'pt', text: 'دربارهٔ کمک‌یار' }), h('div', { class: 'card' },
    h('p', { text: 'کمک‌یار (KomakYar) راهنمای آفلاین آمادگی اضطراری، کمک‌های اولیه و ایمنی غیرنظامی برای ایران است.' }), h('p', { text: 'نسخه ' + fa(VERSION) + ' | ' + fa(D.guides.length) + ' راهنما' }), h('p', { text: 'سازنده: حمید یارعلی' }),
    h('h3', { text: 'محدودیت‌های این نسخه' }), h('ul', { class: 'plain' }, ['محتوا بازبینی پزشکی یا تخصصی نشده است.', 'زبان برنامه فقط فارسی است.', 'مختصات را باید خودتان وارد کنید (بدون مجوز موقعیت).', 'داده‌های ذخیره‌شده رمزگذاری نمی‌شوند.', 'شمارهٔ ۱۱۲ غیرفعال و شمارهٔ شرکت‌های خدماتی با تأیید محدود است.', 'این نسخه روی دستگاه واقعی اندروید آزموده نشده است؛ پیش از اتکا آن را روی گوشی خودتان امتحان کنید.'].map((t) => h('li', { text: t }))),
    h('h3', { text: 'مجوزها' }), h('p', { class: 'small', text: 'فونت وزیرمتن (Vazirmatn) با مجوز SIL Open Font License 1.1 استفاده شده است؛ متن مجوز در پوشهٔ fonts همراه برنامه است.' })), disclaimer());
}
export function onboarding(done) {
  const slides = [
    ['کمک‌یار چیست؟', 'راهنمای آفلاین کمک‌های اولیه، آمادگی بحران و ایمنی. همهٔ محتوا داخل برنامه است و اینترنت نمی‌خواهد.'],
    ['مهم: جایگزین اورژانس نیست', 'در خطر جانی فوراً با ۱۱۵ (اورژانس)، ۱۱۰ (پلیس) یا ۱۲۵ (آتش‌نشانی) تماس بگیرید. محتوا بازبینی پزشکی نشده و جایگزین آموزش حضوری یا دستور مراجع رسمی نیست.'],
    ['حریم خصوصی', 'برنامه هیچ مجوزی نمی‌خواهد و داده‌ای نمی‌فرستد. دکمه‌های تماس فقط شماره‌گیر را باز می‌کنند و تماس را خودتان برقرار می‌کنید.'],
  ];
  let i = 0; const root = h('div', { class: 'onb', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'خوش‌آمدید' });
  function draw() {
    root.textContent = '';
    root.appendChild(h('div', { class: 'onb-in' }, h('h1', { text: slides[i][0] }), h('p', { text: slides[i][1] }),
      h('div', { class: 'dots' }, slides.map((s, n) => h('span', { class: 'dot' + (n === i ? ' on' : '') }))),
      h('button', { class: 'btn primary big', type: 'button', text: i + 1 < slides.length ? 'بعدی' : 'متوجه شدم و ادامه می‌دهم', onclick: () => { if (i + 1 < slides.length) { i++; draw(); } else { store.set('onb', 1); done(); } } })));
  }
  draw(); return root;
}
