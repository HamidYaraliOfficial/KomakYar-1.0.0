#!/usr/bin/env node
// Generates 1600x900 Persian "story" images for the store listing from the real web app rendered in desktop Chromium.
// They are SIMULATED views (not captured on a physical Android phone) and each image says so in its footer.
import fs from 'node:fs';
import path from 'node:path';
import { loadPlaywright, openApp, ready, ROOT } from '../tests/helpers.mjs';

const outDir = path.resolve(process.argv[2] || path.join(ROOT, '..', 'Screenshots'));
fs.mkdirSync(outDir, { recursive: true });
const { chromium } = loadPlaywright();
const b64 = (f) => fs.readFileSync(f).toString('base64');
const fdir = path.join(ROOT, 'node_modules', 'vazirmatn', 'fonts', 'webfonts');
const FONT = `@font-face{font-family:V;font-weight:400;src:url(data:font/woff2;base64,${b64(path.join(fdir, 'Vazirmatn-Regular.woff2'))})}@font-face{font-family:V;font-weight:700;src:url(data:font/woff2;base64,${b64(path.join(fdir, 'Vazirmatn-Bold.woff2'))})}`;

const SLIDES = [
  { file: '01-home', route: '/', title: 'کمک‌یار؛ راهنمای آفلاین برای لحظه‌های اضطراری', pts: ['بدون اینترنت و بدون هیچ مجوز', '۱۲۵ راهنمای فارسی و گام‌به‌گام', 'تماس سریع ۱۱۵ ، ۱۱۰ و ۱۲۵ (فقط شماره‌گیر باز می‌شود)'] },
  { file: '02-emergency', route: '/emergency', title: 'مرکز اضطراری: ۱۸ سناریوی فوری', pts: ['آتش‌سوزی، خونریزی، گرفتگی گلو، نشت گاز…', 'اول مهم‌ترین کار؛ مراحل کوتاه و درشت', 'همیشه دکمهٔ SOS در بالای صفحه'] },
  { file: '03-first-aid', route: '/guide/fa-cpr-adult', title: 'کمک‌های اولیه با مراحل قابل‌تیک', pts: ['بزرگسال، کودک و نوزاد در راهنمای جدا', 'کارهایی که نباید کرد و زمان تماس با ۱۱۵', 'منبع هر راهنما دیده می‌شود'] },
  { file: '04-search', route: '/search?q=%D8%AE%D9%88%D9%86%D8%B1%DB%8C%D8%B2%DB%8C', title: 'جست‌وجوی فارسی بی‌اینترنت', pts: ['املای‌های مختلف، مترادف و غلط تایپی', 'فیلتر موضوع و سن', 'نتیجه در چند میلی‌ثانیه'] },
  { file: '05-bag', route: '/bag', title: 'کیف اضطراری و برنامهٔ خانواده', pts: ['فهرست و وزن تقریبی بر اساس اعضا و اقلیم', 'ثبت موجودی و تاریخ انقضا', 'کارت قابل‌چاپ برای خانواده'] },
  { file: '06-quake', route: '/guide/eq-during', title: 'زلزله، قطع برق و آمادگی', pts: ['بنشین، پناه بگیر، محکم نگه دار', 'قطع برق و آب، سفر و طبیعت‌گردی', 'آزمون و برنامهٔ ۱۴ روزهٔ آمادگی'] },
];
const browser = await chromium.launch();
const { page } = await openApp(browser, { device: 'portrait', init: "try{localStorage.setItem('ky1:onb','1')}catch(e){}" });
await ready(page);
const shot = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
for (const s of SLIDES) {
  await page.evaluate((r) => { location.hash = '#' + r; }, s.route); await page.waitForTimeout(400);
  const img = (await page.screenshot({ type: 'png' })).toString('base64');
  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><style>${FONT}
  *{box-sizing:border-box}body{margin:0;width:1600px;height:900px;font-family:V,sans-serif;color:#fff;background:linear-gradient(135deg,#0b1b3a 0%,#17356b 100%);position:relative;overflow:hidden}
  .bar{position:absolute;right:0;top:0;width:18px;height:900px;background:#f0a020}
  .txt{position:absolute;right:90px;top:120px;width:880px}
  .brand{font-size:34px;color:#f0a020;font-weight:700;margin-bottom:26px}
  h1{font-size:68px;line-height:1.35;margin:0 0 48px;font-weight:700}
  li{font-size:38px;line-height:1.7;margin:6px 0;list-style:none;padding-right:34px;position:relative}
  li:before{content:"";position:absolute;right:0;top:26px;width:14px;height:14px;border-radius:50%;background:#f0a020}
  ul{margin:0;padding:0}
  .phone{position:absolute;left:150px;top:50px;width:400px;height:800px;border:12px solid #060e20;border-radius:48px;overflow:hidden;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.5)}
  .phone img{width:376px;height:776px;display:block}
  .foot{position:absolute;right:90px;bottom:34px;font-size:22px;color:#b9c6e4}
  </style></head><body><div class="bar"></div>
  <div class="txt"><div class="brand">کمک‌یار | KomakYar</div><h1>${s.title}</h1><ul>${s.pts.map((p) => `<li>${p}</li>`).join('')}</ul></div>
  <div class="phone"><img src="data:image/png;base64,${img}" alt=""></div>
  <div class="foot">تصویر شبیه‌سازی‌شده؛ نمایش اپ در مرورگر، نه عکس‌برداری از گوشی واقعی. محتوا بازبینی پزشکی نشده است.</div></body></html>`;
  await shot.setContent(html, { waitUntil: 'load' }); await shot.evaluate(() => document.fonts.ready); await shot.waitForTimeout(200);
  await shot.screenshot({ path: path.join(outDir, s.file + '.png'), type: 'png' });
  console.log('✓', s.file);
}
await browser.close();
