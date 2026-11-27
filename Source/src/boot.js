/* KomakYar boot.js — ES5 only. Polyfills + startup diagnostics + emergency fallback screen. */
(function (w, d) {
  'use strict';
  var KY = (w.KY = w.KY || {});
  KY.errors = []; KY.ready = false; KY.shown = false; KY.t0 = Date.now();

  /* ---- minimal polyfills for old WebViews (Chrome 51+) ---- */
  if (!Object.entries) Object.entries = function (o) { var r = [], k; for (k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r.push([k, o[k]]); return r; };
  if (!Object.values) Object.values = function (o) { var r = [], k; for (k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r.push(o[k]); return r; };
  if (!String.prototype.padStart) String.prototype.padStart = function (n, p) { var s = String(this); p = p === undefined ? ' ' : String(p); while (s.length < n) s = p + s; return s.length > n && p.length ? s.slice(s.length - Math.max(n, 0)) : s; };
  if (!String.prototype.padEnd) String.prototype.padEnd = function (n, p) { var s = String(this); p = p === undefined ? ' ' : String(p); while (s.length < n) s += p; return s; };
  if (!Array.prototype.includes) Array.prototype.includes = function (x) { return this.indexOf(x) !== -1; };
  if (!Element.prototype.matches) Element.prototype.matches = Element.prototype.webkitMatchesSelector || Element.prototype.msMatchesSelector;
  if (!Element.prototype.closest) Element.prototype.closest = function (s) { var e = this; while (e && e.nodeType === 1) { if (e.matches(s)) return e; e = e.parentElement; } return null; };
  if (!w.requestAnimationFrame) w.requestAnimationFrame = function (f) { return setTimeout(f, 16); };

  function rec(m) { KY.errors.push(String(m).slice(0, 300)); if (KY.errors.length > 12) KY.errors.shift(); }
  function dial(n) { try { if (w.KYBridge && w.KYBridge.dial) w.KYBridge.dial(n); else w.location.href = 'tel:' + n; } catch (e) { rec(e); } }

  function show(reason) {
    if (KY.ready || KY.shown) return;
    KY.shown = true;
    var host = d.getElementById('boot') || d.body;
    host.className = 'boot-err';
    host.textContent = '';
    function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
    var box = el('div', 'boot-box');
    box.appendChild(el('h1', '', 'کمک‌یار شروع نشد'));
    box.appendChild(el('p', '', reason + ' این یک خطای فنی است؛ اگر موقعیت اضطراری دارید، مستقیم تماس بگیرید.'));
    var row = el('div', 'boot-row');
    [['110', 'پلیس ۱۱۰'], ['115', 'اورژانس ۱۱۵'], ['125', 'آتش‌نشانی ۱۲۵']].forEach(function (p) {
      var b = el('button', 'boot-btn', p[1]); b.type = 'button';
      b.addEventListener('click', function () { dial(p[0]); });
      row.appendChild(b);
    });
    box.appendChild(row);
    var retry = el('button', 'boot-btn boot-retry', 'تلاش دوباره'); retry.type = 'button';
    retry.addEventListener('click', function () { w.location.reload(); });
    box.appendChild(retry);
    var pre = el('pre', 'boot-diag');
    pre.textContent = 'نسخه ۱٫۰٫۰ | ' + (w.navigator.userAgent || '') + '\n' + KY.errors.join('\n');
    box.appendChild(pre);
    host.appendChild(box);
  }

  w.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t !== w && (t.tagName === 'SCRIPT' || t.tagName === 'LINK')) {
      rec('load failed: ' + (t.src || t.href || ''));
      show('بخشی از فایل‌های برنامه بارگذاری نشد.');
    } else {
      rec((e.message || 'error') + ' @' + String(e.filename || '').split('/').pop() + ':' + (e.lineno || 0));
      if (!KY.ready) show('هنگام راه‌اندازی خطا رخ داد.');
    }
  }, true);
  w.addEventListener('unhandledrejection', function (e) { rec('promise: ' + (e && e.reason && (e.reason.message || e.reason))); });

  KY.show = show;
  KY.rec = rec;
  d.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () { if (!KY.ready) show('برنامه در زمان مناسب آماده نشد.'); }, 6000);
  });
})(window, document);
