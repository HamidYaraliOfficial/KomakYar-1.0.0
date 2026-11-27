import { h, fa, unfa, pad2, store, bridge, toast, jDate, uid, openModal, confirmBox, onLeave, copyText, WD } from './lib.js';
import { a, secHead, chips, tile, ic, field, textInput, textArea, emptyState, disclaimer } from './ui.js';
import { getS, setS } from './settings.js';
import { go } from './router.js';

let torchOn = false, sirenStop = null;
export function stopHazards() {
  if (sirenStop) { sirenStop(); }
  if (torchOn) { bridge.torch(false); torchOn = false; }
  bridge.keepOn(getS().keepAwake);
}
const AC = () => window.AudioContext || window.webkitAudioContext;

export function toolsHub() {
  const t = h('div', { class: 'tiles' });
  [['/tool/torch', 'light', 'چراغ‌قوه و نور صفحه', 'نور اضطراری'], ['/tool/compass', 'compass', 'قطب‌نما', 'جهت‌یابی تقریبی'], ['/tool/stopwatch', 'timer', 'کرنومتر', 'زمان‌سنجی'], ['/tool/timer', 'clock', 'تایمر', 'با هشدار'],
    ['/tool/siren', 'siren', 'آلارم صوتی', 'جلب توجه'], ['/tool/location', 'pin', 'متن موقعیت', 'برای اشتراک‌گذاری'], ['/tool/radio', 'radio', 'راهنمای رادیو', 'منابع مستقل'], ['/tool/clock', 'clock', 'زمان و تاریخ', 'شمسی و میلادی'],
    ['/tool/calc', 'calc', 'محاسبهٔ زمان مسیر', 'از داده‌های خودتان'], ['/notes', 'note', 'یادداشت آفلاین', 'ذخیره روی گوشی'], ['/bag', 'bag', 'کیف اضطراری', 'فهرست و وزن'], ['/plan', 'plan', 'دفترچهٔ اطلاعات اضطراری', 'برنامهٔ خانواده'], ['/numbers', 'phone', 'دفترچهٔ شماره‌ها', 'قابل ویرایش']].forEach((x) => t.appendChild(tile(x[0], x[1], x[2], x[3])));
  const s = getS();
  return h('div', null, h('h1', { class: 'pt', text: 'ابزارها' }), t,
    h('div', { class: 'card' }, h('h2', { text: 'حالت ذخیرهٔ انرژی' }), h('p', { class: 'muted small', text: 'تم تیره، حذف انیمیشن‌ها و عدم نگه‌داشتن صفحه روشن. باتری را برای شرایط بحران حفظ می‌کند.' }),
      h('button', { class: 'btn ' + (s.saver ? 'on' : ''), type: 'button', id: 'saver-btn', 'aria-pressed': s.saver ? 'true' : 'false', text: s.saver ? 'روشن است — خاموش کن' : 'روشن کن', onclick: (e) => { const on = !getS().saver; setS('saver', on); if (on) bridge.keepOn(false); e.target.textContent = on ? 'روشن است — خاموش کن' : 'روشن کن'; e.target.setAttribute('aria-pressed', on ? 'true' : 'false'); } })),
    disclaimer());
}
export function toolView(name) {
  const f = { torch, compass, stopwatch, timer, siren, location, radio, clock, calc }[name];
  return f ? f() : h('div', null, h('p', { text: 'ابزار پیدا نشد.' }), a('/tools', 'btn', 'بازگشت'));
}
const page = (title, kids, note) => h('div', null, h('h1', { class: 'pt', text: title }), note ? h('p', { class: 'muted', text: note }) : null, kids);

/* ---- torch & screen light ---- */
function torch() {
  const st = h('p', { class: 'status', 'aria-live': 'polite', text: torchOn ? 'چراغ‌قوه روشن است.' : 'چراغ‌قوه خاموش است.' });
  const btn = h('button', { class: 'btn big' + (torchOn ? ' on' : ' primary'), type: 'button', text: torchOn ? 'خاموش‌کردن چراغ‌قوه' : 'روشن‌کردن چراغ‌قوه', onclick: () => {
    const want = !torchOn, ok = bridge.torch(want);
    if (!ok) { toast('چراغ‌قوهٔ دوربین در دسترس نیست؛ از «نور صفحه» استفاده کنید.', 3500); screenLight(); return; }
    torchOn = want; btn.textContent = torchOn ? 'خاموش‌کردن چراغ‌قوه' : 'روشن‌کردن چراغ‌قوه'; btn.className = 'btn big' + (torchOn ? ' on' : ' primary'); st.textContent = torchOn ? 'چراغ‌قوه روشن است.' : 'چراغ‌قوه خاموش است.';
  } });
  onLeave(() => { if (torchOn) { bridge.torch(false); torchOn = false; } });
  return page('چراغ‌قوه و نور صفحه', h('div', null, btn, st, h('button', { class: 'btn big', type: 'button', text: 'نور صفحه (جایگزین)', onclick: screenLight }),
    h('p', { class: 'muted small', text: 'چراغ‌قوه ممکن است روی همهٔ دستگاه‌ها در دسترس نباشد. با خروج از این صفحه خاموش می‌شود. نور صفحه باتری زیادی مصرف می‌کند.' })));
}
function screenLight() {
  const box = h('div', { class: 'light-screen' });
  const set = (bg, fg) => { box.style.background = bg; box.style.color = fg; };
  set('#ffffff', '#000');
  bridge.keepOn(true);
  const cols = [['سفید', '#ffffff', '#000'], ['کهربایی', '#ffb74d', '#000'], ['قرمز (دید شب)', '#b71c1c', '#fff']];
  openModal('نور صفحه', h('div', null, box, h('div', { class: 'row-end' }, cols.map((c) => h('button', { class: 'btn', type: 'button', text: c[0], onclick: () => set(c[1], c[2]) })))), { full: true, onClose: () => bridge.keepOn(getS().keepAwake) });
}

/* ---- compass ---- */
function compass() {
  const rose = h('div', { class: 'rose', 'aria-hidden': 'true' }, ['شمال', '·', 'شرق', '·', 'جنوب', '·', 'غرب', '·'].map((l, i) => h('span', { class: 'cd cd' + i, text: l })));
  const needle = h('div', { class: 'needle', 'aria-hidden': 'true' });
  const deg = h('div', { class: 'deg', 'aria-live': 'off', text: '—' }), card = h('div', { class: 'cardn', text: '' }), msg = h('p', { class: 'status', text: 'در حال خواندن حسگر جهت…' });
  let sx = 0, sy = 0, got = false, first = true;
  const dirs = ['شمال', 'شمال‌شرق', 'شرق', 'جنوب‌شرق', 'جنوب', 'جنوب‌غرب', 'غرب', 'شمال‌غرب'];
  const on = (e) => {
    let hd = null;
    if (typeof e.webkitCompassHeading === 'number') hd = e.webkitCompassHeading; else if (typeof e.alpha === 'number') hd = 360 - e.alpha;
    if (hd == null) return;
    hd = (hd + ((window.screen && window.screen.orientation && window.screen.orientation.angle) || 0) + 360) % 360;
    const r = hd * Math.PI / 180; if (first) { sx = Math.sin(r); sy = Math.cos(r); first = false; } else { sx = 0.85 * sx + 0.15 * Math.sin(r); sy = 0.85 * sy + 0.15 * Math.cos(r); }
    const s = (Math.atan2(sx, sy) * 180 / Math.PI + 360) % 360;
    got = true; msg.textContent = e.absolute === false ? 'جهت نسبی است و ممکن است دقیق نباشد.' : '';
    rose.style.transform = 'rotate(' + (-s).toFixed(1) + 'deg)'; deg.textContent = fa(Math.round(s)) + '°'; card.textContent = dirs[Math.round(s / 45) % 8];
  };
  window.addEventListener('deviceorientationabsolute', on, true); window.addEventListener('deviceorientation', on, true);
  const t = setTimeout(() => { if (!got) msg.textContent = 'حسگر جهت در این دستگاه در دسترس نیست یا داده‌ای نمی‌دهد.'; }, 2500);
  onLeave(() => { clearTimeout(t); window.removeEventListener('deviceorientationabsolute', on, true); window.removeEventListener('deviceorientation', on, true); });
  return page('قطب‌نما', h('div', null, h('div', { class: 'compass' }, rose, needle), deg, card, msg,
    h('div', { class: 'box warn' }, h('p', { text: 'قطب‌نمای گوشی تقریبی است و ممکن است خطا داشته باشد. گوشی را افقی و دور از فلز، آهن‌ربا و دستگاه‌های برقی نگه دارید و برای کالیبره‌کردن آن را در هوا به شکل ۸ بچرخانید. برای مسیرهای مهم به نقشه و قطب‌نمای واقعی تکیه کنید.' }))));
}

/* ---- stopwatch ---- */
function stopwatch() {
  let t0 = 0, acc = 0, iv = 0, laps = []; const out = h('div', { class: 'big-time', 'aria-live': 'off', text: fmt(0) }), lapsEl = h('ol', { class: 'laps' });
  function fmt(ms) { const s = Math.floor(ms / 1000), m = Math.floor(s / 60), c = Math.floor((ms % 1000) / 10); return fa(pad2(Math.floor(m / 60)) + ':' + pad2(m % 60) + ':' + pad2(s % 60) + '٫' + pad2(c)).replace('٫', '.'); }
  const now = () => acc + (t0 ? Date.now() - t0 : 0);
  const tick = () => { out.textContent = fmt(now()); };
  const go1 = h('button', { class: 'btn big primary', type: 'button', text: 'شروع', onclick: () => { if (t0) { acc = now(); t0 = 0; clearInterval(iv); go1.textContent = 'ادامه'; tick(); } else { t0 = Date.now(); iv = setInterval(tick, 50); go1.textContent = 'توقف'; } } });
  onLeave(() => clearInterval(iv));
  return page('کرنومتر', h('div', null, out, h('div', { class: 'row-end' }, go1,
    h('button', { class: 'btn big', type: 'button', text: 'دور', onclick: () => { laps.unshift(now()); lapsEl.insertBefore(h('li', { text: fmt(laps[0]) }), lapsEl.firstChild); } }),
    h('button', { class: 'btn big', type: 'button', text: 'صفر', onclick: () => { clearInterval(iv); t0 = 0; acc = 0; laps = []; lapsEl.textContent = ''; go1.textContent = 'شروع'; tick(); } })), lapsEl));
}

/* ---- timer ---- */
function beep(ms) {
  const C = AC(); if (!C) return; try { const ac = new C(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.4; o.connect(g); g.connect(ac.destination); o.start(); setTimeout(() => { try { o.stop(); ac.close(); } catch (e) { /* ignore */ } }, ms || 1500); } catch (e) { /* ignore */ }
}
function timer() {
  let end = 0, iv = 0, left = 0; const out = h('div', { class: 'big-time', text: fa('00:00') });
  const m = h('input', { type: 'text', inputmode: 'numeric', value: fa(5), 'aria-label': 'دقیقه', class: 'num-in' }), s = h('input', { type: 'text', inputmode: 'numeric', value: fa('00'), 'aria-label': 'ثانیه', class: 'num-in' });
  const show = (sec) => { out.textContent = fa(pad2(Math.floor(sec / 60)) + ':' + pad2(sec % 60)); };
  const stop = () => { clearInterval(iv); end = 0; };
  const start = (sec) => { stop(); left = sec; if (sec <= 0) { toast('زمان را وارد کنید.'); return; } end = Date.now() + sec * 1000; show(sec); iv = setInterval(() => { const r = Math.max(0, Math.round((end - Date.now()) / 1000)); show(r); if (r <= 0) { stop(); out.textContent = 'پایان'; beep(2000); try { if (navigator.vibrate) navigator.vibrate([400, 200, 400]); } catch (e) { /* ignore */ } toast('تایمر تمام شد.', 5000); } }, 250); };
  onLeave(stop);
  return page('تایمر', h('div', null, out, h('div', { class: 'row-end' }, h('label', null, 'دقیقه ', m), h('label', null, 'ثانیه ', s)),
    h('div', { class: 'row-end' }, [1, 5, 10, 15].map((x) => h('button', { class: 'btn', type: 'button', text: fa(x) + ' دقیقه', onclick: () => { m.value = fa(x); s.value = fa('00'); start(x * 60); } }))),
    h('div', { class: 'row-end' }, h('button', { class: 'btn big primary', type: 'button', text: 'شروع', onclick: () => start((parseInt(unfa(m.value), 10) || 0) * 60 + (parseInt(unfa(s.value), 10) || 0)) }), h('button', { class: 'btn big', type: 'button', text: 'توقف', onclick: stop }))));
}

/* ---- siren ---- */
function siren() {
  let ac = null, osc = null, iv = 0; const st = h('p', { class: 'status', 'aria-live': 'polite', text: 'خاموش' });
  const stop = () => { clearInterval(iv); try { if (osc) osc.stop(); } catch (e) { /* ignore */ } try { if (ac) ac.close(); } catch (e) { /* ignore */ } osc = ac = null; sirenStop = null; st.textContent = 'خاموش'; btn.textContent = 'روشن‌کردن آلارم'; btn.className = 'btn big primary'; };
  const btn = h('button', { class: 'btn big primary', type: 'button', text: 'روشن‌کردن آلارم', onclick: () => {
    if (osc) { stop(); return; }
    const C = AC(); if (!C) { toast('صدا در این دستگاه پشتیبانی نمی‌شود.'); return; }
    try { ac = new C(); osc = ac.createOscillator(); const g = ac.createGain(); osc.type = 'square'; g.gain.value = 0.5; osc.frequency.value = 650; osc.connect(g); g.connect(ac.destination); osc.start(); let hi = false; iv = setInterval(() => { hi = !hi; osc.frequency.value = hi ? 1000 : 650; }, 450); sirenStop = stop; st.textContent = 'روشن — برای توقف دوباره بزنید'; btn.textContent = 'خاموش‌کردن آلارم'; btn.className = 'btn big on'; } catch (e) { toast('آلارم راه‌اندازی نشد.'); stop(); }
  } });
  onLeave(stop);
  return page('آلارم صوتی', h('div', null, btn, st, h('div', { class: 'box warn' }, h('p', { text: 'فقط برای جلب توجه در خطر یا گم‌شدن استفاده کنید. صدا بلند است؛ دور از گوش کودکان و حیوانات بگذارید. استفادهٔ بی‌مورد ممکن است باعث مزاحمت شود.' }))));
}

/* ---- location text ---- */
function location() {
  const st = store.get('loc', { lat: '', lon: '', place: '', note: '', name: '', at: null }); const save = () => store.set('loc', st);
  const pv = h('textarea', { class: 'preview', rows: 8, readonly: true, 'aria-label': 'پیش‌نمایش پیام' });
  const num = (x) => parseFloat(String(unfa(x)).replace('٫', '.').replace(',', '.'));
  function build() {
    const la = num(st.lat), lo = num(st.lon), ok = isFinite(la) && isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180 && String(st.lat).trim() && String(st.lon).trim();
    const L = ['درخواست کمک (ارسال‌شده با کمک‌یار)'];
    if (st.name) L.push('نام: ' + st.name);
    L.push(ok ? 'مختصات: ' + la.toFixed(5) + ', ' + lo.toFixed(5) + (st.at ? ' (ثبت‌شده در ' + st.at + ')' : '') : 'مختصات: نامشخص');
    if (st.place) L.push('نشانی یا نشانه‌های اطراف: ' + st.place);
    if (st.note) L.push('توضیح: ' + st.note);
    L.push('زمان: ' + jDate(new Date(), true) + ' ' + pad2(new Date().getHours()) + ':' + pad2(new Date().getMinutes()));
    pv.value = L.join('\n'); return ok;
  }
  const bind = (k, label, attrs) => field(label, textInput(st[k], (v) => { st[k] = v; save(); build(); }, attrs));
  build();
  return page('متن موقعیت برای اشتراک‌گذاری', h('div', null,
    h('div', { class: 'box info' }, h('p', { text: 'این اپ مجوز موقعیت‌یابی ندارد و GPS گوشی را نمی‌خواند. مختصات را از برنامهٔ نقشه یا دستگاه GPS خود وارد کنید. موقعیت‌یابی در همهٔ شرایط تضمین‌شده نیست. هیچ پیامی بدون اقدام شما ارسال نمی‌شود.' })),
    h('div', { class: 'card' }, bind('name', 'نام شما'), bind('lat', 'عرض جغرافیایی (مثلاً ۳۵٫۶۸۹۲)', { inputmode: 'decimal', dir: 'ltr' }), bind('lon', 'طول جغرافیایی (مثلاً ۵۱٫۳۸۹۰)', { inputmode: 'decimal', dir: 'ltr' }), bind('place', 'نشانی یا نشانه‌های اطراف'), bind('note', 'توضیح وضعیت (مثلاً تعداد افراد، مصدوم)'),
      h('button', { class: 'btn', type: 'button', text: 'ثبت زمان این مختصات', onclick: () => { st.at = jDate(new Date(), true) + ' ' + pad2(new Date().getHours()) + ':' + pad2(new Date().getMinutes()); save(); build(); toast('زمان ثبت شد.'); } })),
    h('h2', { text: 'پیش‌نمایش پیام' }), pv,
    h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', text: 'اشتراک‌گذاری', onclick: () => bridge.share(pv.value) }), h('button', { class: 'btn', type: 'button', text: 'کپی', onclick: () => copyText(pv.value) }))));
}

/* ---- radio guide ---- */
function radio() {
  const st = store.get('radio', []); const save = () => store.set('radio', st); const lst = h('ul', { class: 'plain' });
  const draw = () => { lst.textContent = ''; st.forEach((r) => lst.appendChild(h('li', null, h('strong', { text: r.n }), ' — ' + r.f, ' ', h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'حذف', text: '🗑', onclick: () => { st.splice(st.indexOf(r), 1); save(); draw(); } })))); if (!st.length) lst.appendChild(h('li', { class: 'muted', text: 'ایستگاهی ثبت نشده است.' })); };
  const n = textInput('', () => { }, { placeholder: 'نام ایستگاه', 'aria-label': 'نام ایستگاه' }), f = textInput('', () => { }, { placeholder: 'فرکانس (مثلاً FM ۱۰۰٫۰)', 'aria-label': 'فرکانس' });
  draw();
  return page('راهنمای رادیو و منابع اطلاع‌رسانی مستقل', h('div', null,
    h('div', { class: 'card' }, h('h2', { text: 'چرا رادیو؟' }), h('p', { text: 'هنگام قطع اینترنت یا شبکهٔ موبایل، رادیوی باتری‌خور یا کوکی می‌تواند اطلاعیهٔ رسمی را بدون اینترنت برساند. Ready.gov و صلیب سرخ هم رادیوی باتری‌خور را در کیف اضطراری توصیه می‌کنند.' })),
    h('div', { class: 'card' }, h('h2', { text: 'طرز استفاده' }), h('ul', { class: 'plain' }, ['باتری رادیو را از پیش آزمایش و باتری یدک نگه دارید.', 'در آرامش، ایستگاه‌های رسمی و فرکانس‌شان را از منابع رسمی پیدا و اینجا یادداشت کنید؛ اپ فرکانسی را از طرف خود ادعا نمی‌کند.', 'در بحران فقط اطلاعیهٔ مراجع رسمی را دنبال و شایعه را بازنشر نکنید.', 'رادیو را در صرفه‌جویی باتری کم‌صدا و برای بازه‌های کوتاه (مثلاً هر چند ساعت) روشن کنید.'].map((t) => h('li', { text: t })))),
    h('div', { class: 'card' }, h('h2', { text: 'ایستگاه‌های من' }), lst, h('div', { class: 'row2' }, n, f), h('button', { class: 'btn primary', type: 'button', text: 'افزودن', onclick: () => { if (!n.value.trim() || !f.value.trim()) { toast('نام و فرکانس را بنویسید.'); return; } st.push({ n: n.value.trim(), f: f.value.trim() }); save(); n.value = f.value = ''; draw(); } }))));
}

/* ---- clock ---- */
function clock() {
  const t = h('div', { class: 'big-time', text: '' }), j = h('div', { class: 'cl-d' }), g = h('div', { class: 'cl-d muted' });
  const upd = () => { const d = new Date(); t.textContent = fa(pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds())); j.textContent = jDate(d, true); g.textContent = fa(d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate())) + ' (میلادی)'; };
  upd(); const iv = setInterval(upd, 1000); onLeave(() => clearInterval(iv));
  return page('زمان و تاریخ', h('div', null, t, j, g, h('p', { class: 'muted small', text: 'بر پایهٔ ساعت گوشی شما.' })));
}

/* ---- travel-time calculator ---- */
function calc() {
  let mode = 't'; const out = h('div', { class: 'big-time small', 'aria-live': 'polite', text: '—' });
  const a1 = h('input', { type: 'text', inputmode: 'decimal', 'aria-label': 'مقدار اول', dir: 'ltr' }), a2 = h('input', { type: 'text', inputmode: 'decimal', 'aria-label': 'مقدار دوم', dir: 'ltr' });
  const l1 = h('span', { text: 'مسافت (کیلومتر)' }), l2 = h('span', { text: 'سرعت (کیلومتر بر ساعت)' });
  const n = (x) => parseFloat(unfa(x).replace('٫', '.').replace(',', '.'));
  const fmtT = (hh) => { const m = Math.round(hh * 60); return fa(Math.floor(m / 60)) + ' ساعت و ' + fa(m % 60) + ' دقیقه'; };
  const run = () => { const x = n(a1.value), y = n(a2.value); if (!(x > 0) || !(y > 0)) { out.textContent = '—'; return; } out.textContent = mode === 't' ? 'زمان تقریبی: ' + fmtT(x / y) : 'مسافت تقریبی: ' + fa((x * y).toFixed(1)) + ' کیلومتر'; };
  a1.addEventListener('input', run); a2.addEventListener('input', run);
  const setMode = (m) => { mode = m; l1.textContent = m === 't' ? 'مسافت (کیلومتر)' : 'زمان (ساعت)'; l2.textContent = 'سرعت (کیلومتر بر ساعت)'; run(); };
  return page('محاسبهٔ زمان یا مسافت تقریبی', h('div', null, chips([{ v: 't', t: 'زمان = مسافت ÷ سرعت' }, { v: 'd', t: 'مسافت = سرعت × زمان' }], 'g', setMode, 'نوع محاسبه'),
    h('div', { class: 'card' }, h('label', { class: 'field' }, l1, a1), h('label', { class: 'field' }, l2, a2)), out,
    h('p', { class: 'muted small', text: 'مقدارها را خودتان وارد کنید؛ اپ سرعت پیش‌فرض ندارد. نتیجه فقط یک برآورد ساده است و توقف، شیب، ترافیک و آب‌وهوا را در نظر نمی‌گیرد.' })));
}

/* ---- notes ---- */
export function notesView() {
  const st = store.get('notes', []); const save = () => store.set('notes', st);
  const out = h('div', { class: 'list' });
  const draw = () => { out.textContent = ''; st.forEach((n) => out.appendChild(h('button', { class: 'item', type: 'button', onclick: () => edit(n) }, h('div', { class: 'item-main' }, h('div', { class: 'item-t', text: n.t || 'بدون عنوان' }), h('div', { class: 'item-s', text: (n.b || '').slice(0, 90) }))))); if (!st.length) out.appendChild(emptyState('یادداشتی ندارید.')); };
  function edit(n) {
    const isNew = !n; n = n || { id: uid(), t: '', b: '' };
    const ti = textInput(n.t, (v) => { n.t = v; }, { 'aria-label': 'عنوان' }), bo = textArea(n.b, (v) => { n.b = v; }, { rows: 8, 'aria-label': 'متن' });
    let m; m = openModal(isNew ? 'یادداشت جدید' : 'ویرایش یادداشت', h('div', null, field('عنوان', ti), field('متن', bo), h('div', { class: 'row-end' },
      !isNew ? h('button', { class: 'btn danger', type: 'button', text: 'حذف', onclick: () => { st.splice(st.indexOf(n), 1); save(); m.close(); draw(); } }) : null,
      h('button', { class: 'btn', type: 'button', text: 'اشتراک', onclick: () => bridge.share((n.t ? n.t + '\n' : '') + (n.b || '')) }),
      h('button', { class: 'btn primary', type: 'button', text: 'ذخیره', onclick: () => { if (!n.t && !n.b) { m.close(); return; } if (isNew) st.unshift(n); save(); m.close(); draw(); } }))));
  }
  draw();
  return h('div', null, h('h1', { class: 'pt', text: 'یادداشت آفلاین' }), h('p', { class: 'muted small', text: 'روی همین گوشی ذخیره می‌شود و رمزگذاری نمی‌شود.' }), h('button', { class: 'btn primary wide', type: 'button', text: 'یادداشت جدید', onclick: () => edit(null) }), out);
}
