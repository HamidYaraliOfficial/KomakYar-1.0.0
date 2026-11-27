// Shared UI components.
import { h, fa, store, bridge, toast, jISO } from './lib.js';
import { icon, ART } from './art.js';
import { G, URG, AGES, CATS, NUM } from './data.js';
import { href, go } from './router.js';

export const put = (el, x) => { if (x) el.appendChild(x); return el; };
export const a = (p, cls, kids) => h('a', { href: href(p), class: cls || '' }, kids);
export function secHead(text, extra) { return h('div', { class: 'sec-h' }, h('h2', { text }), extra || null); }
export function box(kind, title, items) {
  if (!items || !items.length) return null;
  return h('div', { class: 'box ' + kind }, title ? h('h3', { text: title }) : null, h('ul', null, items.map((t) => h('li', { text: t }))));
}
export const urgBadge = (u) => h('span', { class: 'badge u-' + u, text: URG[u] || u });
export const bm = { get: () => store.get('bm', []), has: (id) => bm.get().indexOf(id) >= 0,
  toggle(id) { const l = bm.get(), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.unshift(id); store.set('bm', l); return i < 0; } };

export function guideItem(g, opts) {
  opts = opts || {};
  const star = h('button', { class: 'icon-btn star' + (bm.has(g.id) ? ' on' : ''), type: 'button', 'aria-label': 'نشان‌کردن', 'aria-pressed': bm.has(g.id) ? 'true' : 'false',
    onclick: (e) => { e.preventDefault(); e.stopPropagation(); const on = bm.toggle(g.id); star.className = 'icon-btn star' + (on ? ' on' : ''); star.setAttribute('aria-pressed', on ? 'true' : 'false'); toast(on ? 'به نشان‌شده‌ها افزوده شد.' : 'از نشان‌شده‌ها برداشته شد.'); } }, h('span', { html: icon('star') }));
  return h('a', { class: 'item u-' + g.urgency, href: href('/guide/' + g.id) },
    h('div', { class: 'item-main' },
      h('div', { class: 'item-t' }, g.title, g.age !== 'all' ? h('span', { class: 'tag', text: AGES[g.age] }) : null),
      h('div', { class: 'item-s', text: g.summary }),
      opts.showCat ? h('div', { class: 'item-c', text: CATS[g.cat].t }) : null),
    urgBadge(g.urgency), star);
}
export function list(items, opts) { return h('div', { class: 'list' }, items.length ? items.map((g) => guideItem(g, opts)) : h('p', { class: 'muted', text: 'موردی یافت نشد.' })); }

export function chips(opts, value, onChange, label) {
  const wrap = h('div', { class: 'chips', role: 'radiogroup', 'aria-label': label || '' });
  const draw = (v) => { wrap.textContent = ''; opts.forEach((o) => wrap.appendChild(h('button', { type: 'button', role: 'radio', 'aria-checked': o.v === v ? 'true' : 'false', class: 'chip' + (o.v === v ? ' on' : ''), text: o.t, onclick: () => { draw(o.v); onChange(o.v); } }))); };
  draw(value); return wrap;
}
export function stepper(label, value, min, max, onChange) {
  const out = h('span', { class: 'sv', text: fa(value) });
  const set = (n) => { value = Math.max(min, Math.min(max, n)); out.textContent = fa(value); onChange(value); };
  return h('div', { class: 'stepper' }, h('span', { class: 'sl', text: label }),
    h('button', { type: 'button', class: 'sb', 'aria-label': 'کم‌کردن ' + label, onclick: () => set(value - 1), text: '−' }), out,
    h('button', { type: 'button', class: 'sb', 'aria-label': 'افزودن ' + label, onclick: () => set(value + 1), text: '+' }));
}
export function dialBtn(id, big) {
  const n = NUM[id]; if (!n) return null;
  const active = n.status !== 'inactive';
  return h('button', { type: 'button', class: 'dial' + (big ? ' big' : '') + (n.status === 'limited' ? ' limited' : '') + (!active ? ' off' : ''), disabled: !active,
    onclick: () => { bridge.dial(n.n); toast('شماره‌گیر باز شد؛ تماس را خودتان برقرار کنید.'); } },
    h('span', { class: 'dn', text: fa(n.n) }), h('span', { class: 'dt', text: n.title }));
}
export function dialRow(ids, big) { return h('div', { class: 'dial-row' }, ids.map((i) => dialBtn(i, big))); }
export function artBlock(id) {
  const A = ART[id]; if (!A) return null;
  return h('figure', { class: 'art' }, h('div', { class: 'art-svg', role: 'img', 'aria-label': A.cap, html: '<svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + A.svg + '</svg>' }), h('figcaption', { text: A.cap }));
}
export function ic(name, cls) { return h('span', { class: 'ic ' + (cls || ''), html: icon(name), 'aria-hidden': 'true' }); }
export function tile(path, iconName, title, sub, cls) {
  return a(path, 'tile ' + (cls || ''), [ic(iconName), h('span', { class: 'tt', text: title }), sub ? h('span', { class: 'ts', text: sub }) : null]);
}
export function emptyState(msg) { return h('p', { class: 'muted empty', text: msg }); }
export function field(label, input, hint) { return h('label', { class: 'field' }, h('span', { class: 'fl', text: label }), input, hint ? h('span', { class: 'hint', text: hint }) : null); }
export function textInput(val, onInput, attrs) { const i = h('input', Object.assign({ type: 'text', value: val || '', autocomplete: 'off' }, attrs || {})); i.addEventListener('input', () => onInput(i.value)); return i; }
export function textArea(val, onInput, attrs) { const t = h('textarea', Object.assign({ rows: 3 }, attrs || {})); t.value = val || ''; t.addEventListener('input', () => onInput(t.value)); return t; }
export function disclaimer() {
  return h('p', { class: 'disclaimer', text: 'این اپ راهنمای آموزشی و آفلاین است و جایگزین اورژانس، پزشک، آموزش حضوری یا دستور مراجع رسمی نیست. محتوا بازبینی تخصصی نشده است. در خطر جانی با ۱۱۵ تماس بگیرید.' });
}
export const goBtn = (p, text, cls) => h('button', { type: 'button', class: 'btn ' + (cls || ''), onclick: () => go(p), text });
export { jISO, fa };
