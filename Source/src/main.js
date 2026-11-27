import { h, $, clear, store, toast, bridge, runLeave, closeTopModal, modalOpen } from './lib.js';
import { D, VERSION } from './data.js';
import { initRouter, go, back, current } from './router.js';
import { applySettings, getS } from './settings.js';
import { icon } from './art.js';
import { home, emergency, firstaid, category, guide, searchView, bookmarks, notFound } from './views-core.js';
import { bagView, planView, numbersView, applyNumberOverrides, checklistsView, checklistView } from './views-plan.js';
import { toolsHub, toolView, notesView, stopHazards } from './views-tools.js';
import { learnHub, quizView, scenarioView, dailyView, artGallery } from './views-learn.js';
import { moreView, settingsView, sourcesView, privacyView, aboutView, onboarding, lockScreen, hasPin } from './views-misc.js';

applySettings();
applyNumberOverrides();

const ROUTES = [
  [/^\/$/, home, 'home'], [/^\/emergency$/, emergency, 'emergency'], [/^\/firstaid$/, firstaid, 'home'], [/^\/cat\/([a-z]+)$/, category, 'home'],
  [/^\/guide\/([a-z0-9-]+)$/, guide, ''], [/^\/search$/, (q) => searchView(q), 'search'], [/^\/bookmarks$/, bookmarks, 'more'],
  [/^\/bag$/, bagView, 'tools'], [/^\/plan$/, planView, 'tools'], [/^\/numbers$/, numbersView, 'tools'], [/^\/tools$/, toolsHub, 'tools'], [/^\/tool\/([a-z]+)$/, toolView, 'tools'], [/^\/notes$/, notesView, 'tools'],
  [/^\/checklists$/, checklistsView, 'more'], [/^\/checklist\/([a-z0-9-]+)$/, checklistView, 'more'],
  [/^\/learn$/, learnHub, 'more'], [/^\/quiz\/([a-z0-9-]+)$/, quizView, 'more'], [/^\/scenario\/([a-z0-9-]+)$/, scenarioView, 'more'], [/^\/daily$/, dailyView, 'more'], [/^\/art$/, artGallery, 'more'],
  [/^\/more$/, moreView, 'more'], [/^\/settings$/, settingsView, 'more'], [/^\/sources$/, sourcesView, 'more'], [/^\/privacy$/, privacyView, 'more'], [/^\/about$/, aboutView, 'more'],
];
const NAV = [['home', '/', 'home', 'خانه'], ['emergency', '/emergency', 'alert', 'اضطراری'], ['search', '/search', 'search', 'جست‌وجو'], ['tools', '/tools', 'tools', 'ابزارها'], ['more', '/more', 'more', 'بیشتر']];

const main = h('main', { id: 'main', tabindex: '-1' });
const backBtn = h('button', { class: 'icon-btn hb', type: 'button', 'aria-label': 'بازگشت', onclick: () => back(), html: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path class="is" d="M9 5l7 7-7 7"/></svg>' });
const title = h('a', { class: 'htitle', href: '#/', text: 'کمک‌یار' });
const sos = h('a', { class: 'hsos', href: '#/emergency', 'aria-label': 'اضطراری', text: 'SOS' });
const header = h('header', { class: 'top noprint' }, backBtn, title, sos);
const navEls = {};
const nav = h('nav', { class: 'bnav noprint', 'aria-label': 'ناوبری اصلی' }, NAV.map((n) => { const el = h('a', { href: '#' + n[1], class: 'bn', 'aria-label': n[3] }, h('span', { class: 'bi', html: icon(n[2]) }), h('span', { class: 'bl', text: n[3] })); navEls[n[0]] = el; return el; }));
const toasts = null;

function render(path) {
  runLeave(); while (closeTopModal()) { /* close modals on navigation */ }
  const parts = path.split('?'), p = parts[0], qs = parts[1] || '';
  let q = ''; qs.split('&').forEach((kv) => { const i = kv.indexOf('='); if (i > 0 && kv.slice(0, i) === 'q') { try { q = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { q = ''; } } });
  let el = null, tab = '';
  for (let i = 0; i < ROUTES.length; i++) { const m = p.match(ROUTES[i][0]); if (m) { try { el = ROUTES[i][1](p === '/search' ? q : m[1]); } catch (e) { if (window.KY) window.KY.rec('view: ' + (e && e.message)); el = h('div', null, h('h1', { class: 'pt', text: 'خطا در نمایش صفحه' }), h('p', { text: 'مشکلی پیش آمد. به خانه برگردید و دوباره امتحان کنید.' }), h('a', { class: 'btn primary', href: '#/', text: 'خانه' })); } tab = ROUTES[i][2]; break; } }
  if (!el) el = notFound();
  clear(main); main.appendChild(el);
  Object.keys(navEls).forEach((k) => { navEls[k].className = 'bn' + (k === tab ? ' on' : ''); if (k === tab) navEls[k].setAttribute('aria-current', 'page'); else navEls[k].removeAttribute('aria-current'); });
  backBtn.style.visibility = p === '/' ? 'hidden' : 'visible';
  const h1 = main.querySelector('h1'); document.title = (h1 ? h1.textContent + ' | ' : '') + 'کمک‌یار';
  window.scrollTo(0, 0);
  bridge.keepOn(!!(getS().keepAwake && !getS().saver && /^\/guide\//.test(p)));
}

/* ---- lock ---- */
let lockEl = null, needLock = false;
function showLock() {
  if (lockEl || !hasPin()) return;
  lockEl = lockScreen(() => { if (lockEl && lockEl.parentNode) lockEl.parentNode.removeChild(lockEl); lockEl = null; });
  document.body.appendChild(lockEl);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && needLock) { needLock = false; showLock(); } });

/* ---- Android Back / pause hooks used by MainActivity ---- */
let lastBack = 0;
window.__ic = {
  back() {
    try {
      if (lockEl) return 'exit';
      if (closeTopModal()) return 'menu';
      if (current() !== '/') { back(); return 'menu'; }
      const t = Date.now(); if (t - lastBack < 2200) return 'exit';
      lastBack = t; toast('برای خروج، یک بار دیگر «بازگشت» را بزنید.'); return 'busy';
    } catch (e) { return 'exit'; }
  },
  bg() {
    try { stopHazards(); if (hasPin() && !(window.__kySkip && Date.now() < window.__kySkip)) needLock = true; } catch (e) { /* ignore */ }
  },
};

/* ---- runtime errors after startup: record + gentle notice ---- */
let lastErr = 0;
window.addEventListener('error', (e) => { if (!window.KY || !window.KY.ready) return; const t = Date.now(); if (t - lastErr > 10000) { lastErr = t; toast('یک خطای غیرمنتظره رخ داد. اگر مشکل ادامه یافت به خانه بروید.', 4000); } });

function start() {
  const app = document.getElementById('app'); clear(app);
  app.appendChild(header); app.appendChild(main); app.appendChild(nav);
  initRouter(render);
  const boot = document.getElementById('boot'); if (boot && boot.parentNode) boot.parentNode.removeChild(boot);
  if (window.KY) window.KY.ready = true;
  if (hasPin()) showLock();
  if (!store.get('onb', 0)) { const o = onboarding(() => { if (o.parentNode) o.parentNode.removeChild(o); }); document.body.appendChild(o); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
