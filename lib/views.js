import { site, ROOMS, PASSPORT, STATUS, MAX_PEOPLE, availability } from './site.js';
import { heroArt } from './art.js';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const money = (n) => `<span class="num">${n.toLocaleString('en-US')}</span> ${esc(site.currency)}`;
const dateFmt = new Intl.DateTimeFormat('ar-DZ-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const date = (d) => `<time datetime="${esc(d)}">${dateFmt.format(new Date(d))}</time>`;
const days = (p) => Math.round((Date.parse(p.end) - Date.parse(p.start)) / 864e5) + 1;
const dayWord = (n) => (n >= 3 && n <= 10 ? `${n} أيام` : `${n} يوماً`);
const nightWord = (n) => (n === 1 ? 'ليلة واحدة' : n === 2 ? 'ليلتان' : n <= 10 ? `${n} ليالٍ` : `${n} ليلة`);
const list = (items, cls = '') => `<ul class="${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const waLink = () => `https://wa.me/${site.whatsapp.replace(/\D/g, '')}`;

function page({ title, body, description = 'برامج عمرة مشروحة بالتفصيل، مع تسجيل مباشر عبر الموقع.', noindex = false, admin = false, sample = false }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/el-messiri-arabic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body>
<a class="skip" href="#main">انتقل إلى المحتوى</a>
<header class="top band"><a class="brand" href="/">${esc(site.name)}</a>
${admin ? '<nav class="admin-nav" aria-label="قائمة الإدارة"><a href="/admin">الطلبات</a><a href="/admin/programs">البرامج والأسعار</a></nav>' : `<nav aria-label="القائمة الرئيسية"><a href="/#programs">البرامج</a><a href="/#rites">مناسك العمرة</a><a href="/#prepare">التحضير</a><a href="/#faq">أسئلة</a></nav><a class="btn small" href="/register">سجّل الآن</a>`}</header>
<main id="main">${body}</main>
${admin ? '' : `<footer class="band"><div><strong class="brand">${esc(site.name)}</strong>
${site.address ? `<p>${esc(site.address)}</p>` : ''}${site.license ? `<p>رخصة رقم ${esc(site.license)}</p>` : ''}</div>
<div class="links"><a href="/#programs">البرامج</a><a href="/register">التسجيل</a>
${site.phone ? `<a href="tel:${esc(site.phone.replace(/\s/g, ''))}">اتصل: <bdi dir="ltr">${esc(site.phone)}</bdi></a>` : ''}
${site.whatsapp ? `<a href="${esc(waLink())}" rel="noopener">واتساب</a>` : ''}</div>
${sample ? '<p class="sample">البرامج والأسعار والتواريخ المعروضة أمثلة للتجربة فقط.</p>' : ''}</footer>`}
</body>
</html>`;
}

function seatNote({ state, left }) {
  if (state === 'closed') return '<p class="seats off">انتهى التسجيل</p>';
  if (state === 'full') return '<p class="seats off">اكتملت المقاعد</p>';
  return `<p class="seats">المقاعد المتبقية: <b class="num">${left}</b></p>`;
}

const hasSample = (programs) => programs.some((p) => p.sample);

/** Form controls that carry their saved value and error message. */
function controls(values, errors) {
  const aria = (id) => (errors[id] ? ` aria-invalid="true" aria-describedby="${id}-err"` : '');
  const field = (id, label, control) => `<div class="field"><label for="${id}">${label}</label>${control}${errors[id] ? `<p class="err" id="${id}-err">${esc(errors[id])}</p>` : ''}</div>`;
  const input = (id, label, attrs = '', required = true) => field(id, label, `<input id="${id}" name="${id}" value="${esc(values[id])}"${required ? ' required' : ''} ${attrs}${aria(id)}>`);
  const area = (id, label, rows, max) => field(id, label, `<textarea id="${id}" name="${id}" rows="${rows}" maxlength="${max}"${aria(id)}>${esc(values[id])}</textarea>`);
  const select = (id, label, opts) => field(id, label, `<select id="${id}" name="${id}" required${aria(id)}><option value="">اختر</option>${opts.map(([v, t, extra = '']) => `<option value="${esc(v)}"${values[id] === v ? ' selected' : ''}${extra}>${esc(t)}</option>`).join('')}</select>`);
  return { aria, field, input, area, select };
}

const minPrice = (p) => Math.min(...Object.values(p.prices));

function programCard(p, avail) {
  return `<article class="program">
<h3><a href="/programs/${esc(p.id)}">${esc(p.name)}</a></h3>
<p>${esc(p.summary)}</p>
<p class="price">ابتداءً من <strong>${money(minPrice(p))}</strong> <span>للشخص</span></p>
<dl><div><dt>الذهاب</dt><dd>${date(p.start)}</dd></div>
<div><dt>المدة</dt><dd>${dayWord(days(p))}</dd></div>
<div><dt>فندق مكة</dt><dd>${esc(p.hotels.makkah.distance)}</dd></div>
<div><dt>الوجبات</dt><dd>${esc(p.meals)}</dd></div>
${p.suits ? `<div><dt>مناسب لـ</dt><dd>${esc(p.suits)}</dd></div>` : ''}</dl>
${seatNote(avail)}
<div class="actions"><a class="btn" href="/programs/${esc(p.id)}">تفاصيل البرنامج</a>${avail.state === 'open' ? `<a class="btn line" href="/register?program=${esc(p.id)}">سجّل</a>` : ''}</div>
</article>`;
}

const RITES = [
  ['الإحرام', 'يغتسل المعتمر ويلبس ثياب الإحرام، ثم ينوي العمرة عند الميقات ويقول: «لبيك اللهم عمرة»، ويكثر من التلبية حتى يبدأ الطواف.'],
  ['الطواف', 'سبعة أشواط حول الكعبة، تبدأ من الحجر الأسود وتنتهي عنده، والكعبة على يسار الطائف. ثم يصلي ركعتين خلف مقام إبراهيم إن تيسّر.'],
  ['السعي', 'سبعة أشواط بين الصفا والمروة، تبدأ من الصفا وتنتهي بالمروة. الذهاب شوط والرجوع شوط.'],
  ['الحلق أو التقصير', 'يحلق الرجل رأسه أو يقصّره، وتقصّر المرأة من شعرها قدر أنملة. وبذلك تتم العمرة ويتحلل المعتمر من إحرامه.'],
];
const FAQ = [
  ['ماذا يحدث بعد التسجيل؟', 'يصلك رقم طلب على الشاشة، ثم نتصل بك لتأكيد المقعد وشرح الوثائق وطريقة الدفع. التسجيل لا يلزمك بأي دفع عبر الموقع.'],
  ['هل يمكنني تسجيل عائلتي كلها في طلب واحد؟', `نعم، اكتب عدد الأشخاص في الطلب (إلى غاية ${MAX_PEOPLE} شخصاً)، ونأخذ معلومات كل فرد عند الاتصال.`],
  ['ما الفرق بين الغرفة الرباعية والثنائية؟', 'السعر للشخص الواحد. كلما قلّ عدد المقيمين في الغرفة ارتفع السعر للشخص.'],
  ['هل أحتاج إلى خبرة سابقة بالمناسك؟', 'لا. يرافقك مرشد يشرح كل خطوة قبلها ويؤدي العمرة مع المجموعة.'],
];

export function home(programs, avail) {
  return page({
    sample: hasSample(programs),
    title: `${site.name} | برامج العمرة`,
    body: `<section class="hero">${heroArt}<div class="hero-text"><h1>عمرتك واضحة من التسجيل إلى الرجوع</h1>
<p>اختر برنامجك، واعرف الفندق والرحلة والسعر وما ستفعله كل يوم قبل أن تسجّل.</p>
<div class="actions"><a class="btn gold" href="#programs">شاهد البرامج</a><a class="btn ghost" href="/register">سجّل الآن</a></div></div></section>
<section class="band" id="programs"><h2>برامج العمرة</h2>${programs.length ? `<div class="programs">${programs.map((p) => programCard(p, avail(p))).join('')}</div>` : '<p class="lead">نحضّر البرامج القادمة. عد قريباً للاطلاع عليها.</p>'}</section>
<section class="band deep" id="rites"><h2>كيف تؤدى العمرة</h2><p class="lead">أربعة أعمال بالترتيب، والمرشد معك في كل واحد منها.</p>
<ol class="rites">${RITES.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
<blockquote>لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ</blockquote></section>
<section class="band rose" id="prepare"><h2>ما تحضّره قبل السفر</h2><div class="cols">
<div><h3>الوثائق</h3>${list(['جواز سفر صالح لستة أشهر على الأقل من تاريخ السفر', 'صور شمسية حديثة', 'شهادة التلقيح المطلوبة، ومنها لقاح التهاب السحايا'], 'ticks')}<p class="hint">الشروط قد تتغير، ونؤكد لك القائمة النهائية عند الاتصال.</p></div>
<div><h3>الحقيبة</h3>${list(['ثياب الإحرام للرجال، ولباس ساتر مريح للنساء', 'حذاء مريح للمشي الطويل', 'أدويتك المعتادة مع الوصفة الطبية', 'مستلزمات نظافة بلا عطر أثناء الإحرام'], 'ticks')}</div></div></section>
<section class="band" id="faq"><h2>أسئلة متكررة</h2><div class="faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="band cta"><h2>جاهز لاختيار موعدك؟</h2><a class="btn gold" href="/register">سجّل طلبك</a></section>`,
  });
}

export function programPage(p, avail, programs) {
  const stay = (city, key) => (p.nights[key] ? `<div><dt>${city}</dt><dd><b>${nightWord(p.nights[key])}</b>${esc(p.hotels[key].name)}<br>${esc(p.hotels[key].distance)}</dd></div>` : '');
  return page({
    sample: hasSample(programs), title: `${p.name} | ${site.name}`, description: p.summary,
    body: `<section class="band deep head"><a class="back" href="/#programs">كل البرامج</a><h1>${esc(p.name)}</h1><p class="lead">${esc(p.summary)}</p>
<p class="dates">من ${date(p.start)} إلى ${date(p.end)}، ${dayWord(days(p))}</p></section>
<div class="band detail"><div>
<section><h2>الإقامة والرحلة</h2><dl class="facts">${stay('مكة المكرمة', 'makkah')}${stay('المدينة المنورة', 'madinah')}
<div><dt>الطيران</dt><dd>${esc(p.flight)}</dd></div><div><dt>الوجبات</dt><dd>${esc(p.meals)}</dd></div></dl></section>
${p.itinerary.length ? `<section><h2>البرنامج يوماً بيوم</h2><ol class="days">${p.itinerary.map((d) => `<li><span>${esc(d.days)}</span><h3>${esc(d.title)}</h3><p>${esc(d.text)}</p></li>`).join('')}</ol></section>` : ''}
<section class="cols">${p.included.length ? `<div><h2>السعر يشمل</h2>${list(p.included, 'ticks')}</div>` : ''}${p.excluded.length ? `<div><h2>لا يشمل</h2>${list(p.excluded, 'crosses')}</div>` : ''}</section>
</div><aside><h2>السعر للشخص</h2><dl class="rooms">${Object.entries(ROOMS).filter(([k]) => p.prices[k]).map(([k, label]) => `<div><dt>${label}</dt><dd>${money(p.prices[k])}</dd></div>`).join('')}</dl>
${seatNote(avail)}${avail.state === 'open' ? `<a class="btn" href="/register?program=${esc(p.id)}">سجّل في هذا البرنامج</a><p class="hint">بدون دفع الآن. نتصل بك لتأكيد المقعد.</p>` : '<a class="btn" href="/#programs">شاهد البرامج الأخرى</a>'}</aside></div>`,
  });
}

export function registerPage(programs, avail, values = {}, errors = {}) {
  const open = programs.filter((p) => avail(p).state === 'open');
  if (!open.length) return messagePage('التسجيل مغلق حالياً', 'لا يوجد برنامج مفتوح للتسجيل الآن. عد قريباً للاطلاع على المواعيد الجديدة.');
  const { aria, input, area, select } = controls(values, errors);
  return page({
    sample: hasSample(programs), title: `التسجيل في العمرة | ${site.name}`,
    body: `<section class="band register"><div class="intro"><h1>سجّل طلب العمرة</h1><p>املأ الطلب في دقيقتين، ونتصل بك لتأكيد المقعد. لا يوجد أي دفع عبر الموقع.</p>
<div class="total" aria-live="polite" id="total" data-currency="${esc(site.currency)}" hidden></div></div>
<form method="post" action="/register" id="register-form">
${Object.keys(errors).length ? '<p class="alert" role="alert">راجع الخانات المؤشر عليها ثم أعد الإرسال.</p>' : ''}
<fieldset><legend>الرحلة</legend>
${select('program', 'البرنامج', open.map((p) => [p.id, `${p.name} (${dateFmt.format(new Date(p.start))})`, ` data-prices="${esc(JSON.stringify(p.prices))}"`]))}
<div class="pair">${select('room', 'نوع الغرفة', Object.entries(ROOMS))}
${input('people', 'عدد الأشخاص', `type="number" inputmode="numeric" min="1" max="${MAX_PEOPLE}"`)}</div></fieldset>
<fieldset><legend>معلوماتك</legend>
${input('name', 'الاسم الكامل', 'autocomplete="name" minlength="3" maxlength="100"')}
<div class="pair">${input('phone', 'رقم الهاتف', 'type="tel" dir="ltr" autocomplete="tel" maxlength="30"')}
${input('city', 'المدينة', 'autocomplete="address-level2" maxlength="80"')}</div>
${select('passport', 'حالة جواز السفر', Object.entries(PASSPORT))}
${area('notes', 'ملاحظات (اختياري)', 3, 1000)}</fieldset>
<div class="hp" aria-hidden="true"><label for="website">اترك هذه الخانة فارغة</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="field check"><input type="checkbox" id="consent" name="consent" value="yes" required${values.consent === 'yes' ? ' checked' : ''}${aria('consent')}><label for="consent">أوافق على أن تستعمل الوكالة هذه المعلومات للاتصال بي بخصوص طلب العمرة.</label>${errors.consent ? `<p class="err" id="consent-err">${esc(errors.consent)}</p>` : ''}</div>
<button class="btn">أرسل الطلب</button></form></section>`,
  });
}

export const thanksPage = (ref) => page({
  title: `تم استلام طلبك | ${site.name}`, noindex: true,
  body: `<section class="band message"><h1>تم استلام طلبك</h1><p>احتفظ برقم الطلب، وسنتصل بك على الهاتف لتأكيد المقعد.</p><p class="ref num">${esc(ref)}</p><a class="btn" href="/#prepare">ماذا أحضّر للسفر؟</a></section>`,
});

export const messagePage = (title, text) => page({
  title: `${title} | ${site.name}`, noindex: true,
  body: `<section class="band message"><h1>${esc(title)}</h1><p>${esc(text)}</p><a class="btn" href="/">الصفحة الرئيسية</a></section>`,
});

export function adminPage(rows, programs) {
  const name = (id) => programs.find((p) => p.id === id)?.name ?? id;
  const when = new Intl.DateTimeFormat('ar-DZ-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short', timeZone: process.env.TZ || 'Africa/Algiers' });
  const count = (s) => rows.filter((r) => r.status === s).length;
  return page({
    title: 'طلبات التسجيل', noindex: true, admin: true,
    body: `<section class="band"><div class="admin-head"><h1>طلبات التسجيل</h1><a class="btn small" href="/admin/export.csv">تنزيل ملف Excel (CSV)</a></div>
<ul class="counts">${Object.entries(STATUS).map(([k, t]) => `<li><b class="num">${count(k)}</b> ${t}</li>`).join('')}</ul>
${rows.length ? `<div class="scroll"><table><thead><tr><th>الطلب</th><th>المعتمر</th><th>البرنامج</th><th>الأشخاص</th><th>المجموع</th><th>الجواز</th><th>ملاحظات</th><th>الحالة</th></tr></thead><tbody>
${rows.map((r) => `<tr><td><b class="num">${esc(r.ref)}</b><br>${when.format(new Date(r.created_at))}</td><td><b>${esc(r.name)}</b><br><a href="tel:${esc(r.phone)}"><bdi dir="ltr">${esc(r.phone)}</bdi></a><br>${esc(r.city)}</td><td>${esc(name(r.program))}<br>${esc(ROOMS[r.room])}</td><td>${r.people}</td><td>${money(r.total)}</td><td>${esc(PASSPORT[r.passport])}</td><td class="notes">${esc(r.notes)}</td>
<td><form method="post" action="/admin/status"><input type="hidden" name="id" value="${r.id}"><select name="status" aria-label="حالة طلب ${esc(r.name)}">${Object.entries(STATUS).map(([k, t]) => `<option value="${k}"${r.status === k ? ' selected' : ''}>${t}</option>`).join('')}</select><button class="btn small">حفظ</button></form></td></tr>`).join('')}</tbody></table></div>` : '<p class="lead">لا توجد طلبات بعد. ستظهر هنا فور تسجيل أول معتمر.</p>'}</section>`,
  });
}

const DONE = { saved: 'تم حفظ البرنامج، وهو ظاهر الآن كما عدّلته.', hide: 'تم إخفاء البرنامج من الموقع.', show: 'البرنامج ظاهر في الموقع من جديد.', deleted: 'تم حذف البرنامج.' };

export function adminPrograms(programs, avail, done) {
  const state = (p, a) => (p.hidden ? 'مخفي' : a.state === 'closed' ? 'انتهى التسجيل' : a.state === 'full' ? 'اكتملت المقاعد' : 'ظاهر');
  const action = (p, name, label, confirm = '') => `<form method="post" action="/admin/programs/${esc(p.id)}/${name}"${confirm ? ` data-confirm="${esc(confirm)}"` : ''}><button class="btn line small">${label}</button></form>`;
  return page({
    title: 'البرامج والأسعار', noindex: true, admin: true,
    body: `<section class="band"><div class="admin-head"><h1>البرامج والأسعار</h1><a class="btn small" href="/admin/programs/new">أضف برنامجاً</a></div>
${Object.hasOwn(DONE, done ?? '') ? `<p class="ok" role="status">${DONE[done]}</p>` : ''}
${programs.length ? `<ul class="manage">${programs.map((p) => {
    const a = avail(p);
    return `<li><div><h2>${esc(p.name)}</h2><p>${date(p.start)}، ${dayWord(days(p))}</p>
<p><b>${state(p, a)}</b>${p.sample ? '، <span class="err">مثال، عدّله أو احذفه</span>' : ''}</p></div>
<dl>${Object.entries(ROOMS).filter(([k]) => p.prices[k]).map(([k, t]) => `<div><dt>${t}</dt><dd>${money(p.prices[k])}</dd></div>`).join('')}
<div><dt>المقاعد المتبقية</dt><dd>${a.left} من ${p.seats}</dd></div></dl>
<div class="actions"><a class="btn small" href="/admin/programs/${esc(p.id)}">تعديل</a>${p.hidden ? action(p, 'show', 'إظهار') : action(p, 'hide', 'إخفاء')}${p.registrations ? '' : action(p, 'delete', 'حذف', `حذف «${p.name}» نهائياً؟`)}</div></li>`;
  }).join('')}</ul><p class="hint">البرنامج الذي فيه طلبات تسجيل لا يُحذف، لكن يمكن إخفاؤه.</p>` : '<p class="lead">لا توجد برامج. أضف أول برنامج ليظهر في الموقع.</p>'}</section>`,
  });
}

/** p is null for a new program. */
export function programForm(p, values, errors = {}) {
  const { input, area } = controls(values, errors);
  const n = `type="text" inputmode="numeric" maxlength="15"`;
  const stage = (d = {}) => `<li><div class="pair"><label>اليوم<input name="day_days" value="${esc(d.days)}" maxlength="60" placeholder="الأيام 2 إلى 5"></label><label>العنوان<input name="day_title" value="${esc(d.title)}" maxlength="150" placeholder="الإقامة في المدينة"></label></div>
<label>الشرح<textarea name="day_text" rows="2" maxlength="1500">${esc(d.text)}</textarea></label><button type="button" class="btn line small" data-remove hidden>احذف هذه المرحلة</button></li>`;
  return page({
    title: p ? `تعديل ${p.name}` : 'برنامج جديد', noindex: true, admin: true,
    body: `<section class="band editor"><a href="/admin/programs">كل البرامج</a><h1>${p ? `تعديل ${esc(p.name)}` : 'برنامج جديد'}</h1>
${p?.registrations ? '<p class="hint">تغيير السعر يطبق على الطلبات الجديدة فقط. الطلبات المسجلة تحتفظ بسعرها.</p>' : ''}
<form method="post" id="program-form">
${Object.keys(errors).length ? '<p class="alert" role="alert">لم يُحفظ البرنامج. راجع الخانات المؤشر عليها ثم أعد الحفظ.</p>' : ''}
<fieldset><legend>السعر للشخص (${esc(site.currency)})</legend><div class="trio">${Object.entries(ROOMS).map(([k, t]) => input(`price_${k}`, t, n, false)).join('')}</div>
<p class="hint">اترك السعر فارغاً إذا كانت الغرفة غير متوفرة.</p></fieldset>
<fieldset><legend>التعريف والمواعيد</legend>${input('name', 'اسم البرنامج', 'maxlength="200"')}${area('summary', 'وصف قصير', 2, 400)}${input('suits', 'مناسب لمن؟ (اختياري)', 'maxlength="200"', false)}
<div class="trio">${input('start', 'تاريخ الذهاب', 'type="date"')}${input('end', 'تاريخ العودة', 'type="date"')}${input('seats', 'عدد المقاعد', n)}</div></fieldset>
<fieldset><legend>الفنادق</legend><div class="trio">${input('makkah_nights', 'ليالي مكة', n)}${input('makkah_hotel', 'فندق مكة', 'maxlength="200"')}${input('makkah_distance', 'البعد عن الحرم', 'maxlength="200"')}</div>
<div class="trio">${input('madinah_nights', 'ليالي المدينة (0 إذا لا توجد)', n)}${input('madinah_hotel', 'فندق المدينة', 'maxlength="200"', false)}${input('madinah_distance', 'البعد عن المسجد النبوي', 'maxlength="200"', false)}</div></fieldset>
<fieldset><legend>الرحلة والوجبات</legend><div class="pair">${input('flight', 'الطيران', 'maxlength="200"')}${input('meals', 'الوجبات', 'maxlength="200"')}</div>
<div class="pair">${area('included', 'السعر يشمل (كل عنصر في سطر)', 7, 4000)}${area('excluded', 'لا يشمل (كل عنصر في سطر)', 7, 4000)}</div></fieldset>
<fieldset><legend>البرنامج يوماً بيوم</legend>${errors.itinerary ? `<p class="err">${esc(errors.itinerary)}</p>` : ''}
<ol class="stages" id="stages">${[...values.itinerary, {}].map(stage).join('')}</ol><button type="button" class="btn line small" id="add-stage" hidden>أضف مرحلة</button></fieldset>
<div class="save"><button class="btn">احفظ البرنامج</button><a href="/admin/programs">إلغاء</a></div></form></section>`,
  });
}
