// Shared Playwright helpers: serve dist/www on the same origin the APK uses (https://appassets.androidplatform.net/).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import os from 'node:os';
import { execSync } from 'node:child_process';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
export const WWW = path.join(ROOT, 'dist', 'www');
export const ORIGIN = 'https://appassets.androidplatform.net';
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain' };

export function loadPlaywright() {
  // Prefer an environment-provided Playwright (its browsers are pre-installed); fall back to a project-local one (npm i -D playwright && npx playwright install chromium).
  const tries = [() => createRequire(path.join(os.tmpdir(), 'x.js'))('playwright'), () => createRequire(path.join(execSync('npm root -g').toString().trim(), 'x.js'))('playwright'), () => createRequire(import.meta.url)('playwright')];
  for (const t of tries) { try { return t(); } catch (e) { /* next */ } }
  throw new Error('Playwright پیدا نشد (npm i -D playwright یا نصب سراسری).');
}
export const DEVICES = {
  landscape: { viewport: { width: 851, height: 393 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  small: { viewport: { width: 640, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  portrait: { viewport: { width: 393, height: 851 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
/** Opens the app. opts: {device, www, init (script string), bridge (bool)} */
export async function openApp(browser, opts = {}) {
  const www = opts.www || WWW, ctx = await browser.newContext({ ...(DEVICES[opts.device || 'portrait']), locale: 'fa-IR', serviceWorkers: 'block' });
  const log = { console: [], errors: [], external: [], requests: [], bridge: [] };
  const page = await ctx.newPage();
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log.console.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => log.errors.push(String(e && e.message || e)));
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.origin !== ORIGIN) { log.external.push(u.href); return route.abort(); }
    log.requests.push(u.pathname);
    let p = decodeURIComponent(u.pathname); if (p === '/') p = '/index.html';
    const f = path.join(www, p);
    if (!f.startsWith(www) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: 'nf' });
    return route.fulfill({ status: 200, contentType: (MIME[path.extname(f)] || 'application/octet-stream') + (/(html|javascript|css|json|plain)/.test(MIME[path.extname(f)] || '') ? '; charset=utf-8' : ''), body: fs.readFileSync(f) });
  });
  if (opts.bridge !== false) await page.addInitScript(() => {
    window.__bridgeCalls = [];
    window.KYBridge = { dial(n) { window.__bridgeCalls.push(['dial', n]); }, share(t) { window.__bridgeCalls.push(['share', t]); }, print(n) { window.__bridgeCalls.push(['print', n]); }, keepOn(b) { window.__bridgeCalls.push(['keepOn', b]); }, exit() { window.__bridgeCalls.push(['exit']); }, torch(b) { window.__bridgeCalls.push(['torch', b]); return true; } };
  });
  if (opts.init) await page.addInitScript(opts.init);
  await page.goto(ORIGIN + '/index.html', { waitUntil: 'load' });
  return { page, ctx, log };
}
export async function ready(page) { await page.waitForFunction('window.KY && window.KY.ready === true', null, { timeout: 8000 }); }
export async function skipOnboarding(page) { await page.evaluate(() => { try { localStorage.setItem('ky1:onb', '1'); } catch (e) { /* */ } }); }
export const results = [];
export function check(name, ok, detail) { results.push({ name, ok: !!ok, detail: ok ? '' : (detail || '') }); console.log((ok ? '  ✓ ' : '  ✗ ') + name + (ok ? '' : '  → ' + (detail || ''))); }
