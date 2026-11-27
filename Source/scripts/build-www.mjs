#!/usr/bin/env node
// Builds dist/www from src/ + content/: content -> JSON -> data.js, esbuild bundle (ES2015-safe, Chrome 51 target), CSS, fonts, ES-check.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import * as esbuild from 'esbuild';
import { loadData, validateData } from './validate-data.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'dist', 'www');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const run = (cmd, args, opt) => { const r = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', ...opt }); if (r.status !== 0) { console.error(`✗ ${cmd} ${args.join(' ')}`); process.exit(1); } };

// 1) content
run('node', ['scripts/build-content.mjs', '--strict'], { env: { ...process.env, KY_TODAY: '2026-11-23' } });
const gdir = path.join(ROOT, 'content', 'guides');
const guides = fs.readdirSync(gdir).filter(f => f.endsWith('.json')).sort().flatMap(f => JSON.parse(fs.readFileSync(path.join(gdir, f), 'utf8')));
const data = loadData(ROOT);
const derrs = validateData(guides, data);
if (derrs.length) { derrs.forEach(e => console.error('خطا:', e)); process.exit(1); }

// 2) clean + data.js
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
const meta = { version: pkg.version, content: '2026-11-23', counts: { guides: guides.length, quizzes: data.quizzes.quizzes.reduce((n, q) => n + q.questions.length, 0), scenarios: data.quizzes.scenarios.length, checklists: data.checklists.lists.length } };
const payload = { guides, bag: data.bag, numbers: data.numbers, checklists: data.checklists, quizzes: data.quizzes, daily: data.daily, meta };
fs.writeFileSync(path.join(OUT, 'data.js'), 'window.KYDATA=' + JSON.stringify(payload) + ';');

// 3) JS bundle (esbuild lowers async/spread/etc. for Chrome 51)
await esbuild.build({ entryPoints: [path.join(ROOT, 'src', 'main.js')], bundle: true, format: 'iife', target: 'chrome51', minify: true, legalComments: 'none', charset: 'utf8', outfile: path.join(OUT, 'app.js'), logLevel: 'warning' });
const boot = esbuild.transformSync(fs.readFileSync(path.join(ROOT, 'src', 'boot.js'), 'utf8'), { minify: true, target: 'es5', charset: 'utf8' });
fs.writeFileSync(path.join(OUT, 'boot.js'), boot.code);

// 4) CSS, html, fonts (+ OFL license)
const css = esbuild.transformSync(fs.readFileSync(path.join(ROOT, 'src', 'app.css'), 'utf8'), { loader: 'css', minify: true, target: 'chrome51', charset: 'utf8' });
fs.writeFileSync(path.join(OUT, 'app.css'), css.code);
fs.copyFileSync(path.join(ROOT, 'src', 'index.html'), path.join(OUT, 'index.html'));
const fdir = path.join(ROOT, 'node_modules', 'vazirmatn');
for (const w of ['Regular', 'Medium', 'Bold']) fs.copyFileSync(path.join(fdir, 'fonts', 'webfonts', `Vazirmatn-${w}.woff2`), path.join(OUT, 'fonts', `Vazirmatn-${w}.woff2`));
fs.copyFileSync(path.join(fdir, 'OFL.txt'), path.join(OUT, 'fonts', 'OFL.txt'));
fs.writeFileSync(path.join(OUT, 'fonts', 'README.txt'), 'Vazirmatn font (c) Saber Rastikerdar and contributors, licensed under the SIL Open Font License 1.1 (see OFL.txt). Version ' + JSON.parse(fs.readFileSync(path.join(fdir, 'package.json'), 'utf8')).version + '\n');

// 5) syntax gate: app.js must parse as ES2015, boot.js as ES5
const esc = path.join(ROOT, 'node_modules', '.bin', 'es-check');
run(esc, ['es6', path.join(OUT, 'app.js')]);
run(esc, ['es5', path.join(OUT, 'boot.js')]);

// 6) CSS compatibility lint (features the old WebView cannot parse)
const BAD = [[/(^|[;{\s])gap\s*:/, 'gap'], [/\bgrid(-template|-area|-column|-row)?\s*:/, 'css grid'], [/display\s*:\s*grid/, 'display:grid'], [/\binset\s*:/, 'inset'], [/aspect-ratio/, 'aspect-ratio'], [/\bclamp\(/, 'clamp()'], [/:is\(|:where\(/, ':is/:where'], [/(margin|padding|border)-(inline|block)/, 'logical property'], [/position\s*:\s*sticky/, 'sticky'], [/:focus-visible|:focus-within/, 'focus-visible/within'], [/\b(min|max)\(/, 'min()/max()']];
const cssSrc = fs.readFileSync(path.join(ROOT, 'src', 'app.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const hits = BAD.filter(([re]) => re.test(cssSrc)).map(b => b[1]);
if (hits.length) { console.error('✗ CSS با WebView قدیمی ناسازگار: ' + hits.join(', ')); process.exit(1); }

// 7) manifest of outputs (deterministic; no timestamps)
const files = []; const walk = (d) => fs.readdirSync(d).sort().forEach(f => { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : files.push(p); }); walk(OUT);
const info = files.map(f => ({ file: path.relative(OUT, f).replace(/\\/g, '/'), bytes: fs.statSync(f).size, sha256: crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex') }));
fs.writeFileSync(path.join(OUT, 'build-info.json'), JSON.stringify({ version: pkg.version, ...meta, files: info }, null, 1));
console.log(`✓ www ساخته شد: ${info.length} فایل، ${(info.reduce((n, x) => n + x.bytes, 0) / 1024).toFixed(0)} KB | راهنما: ${meta.counts.guides}`);
