// Content access (window.KYDATA is produced by scripts/build-www.mjs from content/**).
if (!window.KYDATA || !window.KYDATA.guides || !window.KYDATA.guides.length) throw new Error('KYDATA missing: content failed to load');
export const D = window.KYDATA;
export const G = {};
D.guides.forEach((g) => { G[g.id] = g; });
export const CATS = {
  firstaid: { t: 'کمک‌های اولیه', ic: 'cross', d: 'قلب و تنفس، خونریزی، سوختگی، مسمومیت و…' },
  emergency: { t: 'مرکز اضطراری', ic: 'alert', d: 'سناریوهای فوری، مرحله‌به‌مرحله' },
  war: { t: 'جنگ و امنیت غیرنظامی', ic: 'shield', d: 'آمادگی، پناه‌گیری و کاهش آسیب' },
  quake: { t: 'زلزله', ic: 'quake', d: 'پیش از، هنگام و پس از زلزله' },
  disaster: { t: 'بلایا و حوادث', ic: 'storm', d: 'سیل، آتش، طوفان، گرما، سرما…' },
  infra: { t: 'قطع زیرساخت', ic: 'plug', d: 'قطع برق، آب، اینترنت و سوخت' },
  mental: { t: 'سلامت روان', ic: 'heart', d: 'حمایت اولیه، آرام‌سازی، خبر و شایعه' },
  vulnerable: { t: 'گروه‌های آسیب‌پذیر', ic: 'people', d: 'کودک، نوزاد، سالمند، معلولیت' },
  travel: { t: 'سفر و طبیعت‌گردی', ic: 'car', d: 'جاده، زمستان، کوهستان، گم‌شدن' },
};
export const CATNAMES = {}; Object.keys(CATS).forEach((k) => { CATNAMES[k] = CATS[k].t; });
export const URG = { critical: 'حیاتی', high: 'مهم', medium: 'متوسط', low: 'عادی' };
export const AGES = { all: 'همه', adult: 'بزرگسال', child: 'کودک', infant: 'نوزاد' };
export const NUM = {}; D.numbers.numbers.forEach((n) => { NUM[n.id] = n; });
export const byCat = (c) => D.guides.filter((g) => g.cat === c);
export const SRCV = {
  read: 'صفحه هنگام تهیهٔ محتوا باز و خوانده شد',
  listed: 'در نتایج جست‌وجوی دامنهٔ رسمی دیده شد؛ متن کامل بازبینی نشد',
  org: 'ارجاع در سطح سازمان یا سند؛ صفحه هنگام تهیه باز نشد',
};
export const VERSION = (D.meta && D.meta.version) || '1.0.0';
