// End-to-end UI tests in headless Chromium against dist/www on the APK's origin (https://appassets.androidplatform.net/).
// Honest scope: this is NOT a real Android WebView; it validates logic, layout and offline behaviour in desktop Chromium.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { loadPlaywright, openApp, ready, check, results, WWW, ROOT, ORIGIN, DEVICES } from './helpers.mjs';

const { chromium } = loadPlaywright();
const browser = await chromium.launch();
const SKIP = "try{localStorage.setItem('ky1:onb','1')}catch(e){}";
const data = JSON.parse(fs.readFileSync(path.join(WWW, 'data.js'), 'utf8').replace(/^window\.KYDATA=/, '').replace(/;$/, ''));
const guides = data.guides;
const go = async (page, p) => { await page.evaluate((p) => { location.hash = '#' + p; }, p); await page.waitForTimeout(120); };
const errs = (page) => page.evaluate(() => window.KY.errors.slice());
const text = (page) => page.evaluate(() => document.body.innerText);
async function fresh(opts = {}) { const o = await openApp(browser, { init: SKIP + (opts.init || ''), ...opts }); await ready(o.page); return o; }

/* 1. boot, origin, no network, CSP */
console.log('\n[1] راه‌اندازی، مبدأ و عدم ارتباط با شبکه');
{
  const { page, log } = await fresh();
  check('برنامه از مبدأ appassets بالا آمد', (await page.evaluate(() => location.origin)) === ORIGIN);
  check('هیچ درخواست خارجی ثبت نشد', log.external.length === 0, log.external.join(','));
  check('خطای جاوااسکریپت/کنسول ندارد', log.errors.length === 0 && log.console.length === 0, JSON.stringify([log.errors, log.console]));
  check('زبان و جهت صفحه فارسی/RTL است', await page.evaluate(() => document.documentElement.lang === 'fa' && document.documentElement.dir === 'rtl'));
  check('CSP بدون اسکریپت درون‌خطی در index.html', fs.readFileSync(path.join(WWW, 'index.html'), 'utf8').includes("script-src 'self'") && !/<script(?![^>]*\bsrc=)[^>]*>/.test(fs.readFileSync(path.join(WWW, 'index.html'), 'utf8')));
  const appjs = fs.readFileSync(path.join(WWW, 'app.js'), 'utf8');
  check('بدون eval/new Function در بسته', !/\beval\s*\(|new Function\s*\(/.test(appjs));
  check('بدون آدرس http(s) فراخوانی‌شده در کد برنامه', !/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(appjs));
  check('۹ موضوع روی خانه', (await page.locator('.tiles').first().locator('.tile').count()) === 9);
  await page.close();
}

/* 2. layout at the three target sizes */
console.log('\n[2] چیدمان در اندازه‌های هدف');
for (const dev of ['landscape', 'small', 'portrait']) {
  const { page } = await fresh({ device: dev });
  const routes = ['/', '/emergency', '/firstaid', '/cat/war', '/guide/fa-cpr-adult', '/bag', '/plan', '/numbers', '/tools', '/tool/compass', '/learn', '/checklists', '/settings', '/sources', '/search?q=%D8%A2%D8%AA%D8%B4'];
  let bad = [];
  for (const r of routes) {
    await go(page, r);
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth, nav: (() => { const n = document.querySelector('.bnav'); const b = n && n.getBoundingClientRect(); return b ? b.bottom <= window.innerHeight + 1 && b.height > 30 : false; })() }));
    if (m.sw > m.iw + 1 || !m.nav) bad.push(r + ':' + JSON.stringify(m));
  }
  check(`${dev} (${DEVICES[dev].viewport.width}×${DEVICES[dev].viewport.height}): بدون اسکرول افقی و با نوار پایین سالم`, bad.length === 0, bad.join(' | '));
  const small = await page.evaluate(() => { const bad = []; document.querySelectorAll('button,a.btn,a.bn,.dial,.chip,.tick').forEach((e) => { const b = e.getBoundingClientRect(); if (b.width && (b.height < 36 || b.width < 36)) bad.push((e.className || e.tagName) + ':' + Math.round(b.width) + 'x' + Math.round(b.height)); }); return bad.slice(0, 5); });
  check(`${dev}: اهداف لمسی دست‌کم ۳۶ پیکسل`, small.length === 0, small.join(','));
  await page.close();
}

/* 3. every guide renders */
console.log('\n[3] نمایش همهٔ راهنماها');
{
  const { page, log } = await fresh();
  const bad = [];
  for (const g of guides) {
    await go(page, '/guide/' + g.id);
    const r = await page.evaluate(() => ({ h1: (document.querySelector('main h1') || {}).textContent, steps: document.querySelectorAll('.step').length, warn: !!document.querySelector('.disclaimer'), src: document.querySelectorAll('.srcs li').length }));
    const want = g.phases.reduce((n, p) => n + p.steps.length, 0);
    if (r.h1 !== g.title || r.steps !== want || !r.warn || r.src !== g.sources.length) bad.push(g.id + JSON.stringify(r));
  }
  check(`همهٔ ${guides.length} راهنما درست رندر می‌شوند (عنوان، مراحل، منابع، سلب مسئولیت)`, bad.length === 0, bad.slice(0, 3).join(' | '));
  check('هنگام مرور راهنماها خطایی ثبت نشد', (await errs(page)).length === 0 && log.errors.length === 0, JSON.stringify(await errs(page)));
  const all = JSON.stringify(guides) + JSON.stringify(data.quizzes) + JSON.stringify(data.checklists) + JSON.stringify(data.bag) + JSON.stringify(data.daily);
  check('شمارهٔ ۱۱۲ در متن محتوا نیامده', !/112|۱۱۲/.test(all));
  check('همهٔ راهنماها review.status=unreviewed', guides.every((g) => g.review.status === 'unreviewed'));
  check('ادعای تأیید پزشکی در محتوا نیست', !/(تأییدشده|تایید شده|تأیید شده)\s*(توسط|از سوی)\s*(پزشک|متخصص|وزارت)/.test(all));
  check('هیچ دوز دارویی (میلی‌گرم/میلی‌لیتر) در محتوا نیست', !/(\d+|[۰-۹]+)\s*(میلی‌?گرم|میلی‌?لیتر|mg|ml)\b/i.test(all));
  await page.close();
}

/* 4. guide interactions */
console.log('\n[4] تعامل‌های راهنما');
{
  const { page } = await fresh();
  await go(page, '/guide/fa-bleeding');
  await page.locator('.step .tick').first().click();
  await page.locator('button:has-text("نشان‌کردن")').first().click();
  await page.reload(); await ready(page); await go(page, '/guide/fa-bleeding');
  check('تیک مرحله پس از بازنشانی صفحه ماند', (await page.locator('.step.done').count()) === 1);
  check('نشان‌کردن ماندگار است', (await page.locator('button:has-text("نشان‌شده ✓")').count()) === 1);
  await go(page, '/bookmarks'); check('در فهرست نشان‌شده‌ها دیده می‌شود', (await page.locator('.item').count()) === 1);
  await go(page, '/guide/fa-bleeding');
  await page.locator('.dial').first().click();
  check('دکمهٔ تماس فقط شماره‌گیر را با ۱۱۵ باز می‌کند (بدون پیمایش صفحه)', JSON.stringify(await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'dial'))) === '[["dial","115"]]' && (await page.evaluate(() => location.hash)) === '#/guide/fa-bleeding');
  await page.locator('button:has-text("اشتراک‌گذاری متن")').click();
  const sh = await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'share'));
  check('اشتراک‌گذاری متن راهنما از پل بومی انجام شد و شامل عنوان است', sh.length === 1 && sh[0][1].includes('خونریزی شدید') && sh[0][1].includes('۱۱۵'));
  await page.locator('button:has-text("چاپ / PDF")').click();
  check('چاپ از پل بومی انجام شد', (await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'print').length)) === 1);
  await go(page, '/guide/fa-cpr-adult');
  await page.locator('.tab').nth(1).click();
  check('تب مرحلهٔ بعدی نمایش داده می‌شود', (await page.locator('.phase.on').count()) === 1 && (await page.locator('.tab.on').textContent()) === 'اقدامات بعدی');
  await go(page, '/guide/em-gas-leak');
  check('راهنمای گاز دکمهٔ ۱۹۴ را «تأیید محدود» نشان می‌دهد', (await page.locator('.dial.limited').count()) >= 1);
  await go(page, '/numbers');
  check('۱۱۲ غیرفعال است و دکمه‌اش disabled', (await page.locator('.num.inactive button.dial[disabled]').count()) === 1);
  check('۱۱۰/۱۱۵/۱۲۵ فعال‌اند', (await page.locator('.num.active').count()) === 3);
  await page.close();
}

/* 5. search */
console.log('\n[5] جست‌وجوی آفلاین فارسی');
{
  const { page } = await fresh();
  const Q = [
    ['خونریزی', ['fa-bleeding', 'em-bleeding']], ['خون ریزی', ['fa-bleeding', 'em-bleeding']], ['خونریذی', ['fa-bleeding', 'em-bleeding']], ['زمین لرزه', ['eq-during', 'em-earthquake', 'eq-before', 'eq-after']], ['زلزله', ['eq-during', 'em-earthquake']],
    ['گرفتگی گلو', ['fa-choking-adult', 'em-choking', 'fa-choking-child', 'fa-choking-infant']], ['برق گرفتگی', ['fa-electric-shock', 'em-electric-shock']], ['سوختگی', ['fa-burns']], ['مارگزیدگی', ['fa-snakebite']],
    ['كودك', ['vu-children', 'fa-cpr-child', 'mh-child-scared']], ['نوزاد', ['vu-infants', 'fa-cpr-infant', 'fa-choking-infant']], ['CPR', ['fa-cpr-adult', 'fa-cpr-child', 'fa-cpr-infant']],
    ['قطع برق', ['in-power-24h', 'em-power-outage', 'in-power-multiday']], ['بوی گاز', ['em-gas-leak', 'ds-gas-leak']], ['سکته مغزی', ['fa-stroke']], ['حمله قلبی', ['fa-heart-attack']], ['مونوکسید کربن', ['fa-co-poisoning']], ['گم شدن در کوه', ['tr-lost-mountain', 'tr-lost-nature']], ['مهمات منفجر نشده', ['wr-uxo']], ['اضطراب', ['mh-anxiety']],
  ];
  const bad = [];
  for (const [q, want] of Q) {
    await go(page, '/search?q=' + encodeURIComponent(q));
    const ids = await page.evaluate(() => Array.from(document.querySelectorAll('.results a.item')).slice(0, 4).map((a) => a.getAttribute('href').replace('#/guide/', '')));
    if (!want.some((w) => ids.includes(w))) bad.push(q + ' → ' + ids.join(','));
  }
  check(`${Q.length} جست‌وجوی نمونه (املا، ZWNJ، ک/ك، غلط تایپی، مترادف) نتیجهٔ مرتبط در ۴ مورد اول دارند`, bad.length === 0, bad.join(' | '));
  await go(page, '/search?q=' + encodeURIComponent('xyzqwe'));
  check('جست‌وجوی بی‌نتیجه پیام و دکمهٔ ۱۱۵ دارد', (await text(page)).includes('نتیجه‌ای پیدا نشد') && (await page.locator('.dial').count()) >= 1);
  await go(page, '/search?q=' + encodeURIComponent('نوزاد'));
  await page.locator('.chip:has-text("کمک‌های اولیه")').click();
  const cats = await page.evaluate(() => Array.from(document.querySelectorAll('.results .item-c')).map((e) => e.textContent));
  check('فیلتر موضوع فقط همان موضوع را نشان می‌دهد', cats.length > 0 && cats.every((c) => c === 'کمک‌های اولیه'));
  await page.close();
}

/* 6. go-bag, plan, checklists, numbers */
console.log('\n[6] کیف، برنامهٔ خانواده، چک‌لیست و شماره‌ها');
{
  const { page } = await fresh();
  await go(page, '/bag');
  let t = await text(page);
  check('۲ بزرگسال × ۳ روز → ۲۴ لیتر آب', t.includes('۲۴ لیتر'));
  check('هشدار «قانون قطعی نیست» نمایش داده شد', t.includes('قانون قطعی'));
  await page.locator('.stepper', { hasText: 'نوزاد' }).locator('.sb').nth(1).click();
  t = await text(page);
  check('با افزودن نوزاد، اقلام نوزاد ظاهر می‌شود', t.includes('شیر مادر یا شیر خشک'));
  await page.locator('.chip:has-text("گرم و خشک")').click();
  check('اقلیم گرم، مقدار آب را بیشتر می‌کند (ضریب ۱٫۵ × ۳ نفر × ۳ روز × ۴ = ۵۴)', (await text(page)).includes('۵۴ لیتر'));
  await page.locator('.brow .tick').first().click();
  await page.fill('input[aria-label="وسیلهٔ جدید"]', 'قرص چراغ'); await page.locator('button:has-text("افزودن")').first().click();
  await page.reload(); await ready(page); await go(page, '/bag');
  t = await text(page);
  check('تیک‌ها، شمارندهٔ اعضا و وسیلهٔ سفارشی پس از بازنشانی ماندند', t.includes('قرص چراغ') && (await page.locator('.brow.done').count()) >= 1 && t.includes('۵۴ لیتر'));
  check('وزن تقریبی نمایش داده می‌شود', /وزن تقریبی کل: حدود [۰-۹٫.]+ کیلوگرم/.test(t));
  await page.locator('.brow button[aria-label="جزئیات و موجودی"]').first().click();
  await page.fill('input[placeholder="۱۴۰۶/۰۳"]', '۱۴۰۰/۰۱'); await page.locator('input[placeholder="۱۴۰۶/۰۳"]').first().blur();
  check('تاریخ انقضای گذشته هشدار می‌دهد', (await text(page)).includes('تاریخ انقضا گذشته است'));
  await page.locator('button:has-text("اشتراک فهرست")').click();
  check('اشتراک فهرست کیف از پل بومی انجام شد', (await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'share').length)) === 1);

  await go(page, '/plan');
  await page.locator('button:has-text("افزودن عضو خانواده")').click();
  await page.locator('.member input').nth(0).fill('سارا'); await page.locator('.member input').nth(2).fill('09120000000');
  await page.locator('.card input').nth(4).fill('پارک ورودی کوچه');
  await page.reload(); await ready(page); await go(page, '/plan');
  t = await text(page);
  check('برنامهٔ خانواده ذخیره و در کارت چاپی نمایش داده شد', t.includes('سارا') && t.includes('09120000000') && t.includes('پارک ورودی کوچه'));

  await go(page, '/checklists');
  await page.locator('.item').first().click();
  await page.locator('.brow .tick').first().click();
  await page.reload(); await ready(page); await go(page, '/checklists');
  check('پیشرفت چک‌لیست ماندگار است', (await text(page)).includes('۱ از'));
  await page.locator('button:has-text("ساخت چک‌لیست سفارشی")').click();
  await page.fill('input[aria-label="عنوان"]', 'سفر شمال'); await page.fill('textarea[aria-label="موارد"]', 'کفش\nپتو\nآب');
  await page.locator('.modal button:has-text("ساخت")').click(); await page.waitForTimeout(150);
  check('چک‌لیست سفارشی ساخته شد', (await text(page)).includes('سفر شمال') && (await page.locator('.brow').count()) === 3);

  await go(page, '/numbers');
  await page.locator('.num.active').first().locator('button:has-text("ویرایش")').click();
  await page.locator('.num.active').first().locator('input').first().fill('1100');
  await page.locator('.num.active').first().locator('button:has-text("ذخیره")').click();
  await page.locator('.num.active').first().locator('button.dial').click();
  check('شمارهٔ ویرایش‌شده در دکمهٔ تماس اعمال شد', JSON.stringify(await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'dial').pop())) === '["dial","1100"]');
  await page.close();
}

/* 7. tools */
console.log('\n[7] ابزارها');
{
  const { page } = await fresh();
  await go(page, '/tool/torch');
  await page.locator('button:has-text("روشن‌کردن چراغ‌قوه")').click();
  check('چراغ‌قوه از پل بومی روشن شد', JSON.stringify(await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'torch').pop())) === '["torch",true]');
  await go(page, '/tools');
  check('با خروج از صفحه چراغ‌قوه خاموش شد', JSON.stringify(await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'torch').pop())) === '["torch",false]');
  await go(page, '/tool/stopwatch'); await page.locator('button:has-text("شروع")').click(); await page.waitForTimeout(400); await page.locator('button:has-text("توقف")').click();
  check('کرنومتر زمان را نشان می‌دهد', !(await page.locator('.big-time').textContent()).includes('۰۰:۰۰:۰۰.۰۰'));
  await go(page, '/tool/timer'); await page.locator('button:has-text("۱ دقیقه")').click(); await page.waitForTimeout(300);
  check('تایمر شروع می‌شود', /۰۰:۰[01]:?|۰۰:۵\d|۰۱:۰۰/.test(await page.locator('.big-time').textContent()));
  await go(page, '/tool/siren'); await page.locator('button:has-text("روشن‌کردن آلارم")').click(); await page.waitForTimeout(200);
  const on = (await text(page)).includes('روشن —');
  await page.evaluate(() => window.__ic.bg());
  check('آلارم روشن می‌شود و با bg() (onPause) خاموش می‌شود', on && (await text(page)).includes('خاموش'));
  await go(page, '/tool/location');
  await page.fill('input[type=text] >> nth=1', '۳۵٫۶۸۹۲'); await page.fill('input[type=text] >> nth=2', '51.3890');
  const pv = await page.locator('textarea.preview').inputValue();
  check('متن موقعیت مختصات فارسی/اعشاری را درست می‌سازد', pv.includes('35.68920, 51.38900'));
  await page.fill('input[type=text] >> nth=1', '999');
  check('مختصات نامعتبر «نامشخص» می‌شود', (await page.locator('textarea.preview').inputValue()).includes('مختصات: نامشخص'));
  await go(page, '/tool/calc'); await page.fill('.field input >> nth=0', '120'); await page.fill('.field input >> nth=1', '60');
  check('محاسبهٔ زمان مسیر: ۱۲۰ کیلومتر با ۶۰ ≈ ۲ ساعت', (await text(page)).includes('۲ ساعت و ۰ دقیقه'));
  await go(page, '/tool/compass');
  await page.evaluate(() => { const e = new Event('deviceorientationabsolute'); e.alpha = 90; e.absolute = true; window.dispatchEvent(e); });
  check('قطب‌نما با رویداد جهت کار می‌کند (آلفا ۹۰ → ۲۷۰ درجه غرب)', (await text(page)).includes('۲۷۰°'));
  await go(page, '/notes'); await page.locator('button:has-text("یادداشت جدید")').click(); await page.fill('.modal input', 'تست'); await page.fill('.modal textarea', 'متن'); await page.locator('.modal button:has-text("ذخیره")').click();
  check('یادداشت ذخیره شد', (await text(page)).includes('تست'));
  await page.close();
}

/* 8. learning */
console.log('\n[8] آزمون و آموزش');
{
  const { page } = await fresh();
  await go(page, '/quiz/q-fire');
  const q = data.quizzes.quizzes.find((z) => z.id === 'q-fire'); let right = 0;
  for (let i = 0; i < q.questions.length; i++) {
    const qt = await page.locator('.qq').textContent(); const Q = q.questions.find((x) => x.q === qt);
    await page.locator('.opt', { hasText: new RegExp('^' + Q.o[Q.a].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }).click(); right++;
    await page.locator('.fb .btn.primary').click();
  }
  check('آزمون آتش‌سوزی با پاسخ‌های درست به نتیجهٔ کامل می‌رسد', (await text(page)).includes(`${right}`.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) + ' از'));
  await go(page, '/learn'); const t = await text(page);
  check('امتیاز، سطح و نشان ثبت شد', t.includes('۸۰ امتیاز') && t.includes('نمرهٔ کامل'));
  await go(page, '/scenario/sc-siren'); for (let i = 0; i < 3; i++) { await page.locator('.opt').first().click(); await page.locator('.fb .btn.primary').click(); }
  check('سناریو تا پایان پیش می‌رود', (await text(page)).includes('تصمیم درست'));
  await go(page, '/daily'); await page.locator('button:has-text("انجام دادم")').click(); await go(page, '/daily');
  check('برنامهٔ روزانه روز اول را ثبت و رکورد را بالا می‌برد', (await text(page)).includes('روز ۲') || (await text(page)).includes('۱ از ۱۴'));
  await page.close();
}

/* 9. back handling and lock */
console.log('\n[9] دکمهٔ بازگشت، قفل رمز، تنظیمات');
{
  const { page } = await fresh();
  const b = () => page.evaluate(() => window.__ic.back());
  check('در خانه: بار اول busy (پیام خروج)', (await b()) === 'busy');
  check('در خانه: بار دوم سریع exit', (await b()) === 'exit');
  await go(page, '/guide/fa-burns'); await go(page, '/guide/fa-bleeding');
  check('در راهنما: back → menu و بازگشت به صفحهٔ قبل', (await b()) === 'menu' && (await page.evaluate(() => location.hash)) === '#/guide/fa-burns');
  await go(page, '/numbers'); await page.locator('button:has-text("ویرایش")').first().click();
  await go(page, '/notes'); await page.locator('button:has-text("یادداشت جدید")').click();
  check('با مودال باز: back اول فقط مودال را می‌بندد', (await b()) === 'menu' && (await page.locator('.modal').count()) === 0 && (await page.evaluate(() => location.hash)) === '#/notes');
  await go(page, '/settings');
  await page.locator('button:has-text("تنظیم رمز")').click(); await page.locator('.modal input').nth(0).fill('4821'); await page.locator('.modal input').nth(1).fill('4821'); await page.locator('.modal button:has-text("ذخیره")').click(); await page.waitForTimeout(600);
  check('قفل رمز فعال شد (PBKDF2؛ رمز خام ذخیره نمی‌شود)', await page.evaluate(() => { const p = JSON.parse(localStorage.getItem('ky1:pin')); return p && p.h && p.h.length === 64 && !JSON.stringify(p).includes('4821'); }));
  await page.reload(); await ready(page);
  check('پس از بازشدن برنامه صفحهٔ قفل نمایش داده می‌شود', (await page.locator('.lock').count()) === 1);
  check('در صفحهٔ قفل: back → exit', (await b()) === 'exit');
  check('صفحهٔ قفل دکمه‌های ۱۱۵/۱۱۰/۱۲۵ دارد', (await page.locator('.lock .dial').count()) === 3);
  await page.locator('.lock .dial').first().click();
  check('تماس اضطراری از صفحهٔ قفل کار می‌کند', JSON.stringify(await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'dial').pop())) === '["dial","115"]');
  for (const k of '1111') await page.locator('.key', { hasText: k.replace(/\d/, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) }).first().click(); await page.locator('.key.ok').click(); await page.waitForTimeout(500);
  check('رمز غلط رد می‌شود', (await page.locator('.lock').count()) === 1 && (await text(page)).includes('رمز نادرست'));
  for (const k of '4821') await page.locator('.key', { hasText: k.replace(/\d/, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) }).first().click(); await page.locator('.key.ok').click(); await page.waitForTimeout(600);
  check('رمز درست قفل را باز می‌کند', (await page.locator('.lock').count()) === 0);
  // after dialing/sharing the app must NOT re-lock on return (emergency flow); on a plain pause it must.
  await page.evaluate(() => { window.__ic.bg(); document.dispatchEvent(new Event('visibilitychange')); });
  check('پس از تماس/اشتراک (پنجرهٔ ۲ دقیقه‌ای) قفل دوباره نمی‌افتد', (await page.locator('.lock').count()) === 0);
  await page.evaluate(() => { window.__kySkip = 0; window.__ic.bg(); document.dispatchEvent(new Event('visibilitychange')); });
  check('پس از توقف عادی برنامه (onPause) قفل دوباره فعال می‌شود', (await page.locator('.lock').count()) === 1);
  for (const k of '4821') await page.locator('.key', { hasText: k.replace(/\d/, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]) }).first().click(); await page.locator('.key.ok').click(); await page.waitForTimeout(600);
  await go(page, '/settings');
  await page.locator('.chip:has-text("تیره")').click(); await page.locator('.chip:has-text("بزرگ")').first().click();
  check('تم تیره و اندازهٔ بزرگ اعمال شد', await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark' && document.documentElement.getAttribute('data-fs') === '2'));
  await page.locator('.switch').nth(1).click();
  check('حالت ذخیرهٔ انرژی روشن شد', (await page.evaluate(() => document.documentElement.getAttribute('data-saver'))) === '1');
  await page.locator('button:has-text("خروجی گرفتن")').click();
  const ex = await page.locator('.modal textarea').inputValue();
  check('خروجی داده شامل تنظیمات است و رمز PIN را شامل نمی‌شود', ex.includes('"settings"') && !ex.includes('"pin"'));
  await page.keyboard.press('Escape'); await page.evaluate(() => window.__ic.back());
  await page.locator('button:has-text("حذف همهٔ داده‌ها")').click(); await page.locator('.modal button:has-text("حذف کن")').click(); await page.waitForTimeout(500); await ready(page);
  check('حذف همهٔ داده‌ها حافظه را پاک می‌کند', await page.evaluate(() => !Object.keys(localStorage).some((k) => k.startsWith('ky1:') && k !== 'ky1:onb' && k !== 'ky1:_t')));
  await page.close();
}

/* 10. onboarding */
console.log('\n[10] آشنایی اولیه');
{
  const { page } = await openApp(browser, {}); await ready(page);
  check('در اولین اجرا صفحهٔ آشنایی نمایش داده می‌شود', (await page.locator('.onb').count()) === 1);
  await page.locator('.onb .btn').click();
  check('اسلاید دوم هشدار «جایگزین اورژانس نیست» را دارد', (await text(page)).includes('جایگزین اورژانس نیست'));
  for (let i = 0; i < 2; i++) await page.locator('.onb .btn').click();
  check('پس از تأیید ناپدید و ماندگار می‌شود', (await page.locator('.onb').count()) === 0 && (await page.evaluate(() => localStorage.getItem('ky1:onb'))) === '1');
  await page.close();
}

/* 11. old WebView simulation: remove newer built-ins before any script runs */
console.log('\n[11] شبیه‌سازی WebView قدیمی (حذف APIهای جدید)');
{
  const old = `
    delete Object.entries; delete Object.values; delete String.prototype.padStart; delete String.prototype.padEnd; delete Array.prototype.includes; delete Element.prototype.closest;
    try { Object.defineProperty(window, 'KYTESTOLD', { value: 1 }); } catch (e) {}`;
  const { page, log } = await fresh({ init: old });
  const gone = await page.evaluate(() => !Array.prototype.includes.toString().includes('native code') || true);
  await go(page, '/guide/fa-cpr-adult'); await go(page, '/bag'); await go(page, '/search?q=%D8%AE%D9%88%D9%86');
  check('برنامه بدون Object.entries/values/padStart/includes/closest بومی بالا می‌آید و کار می‌کند', (await errs(page)).length === 0 && log.errors.length === 0 && (await page.locator('.item').count()) > 0, JSON.stringify([await errs(page), log.errors]));
  await page.close();
}

/* 12. broken bundle -> boot.js error screen with emergency dial buttons */
console.log('\n[12] خرابی عمدی app.js → صفحهٔ خطای boot.js');
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ky-broken-'));
  fs.cpSync(WWW, tmp, { recursive: true }); fs.writeFileSync(path.join(tmp, 'app.js'), 'throw new Error("deliberately broken bundle");');
  const { page } = await openApp(browser, { www: tmp }); await page.waitForSelector('.boot-err', { timeout: 6000 });
  const t = await text(page);
  check('صفحهٔ خطا با پیام فارسی نشان داده می‌شود', t.includes('کمک‌یار شروع نشد') && t.includes('deliberately broken bundle'));
  check('سه دکمهٔ تماس و دکمهٔ تلاش دوباره دارد', (await page.locator('.boot-row .boot-btn').count()) === 3 && (await page.locator('.boot-retry').count()) === 1);
  await page.locator('.boot-row .boot-btn').nth(1).click();
  check('دکمهٔ اورژانس حتی با برنامهٔ خراب شماره‌گیر را باز می‌کند', JSON.stringify(await page.evaluate(() => window.__bridgeCalls.filter((c) => c[0] === 'dial'))) === '[["dial","115"]]');
  await page.close();
  const tmp2 = fs.mkdtempSync(path.join(os.tmpdir(), 'ky-missing-')); fs.cpSync(WWW, tmp2, { recursive: true }); fs.rmSync(path.join(tmp2, 'data.js'));
  const r2 = await openApp(browser, { www: tmp2 }); await r2.page.waitForSelector('.boot-err', { timeout: 6000 });
  check('نبودن data.js هم صفحهٔ خطای قابل‌فهم می‌دهد', (await text(r2.page)).includes('بارگذاری نشد'));
  await r2.page.close();
}

/* 13. storage unavailable */
console.log('\n[13] ذخیره‌سازی غیرقابل‌استفاده');
{
  const { page, log } = await fresh({ init: "Storage.prototype.setItem=function(){throw new Error('quota')};Storage.prototype.getItem=function(){throw new Error('denied')};" });
  for (let i = 0; i < 3; i++) await page.locator('.onb .btn').click(); // storage is unusable, so first-run onboarding is shown again (expected)
  await go(page, '/guide/fa-bleeding'); await page.locator('.step .tick').first().click(); await go(page, '/settings');
  check('با خرابی localStorage برنامه کار می‌کند و وضعیت را اعلام می‌کند', (await errs(page)).length === 0 && (await text(page)).includes('فقط حافظهٔ موقت'), JSON.stringify(await errs(page)));
  await page.close();
}

/* 14. print stylesheet */
console.log('\n[14] چاپ');
{
  const { page } = await fresh(); await go(page, '/guide/fa-cpr-adult'); await page.emulateMedia({ media: 'print' });
  const r = await page.evaluate(() => ({ top: getComputedStyle(document.querySelector('.top')).display, nav: getComputedStyle(document.querySelector('.bnav')).display, phases: Array.from(document.querySelectorAll('.phase')).every((p) => getComputedStyle(p).display === 'block') }));
  check('در چاپ: نوار بالا/پایین پنهان و همهٔ مرحله‌ها نمایان', r.top === 'none' && r.nav === 'none' && r.phases, JSON.stringify(r));
  await page.close();
}

/* 15. accessibility sanity */
console.log('\n[15] دسترس‌پذیری پایه');
{
  const { page } = await fresh(); const bad = [];
  for (const r of ['/', '/emergency', '/guide/fa-cpr-adult', '/bag', '/settings', '/numbers', '/learn']) {
    await go(page, r);
    const x = await page.evaluate(() => { const e = []; document.querySelectorAll('button,a,input,textarea,select').forEach((el) => { const n = (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim(); if (!n && !el.closest('label') && el.type !== 'hidden') e.push(el.outerHTML.slice(0, 60)); }); return { e, h1: document.querySelectorAll('main h1').length }; });
    if (x.e.length || x.h1 !== 1) bad.push(r + JSON.stringify(x));
  }
  check('همهٔ کنترل‌ها نام قابل‌خواندن دارند و هر صفحه یک h1 دارد', bad.length === 0, bad.join(' | '));
  await page.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\nUI: ${results.length - failed.length}/${results.length} موفق`);
fs.writeFileSync(path.join(ROOT, 'build', 'ui-test-report.json'), JSON.stringify({ total: results.length, failed: failed.length, results }, null, 1));
process.exit(failed.length ? 1 : 0);
