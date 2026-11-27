import { store } from './lib.js';
export const DEF = { theme: 'auto', fs: 1, simple: false, saver: false, keepAwake: false };
export const getS = () => Object.assign({}, DEF, store.get('settings', {}));
export function setS(k, v) { const s = getS(); s[k] = v; store.set('settings', s); applySettings(); return s; }
export function applySettings() {
  const s = getS(), r = document.documentElement;
  let th = s.theme;
  if (th === 'auto') { try { th = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { th = 'light'; } }
  if (s.saver && th === 'light') th = 'dark'; // battery saver prefers dark pixels
  r.setAttribute('data-theme', th);
  r.setAttribute('data-fs', String(s.fs));
  r.setAttribute('data-simple', s.simple ? '1' : '0');
  r.setAttribute('data-saver', s.saver ? '1' : '0');
}
