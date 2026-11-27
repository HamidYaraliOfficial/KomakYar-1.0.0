# راهنمای نوشتن محتوای «کمک‌یار» (برای همهٔ نویسنده‌ها)

اپ: کمک‌یار (KomakYar) — راهنمای آفلاین آمادگی و ایمنی برای ایران. محتوا داخل APK می‌رود و بی‌اینترنت خوانده می‌شود.
مشخصات کامل اپ: /mnt/user-data/uploads/attachment.txt (بخش‌های ۴ تا ۱۹ مربوط به شماست). این فایل را بخوانید.

## قواعد غیرقابل‌مذاکره
1. هیچ محتوای ساختگی یا پرکننده ننویسید. کیفیت و درستی مهم‌تر از تعداد است.
2. پزشکی/ایمنی را فقط از منابع معتبر بگیرید: WHO, IFRC, ICRC, CDC, Ready.gov, American Red Cross, AHA, ERC,
   ILCOR, Sphere, هلال‌احمر ایران، سازمان مدیریت بحران، آتش‌نشانی/اورژانس ایران. وبلاگ و شبکه‌اجتماعی ممنوع.
   با WebSearch/WebFetch حقایق کلیدی (اعداد، ترتیب مراحل، سن‌ها) را واقعاً راستی‌آزمایی کنید.
   تاریخ فعلی ۲۰۲۶-۱۱-۲۳ است؛ از دستورالعمل‌های جدیدتر (مثلاً AHA/Red Cross 2025، ERC 2025) استفاده کنید و اگر دو منبع
   اختلاف دارند، در `warnings` یا `note` توضیح دهید و محافظه‌کارانه‌ترین/رایج‌ترین توصیه را بیاورید.
3. هرگز دوز دارو، نسخهٔ دارویی، روش تهاجمی یا کار نیازمند آموزش تخصصی ننویسید. (اعداد «میلی‌گرم/میلی‌لیتر» ممنوع.)
4. بزرگسال/کودک/نوزاد را با هم قاطی نکنید؛ برای هرکدام راهنمای جدا (id جدا) بنویسید.
5. هرجا خطر جانی هست، «تماس با اورژانس ۱۱۵» (یا ۱۱۰/۱۲۵ متناسب) را در `callWhen` و/یا اولین مرحله بیاورید.
6. هرگز ادعا نکنید محتوا توسط پزشک/متخصص تأیید شده است. فیلد review همیشه status="unreviewed".
7. جنگ/امنیت: فقط ایمنی غیرنظامیان و کاهش آسیب. هیچ دستور نظامی، مسیر عملیاتی، مکان حساس، خنثی‌سازی/جابه‌جایی مهمات،
   ساخت ماسک/پادزهر/ترکیب شیمیایی، یا توصیهٔ خودسرانهٔ ید پایدار/دارو. «هیچ مکانی همیشه امن نیست» را رعایت کنید.
   تشخیص مادهٔ شیمیایی از بو/رنگ ممنوع. تکیه بر «دستور رسمی مراجع» برای تخلیه/پناه‌گیری.
8. هر شمارهٔ تلفن اضطراری فقط یکی از این‌ها باشد: ۱۱۰ پلیس، ۱۱۵ اورژانس، ۱۲۵ آتش‌نشانی؛ (۱۹۴ گاز، ۱۲۱ برق، ۱۲۲ آب فقط
   در حوزهٔ خودشان، و در متن بنویسید «شمارهٔ شرکت گاز/برق/آب (در بخش شماره‌ها ببینید)»). شمارهٔ ۱۱۲ را در متن نیاورید.
9. مقادیر آب/غذا/مدت نگهداری را «قانون قطعی» ننویسید؛ بنویسید «منابع X حدود … توصیه می‌کنند» و منبع بدهید.

## سبک نوشتار
- فارسی روان، ساده، دستوری. هر مرحله یک جمله کوتاه (حداکثر ~۲۰ کلمه، حداکثر ۲۲۰ نویسه)، فعل امری («فشار دهید»).
- مراحل را به ترتیب اجرا بنویسید؛ مهم‌ترین کار اول. هر phase بین ۲ تا ۸ مرحله.
- از ZWNJ درست استفاده کنید (می‌کنید، کمک‌های اولیه). اعداد در متن را فارسی بنویسید (۱۱۵، ۳۰ تا فشار → «۳۰»).
- اصطلاح انگلیسی فقط برای CPR و AED. بقیه فارسی.
- هیچ ایموجی.

## قالب هر راهنما (JSON)
هر فایل = آرایهٔ JSON از اشیای زیر (UTF-8، بدون کامنت):
{
  "id": "fa-bleeding",                 // یکتا؛ الگوی ^[a-z]{2}-[a-z0-9-]+$ ؛ از فهرست شناسه‌ها (پایین) بگیرید
  "cat": "firstaid",                   // firstaid|emergency|war|quake|disaster|infra|mental|vulnerable|travel
  "title": "خونریزی شدید",
  "titleEn": "Severe bleeding",
  "summary": "یک یا دو جمله (≤۱۸۰ نویسه)",
  "urgency": "critical",               // critical|high|medium|low
  "age": "all",                        // all|adult|child|infant
  "keywords": ["خون","خونریزی",...],   // ≥۶ مترادف/عامیانه/املای دیگر (برای جست‌وجوی آفلاین)
  "signs": ["نشانه ..."],              // اختیاری (برای پزشکی/بحران‌های قابل‌تشخیص)
  "phases": [                          // ۱ تا ۳ مرحله‌بندی، به ترتیب
    {"key":"now","title":"اقدامات فوری","steps":["..."]},
    {"key":"next","title":"اقدامات بعدی","steps":["..."]},
    {"key":"after","title":"پس از بحران / مراقبت بعدی","steps":["..."]}
  ],
  "dont": ["کاری که نباید کرد"],       // برای firstaid و emergency اجباری
  "callWhen": ["چه زمانی تماس اورژانس/کمک رسمی"], // برای firstaid و emergency اجباری
  "call": ["115"],                     // اختیاری؛ فقط از 110,115,125,194,121,122 (رشتهٔ لاتین)
  "warnings": ["هشدار مهم"],           // اختیاری
  "related": ["fa-cpr-adult"],         // اختیاری؛ شناسه‌های راهنمای دیگر از فهرست
  "art": "pressure",                   // اختیاری؛ فقط یکی از: dch,pressure,recovery,cpr,cpr-infant,choking,burn,fast,uxo,plan,flood,co,fire-exit
  "sources": [{"org":"IFRC","title":"عنوان سند","url":"https://...","year":2020}], // ≥۱؛ url فقط اگر واقعاً باز کردید/در نتایج همان دامنهٔ رسمی دیدید؛ وگرنه url را نگذارید
  "region": "general",                 // general | iran-adapted
  "review": {"status":"unreviewed","lastReviewed":"2026-11-23","note":"تهیه‌شده از منابع نام‌برده؛ بازبینی تخصصی انجام نشده است."}
}
- برای `cat` غیرپزشکی که «۳ مرحله» معنا ندارد، فقط مرحله‌های لازم را بیاورید (مثلاً فقط now).
- برای راهنماهای «آمادگی» مرحلهٔ now را «آمادگی پیش از رویداد» عنوان بدهید (title آزاد است؛ key یکی از now/next/after).
- اگر منبعی دقیقاً همین ادعا را پشتیبانی نمی‌کند، آن ادعا را ننویسید.

## فهرست قطعی شناسه‌ها (id)
firstaid: fa-bleeding fa-wounds fa-burns fa-fracture fa-sprain fa-head-injury fa-spine fa-unconscious fa-seizure fa-stroke
 fa-heart-attack fa-cardiac-arrest fa-cpr-adult fa-cpr-child fa-cpr-infant fa-aed fa-choking-adult fa-choking-child
 fa-choking-infant fa-poison-drug fa-poison-food fa-co-poisoning fa-anaphylaxis fa-allergy fa-heatstroke fa-hypothermia
 fa-dehydration fa-electric-shock fa-drowning fa-animal-bite fa-snakebite fa-eye-injury fa-nosebleed fa-chest-pain
 fa-breathing fa-low-sugar fa-shock
emergency (سناریوهای مرکز اضطراری، هرکدام سه‌مرحله‌ای now/next/after و کوتاه): em-war-threat em-explosion-sound
 em-earthquake em-fire em-trapped-rubble em-flood em-severe-injury em-bleeding em-choking em-poisoning em-electric-shock
 em-gas-leak em-road-accident em-missing-family em-power-outage em-water-outage em-network-outage em-storm
war: wr-prepare wr-explosion-attack wr-shelter-home wr-evacuation wr-uxo wr-chemical wr-radiological wr-communications
quake: eq-before eq-during eq-after eq-trapped
disaster: ds-flood ds-fire ds-gas-leak ds-storm ds-heatwave ds-coldwave ds-building-collapse ds-landslide ds-sandstorm
 ds-air-pollution ds-industrial ds-fall-height
infra: in-power-24h in-power-multiday in-water in-internet in-mobile-network in-fuel in-transport in-water-contamination
 in-food-storage in-waste in-hygiene in-medicine-storage in-lighting in-heating-ventilation in-battery-saving
mental: mh-anxiety mh-child-scared mh-elderly mh-shock mh-listening mh-calming mh-family-contact mh-news-rumors mh-professional-help
vulnerable: vu-children vu-elderly vu-disability vu-infants
travel: tr-checklist tr-vehicle-prep tr-road-trip tr-crash tr-breakdown tr-night tr-winter tr-snow-stuck tr-stay-in-car
 tr-hiking tr-lost-nature tr-lost-mountain tr-heat tr-wildlife tr-insects tr-first-aid-outdoors tr-emergency-contact tr-packing-list

فایل خروجی و اعتبارسنجی: بعد از نوشتن، اجرا کنید:
  node /home/claude/KomakYar_Android/Source/scripts/validate-content.mjs <file.json>
تا خطای ساختاری صفر شود. خطاهای related-ناشناس تا پایان کار همهٔ نویسنده‌ها طبیعی‌اند (فقط هشدار).
