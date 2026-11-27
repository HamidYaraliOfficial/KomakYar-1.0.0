// Tiny hash router with an in-app history stack (drives Android Back handling).
let cur = null, hist = [], renderFn = null;
export const hashPath = () => (window.location.hash || '#/').slice(1) || '/';
export function initRouter(r) { renderFn = r; window.addEventListener('hashchange', onHash); onHash(); }
function onHash() {
  const p = hashPath(); if (p === cur) return;
  if (cur != null) { hist.push(cur); if (hist.length > 60) hist.shift(); }
  cur = p; renderFn(p);
}
export function go(p) { if (p === cur) { renderFn(p); return; } window.location.hash = '#' + p; }
export function back() {
  if (hist.length) { const p = hist.pop(); cur = p; window.location.hash = '#' + p; renderFn(p); } else go('/');
}
export const current = () => cur || '/';
export const canBack = () => hist.length > 0;
export const href = (p) => '#' + p;
