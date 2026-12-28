import { site, appOn, ROOMS, MEALS, PASSPORT, STATUS, MAX_PEOPLE } from './site.js';
import { L, tr, dateList, money as plainMoney } from './i18n.js';
import { MAX_DATES } from './program.js';
import { MAX_FILES, MAX_FILE, MAX_UPLOAD, KEEP_DAYS } from './files.js';
import { heroArt } from './art.js';
import { metres, mapUrl, walkUrl, DISTANCES, MAX_PHOTOS } from './hotels.js';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const linker = (lang) => (path) => (lang === 'fr' ? `/fr${path}` : path);
const money = (n, lang) => `<bdi class="num">${esc(plainMoney(n, lang, site.currency))}</bdi>`;
const list = (items, cls = '') => `<ul class="${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const waLink = (text) => `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(text)}`;
const ltr = (s) => `<bdi dir="ltr">${esc(s)}</bdi>`;
const minPrice = (hotels) => Math.min(...hotels.flatMap((h) => Object.values(h.prices)));
const TALBIYAH = 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ';

/** path: the page's address without /fr, used for the language switch; null when it has none. */
function page({ lang = 'ar', title, body, description, path = null, admin = false, menu = true }) {
  const t = L[lang], u = linker(lang), name = tr(site.name, lang);
  return `<!doctype html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(name)}</title>
<meta name="description" content="${esc(description ?? t.description)}">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">
` : ''}${path === null ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(site.url + u(path))}">
${['ar', 'fr'].map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(site.url + linker(l)(path))}">`).join('')}`}
<link rel="icon" href="/favicon.png" type="image/png">
${appOn ? `<link rel="manifest" href="${admin ? '/admin.webmanifest' : u('/app.webmanifest')}">
<link rel="apple-touch-icon" href="/icons/${admin ? 'admin' : 'app'}-180.png">
<meta name="apple-mobile-web-app-title" content="${admin ? 'إدارة عداش' : esc(name)}">
<meta name="theme-color" content="#0e5f59">
` : ''}<link rel="preload" href="/fonts/el-messiri-${lang === 'fr' ? 'latin' : 'arabic'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<script src="/app.js" defer></script>
</head>
<body data-offline="${esc(t.app.offlineForm)}">
<a class="skip" href="#main">${t.skip}</a>
<header class="top band"><a class="brand" href="${u('/')}"><img src="/logo.png" alt="" width="48" height="48">${esc(name)}</a>
${admin ? !menu ? '' : '<nav class="admin-nav" aria-label="قائمة الإدارة"><a href="/admin">الطلبات</a><a href="/admin/programs">البرامج والأسعار</a><a href="/admin/hotels">صور الفنادق</a><a href="/admin/visa-requests">طلبات التأشيرة</a><a href="/admin/visas">التأشيرات</a></nav><form method="post" action="/admin/logout" class="logout"><button>خروج</button></form>'
    : `<nav aria-label="${t.menu}">${Object.entries(t.nav).map(([k, v]) => `<a href="${u(['visas', 'hotels'].includes(k) ? `/${k}` : `/#${k}`)}">${v}</a>`).join('')}</nav>
<a class="lang" lang="${t.other}" hreflang="${t.other}" href="${esc(linker(t.other)(path ?? '/'))}">${t.otherName}</a><a class="btn small" href="${u('/register')}">${t.registerNow}</a>`}</header>
<main id="main">${body}</main>
${admin ? '' : `<footer class="band" id="contact"><div><strong class="brand"><img src="/logo.png" alt="" width="48" height="48">${esc(name)}</strong>${['license', 'agrement', 'iata'].map((k) => `<p>${t[k]} ${ltr(site[k])}</p>`).join('')}</div>
<dl><div><dt>${t.phone}</dt>${site.phones.map((n) => `<dd><a href="tel:${esc(n.replace(/\s/g, ''))}">${ltr(n)}</a></dd>`).join('')}</div>
<div><dt>${t.whatsapp}</dt><dd><a href="${esc(waLink(t.waText))}" rel="noopener">${ltr(site.whatsapp.display)}</a></dd></div>
<div><dt>${t.email}</dt><dd><a href="mailto:${esc(site.email)}">${ltr(site.email)}</a></dd></div>
<div><dt>${t.address}</dt><dd>${ltr(site.address)}</dd></div>
<div><dt>${t.follow}</dt><dd class="social">${Object.entries(site.social).map(([k, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${SOCIAL[k]}<span>${t.social[k]}</span></a>`).join('')}</dd></div></dl><p><a href="${u('/privacy')}">${t.privacy.title}</a></p></footer>${appOn ? tabs(lang, path) : ''}`}
</body>
</html>`;
}

const SOCIAL = {
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-7.5h2.6l.5-3.2H14V8.4c0-1 .4-1.7 1.8-1.7h1.5V3.9C17 3.8 16.1 3.7 15.2 3.7c-2.6 0-4.3 1.6-4.3 4.3v2.3H8v3.2h2.9V21z" fill="currentColor"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="16.9" cy="7.1" r="1.2" fill="currentColor"/></svg>',
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.6 6.9A8.3 8.3 0 1 0 20.3 12H12.3" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
};

const ICONS = {
  programs: '<path d="M4 9 12 5l8 4v11H4z"/><path d="M4 12h16"/>',
  visas: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/>',
  guide: '<path d="M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zm0 0v14"/>',
  contact: '<path d="M5 4h4l2 5-2 1a11 11 0 0 0 5 5l1-2 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
};
/** The bottom bar of the installed app, where there is no address bar and the top menu is hidden. */
function tabs(lang, path) {
  const u = linker(lang);
  const at = { programs: ['/', path === '/' || path?.startsWith('/programs') || path?.startsWith('/register')], visas: ['/visas', path?.startsWith('/visas')], guide: ['/guide', path === '/guide'] };
  return `<nav class="tabs" aria-label="${L[lang].menu}">${Object.entries(L[lang].app.tabs).map(([k, label]) => `<a href="${at[k] ? u(at[k][0]) : '#contact'}"${at[k]?.[1] ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>${label}</a>`).join('')}</nav>`;
}

/** The button stays hidden until the browser offers to install; the steps work everywhere. */
const install = (title, text, x, cls = '') => (!appOn ? '' : `<section class="band install ${cls}" id="install"><div><h2>${title}</h2><p>${text}</p><button type="button" class="btn" data-install hidden>${x.button}</button></div>
<div>${['android', 'iphone'].map((k) => `<details data-steps="${k}"><summary>${x[k][0]}</summary><ol>${x[k][1].map((s) => `<li>${s}</li>`).join('')}</ol></details>`).join('')}<p class="hint gap">${x.inApp}</p></div></section>`);

const seatNote = (t, { state, left }) => (state !== 'open' ? `<p class="seats off">${t[state]}</p>` : left === null ? '' : `<p class="seats">${t.left(left)}</p>`);
const departures = (t, lang, p, a) => (p.dates.length ? esc(dateList(a.dates.length ? a.dates : p.dates, lang)) : t.dateTbc);
const fact = (label, value) => (value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : '');

/** Form controls that carry their saved value and error message. */
function controls(values, errors, choose = 'اختر') {
  const aria = (id) => (errors[id] ? ` aria-invalid="true" aria-describedby="${id}-err"` : '');
  const field = (id, label, control) => `<div class="field"><label for="${id}">${label}</label>${control}${errors[id] ? `<p class="err" id="${id}-err">${esc(errors[id])}</p>` : ''}</div>`;
  const input = (id, label, attrs = '', required = true) => field(id, label, `<input id="${id}" name="${id}" value="${esc(values[id])}"${required ? ' required' : ''} ${attrs}${aria(id)}>`);
  const area = (id, label, rows, max, attrs = '') => field(id, label, `<textarea id="${id}" name="${id}" rows="${rows}" maxlength="${max}" ${attrs}${aria(id)}>${esc(values[id])}</textarea>`);
  const select = (id, label, opts) => field(id, label, `<select id="${id}" name="${id}" required${aria(id)}><option value="">${choose}</option>${opts.map(([v, text, extra = '']) => `<option value="${esc(v)}"${values[id] === v ? ' selected' : ''}${extra}>${esc(text)}</option>`).join('')}</select>`);
  return { aria, field, input, area, select };
}

const BUILDING = '<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M20 72V30l22-10v52M42 72V12l36-6v66M78 72V26l22 8v38M10 72h100" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 22h6m8-1h6M50 34h6m8 0h6M50 46h6m8 0h6M27 38h7m-7 12h7m52-12h7m-7 12h7M56 72V58h9v14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" fill="none"/></svg>';
/** One photo, or a drawing until the agency adds photos. */
const cover = (lang, h, ids) => (ids?.length ? `<img class="shot" src="/photos/${ids[0]}" alt="${esc(tr(h.name, lang))}" loading="lazy">` : `<div class="shot none">${BUILDING}</div>`);
const gallery = (lang, h, ids) => (ids?.length > 1
  ? `<div class="gallery" tabindex="0" role="group" aria-label="${esc(tr(h.name, lang))}">${ids.map((id, i) => `<img src="/photos/${id}" alt="${esc(L[lang].stay.photo(tr(h.name, lang), i + 1))}" loading="lazy">`).join('')}</div>` : cover(lang, h, ids));
const far = (lang, h) => (metres(h) ? `<p class="far">${L[lang].stay.far(metres(h))}</p>` : '');
/** The street alone, since the distance has its own line. */
const street = (lang, h) => tr(h.place, lang).replace(/^\s*[\d.,]+\s*(متر|m)\s*[،,]\s*/, '');
const maps = (t, h) => `<p class="maps"><a href="${esc(mapUrl(h))}" target="_blank" rel="noopener">${t.stay.map}</a><a href="${esc(walkUrl(h))}" target="_blank" rel="noopener">${t.stay.walk}</a></p>`;

/** The departure as a calendar tile: the day large, the month beside it. */
function dayTile(t, dates) {
  if (!dates.length) return `<p class="day"><span>${t.dateTbc}</span></p>`;
  const months = new Intl.DateTimeFormat(t.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const same = dates.every((d) => d.slice(0, 7) === dates[0].slice(0, 7));
  const shown = same ? dates : dates.slice(0, 1);
  return `<p class="day"><b class="num">${shown.map((d) => Number(d.slice(8))).join(t.and)}</b><span>${months.format(new Date(dates[0]))}</span></p>`;
}

function programCard(lang, p, a, photos) {
  const t = L[lang], u = linker(lang);
  const pictured = p.hotels.find((h) => photos.get(h.name.ar)?.length);
  const near = p.hotels.map(metres).filter(Boolean).sort((x, y) => x - y)[0];
  return `<article class="program">${pictured ? cover(lang, pictured, photos.get(pictured.name.ar)) : ''}
${dayTile(t, a.dates.length ? a.dates : p.dates)}
<h3><a href="${u(`/programs/${esc(p.id)}`)}">${esc(tr(p.name, lang))}</a></h3>
<p>${esc(tr(p.summary, lang))}</p>
<dl>${fact(t.duration, p.days && t.days(p.days))}${fact(t.flight, p.direct ? t.direct : t.indirect)}
${fact(t.makkahHotels, t.hotelCount(p.hotels.length))}${fact(t.stay.nearest, near && t.stay.far(near))}${fact(t.madinahHotel, esc(tr(p.madinah, lang)))}</dl>
<div class="end"><p class="price">${t.from} <strong>${money(minPrice(p.hotels), lang)}</strong> <span>${t.perPerson}</span></p>${seatNote(t, a)}
<div class="actions"><a class="btn" href="${u(`/programs/${esc(p.id)}`)}">${t.details}</a>${a.state === 'open' ? `<a class="btn line" href="${u(`/register?program=${esc(p.id)}`)}">${t.register}</a>` : ''}</div></div>
</article>`;
}

const rites = (t) => `<section class="band deep" id="rites"><h2>${t.ritesTitle}</h2><p class="lead">${t.ritesLead}</p>
<ol class="rites">${t.rites.map(([h, d]) => `<li><h3>${h}</h3><p>${d}</p></li>`).join('')}</ol>
<blockquote><p lang="ar" dir="rtl">${TALBIYAH}</p>${t.talbiyahMeaning ? `<p class="meaning">${t.talbiyahMeaning}</p>` : ''}</blockquote></section>`;
const prepare = (t) => `<section class="band pale" id="prepare"><h2>${t.prepareTitle}</h2><div class="cols">
<div><h3>${t.documents}</h3>${list(t.documentList, 'ticks')}<p class="hint">${t.documentsHint}</p></div>
<div><h3>${t.luggage}</h3>${list(t.luggageList, 'ticks')}</div></div></section>`;

/** Kept on the phone by the service worker, so it must not depend on the database. */
export function guidePage(lang) {
  const t = L[lang], g = t.guide;
  const abroad = (n) => `+213 ${n.slice(1)}`;
  return page({
    lang, path: '/guide', title: g.title, description: g.description,
    body: `<p class="notice" id="offline" role="status" hidden>${g.offline} <a href="${linker(lang)('/')}">${g.retry}</a></p>
<section class="band"><h1>${g.title}</h1><p class="lead">${g.lead}</p>
<h2>${g.call}</h2><p>${g.callHint}</p><ul class="calls">${[site.whatsapp.display, ...site.phones].map((n) => `<li><a class="btn line" href="tel:${esc(abroad(n).replace(/\s/g, ''))}">${ltr(abroad(n))}</a></li>`).join('')}</ul></section>
${rites(t)}
${prepare(t)}`,
  });
}

export function privacyPage(lang) {
  const t = L[lang], x = t.privacy;
  return page({
    lang, path: '/privacy', title: x.title, description: x.description,
    body: `<section class="band legal"><h1>${x.title}</h1><p class="hint">${x.updated}</p>
${x.sections(KEEP_DAYS).map(([h, ps]) => `<h2>${h}</h2>${ps.map((p) => `<p>${p}</p>`).join('')}`).join('\n')}
<p><a href="mailto:${esc(site.email)}">${ltr(site.email)}</a><br><a href="tel:${esc(site.phones[0].replace(/\s/g, ''))}">${ltr(site.phones[0])}</a></p></section>`,
  });
}

export function home(lang, programs, avail, visas = [], photos = new Map()) {
  const t = L[lang], u = linker(lang);
  return page({
    lang, path: '/', title: t.tagline,
    body: `<section class="hero">${heroArt(t.artLabel)}<div class="hero-text"><h1>${t.heroTitle}</h1><p>${t.heroText}</p>
<div class="actions"><a class="btn gold" href="#programs">${t.seePrograms}</a><a class="btn ghost" href="${u('/register')}">${t.registerNow}</a></div></div></section>
<section class="band finder"><div><h2>${t.find.title}</h2><p>${t.find.lead}</p></div><a class="btn gold" href="${u('/find')}">${t.find.start}</a></section>
<section class="band" id="programs"><h2>${t.programsTitle}</h2>${programs.length ? `<div class="programs">${programs.map((p) => programCard(lang, p, avail(p), photos)).join('')}</div>` : `<p class="lead">${t.noPrograms}</p>`}</section>
${visas.length ? `<section class="band pale" id="visas"><h2>${t.visa.title}</h2><p class="lead">${t.visa.lead}</p>${visaChoices(lang, visas)}</section>` : ''}
${rites(t)}
${prepare(t)}
<section class="band" id="faq"><h2>${t.faqTitle}</h2><div class="faq">${t.faq(MAX_PEOPLE).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
${install(t.app.title, t.app.text, t.app, 'pale')}
<section class="band cta"><h2>${t.ctaTitle}</h2><a class="btn gold" href="${u('/register')}">${t.registerNow}</a></section>`,
  });
}

function hotelCard(lang, p, h, open, ids) {
  const t = L[lang], u = linker(lang);
  const at = (room) => esc(u(`/register?${new URLSearchParams({ program: p.id, hotel: h.name.ar, ...(room && { room }) })}`));
  const room = (r) => {
    const inner = `<span>${t.rooms[r]}</span><strong>${money(h.prices[r], lang)}</strong>`;
    return `<li>${open ? `<a href="${at(r)}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
  };
  return `<article class="hotel">${gallery(lang, h, ids)}<header><h3>${esc(tr(h.name, lang))}</h3>${far(lang, h)}<p>${esc(street(lang, h))}</p>${h.meals ? `<p class="meals">${t.meals[h.meals]}</p>` : ''}${maps(t, h)}</header>
<p class="label">${t.stay.perRoom}</p><ul>${ROOMS.filter((r) => h.prices[r]).map(room).join('')}</ul>${open ? `<a class="btn gold" href="${at()}">${t.stay.book}</a>` : ''}</article>`;
}

/** entries: catalogue() of the open programs. */
export function hotelsPage(lang, entries, photos) {
  const t = L[lang], x = t.stay, u = linker(lang);
  return page({
    lang, path: '/hotels', title: x.title, description: x.description,
    body: `<section class="band"><h1>${x.title}</h1><p class="lead">${entries.length ? x.lead : x.none}</p><div class="hotels">${entries.map(({ hotel: h, stays }) => `<article class="hotel">${gallery(lang, h, photos.get(h.name.ar))}<header><h2>${esc(tr(h.name, lang))}</h2>${far(lang, h)}<p>${esc(street(lang, h))}</p>${maps(t, h)}</header>
<p class="label">${x.used}</p><ul>${stays.map(({ program: p, prices }) => `<li><a href="${u(`/programs/${esc(p.id)}`)}"><span>${esc(tr(p.name, lang))}</span><strong><small>${t.from}</small> ${money(Math.min(...Object.values(prices)), lang)}</strong></a></li>`).join('')}</ul></article>`).join('')}</div><p class="hint gap">${x.approx}</p></section>`,
  });
}

/** result: from search() in hotels.js. */
export function findPage(lang, { filters: f, months, offers }, photos) {
  const t = L[lang], x = t.find, u = linker(lang);
  const month = new Intl.DateTimeFormat(t.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const select = (id, label, any, opts) => `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}">${any === null ? '' : `<option value="">${any}</option>`}${opts.map(([v, text]) => `<option value="${v}"${String(f[id] ?? '') === String(v) ? ' selected' : ''}>${text}</option>`).join('')}</select></div>`;
  return page({
    lang, path: '/find', title: x.title, description: x.description,
    body: `<section class="band deep head"><h1>${x.title}</h1><p class="lead">${x.lead}</p></section>
<section class="band results"><form class="filters" action="${u('/find')}">
${select('month', x.month, x.any, months.map((m) => [m, month.format(new Date(m))]))}
${select('room', x.room, x.cheapest, ROOMS.map((r) => [r, t.rooms[r]]))}
<div class="field"><label for="people">${x.people}</label><input id="people" name="people" type="number" inputmode="numeric" min="1" max="${MAX_PEOPLE}" value="${f.people}"></div>
<div class="field"><label for="max">${x.max}</label><input id="max" name="max" inputmode="numeric" maxlength="15" value="${f.max ?? ''}"></div>
${select('distance', x.distance, x.any, DISTANCES.map((d) => [d, x.upTo(d)]))}
${select('sort', x.sort, null, Object.entries(x.sorts))}
<button class="btn">${x.submit}</button><a href="${u('/find')}">${x.reset}</a></form>
<div><h2 role="status">${offers.length ? x.count(offers.length) : x.none}</h2><ul class="offers">${offers.map((o) => `<li>${cover(lang, o.hotel, photos.get(o.hotel.name.ar))}<div><h3>${esc(tr(o.hotel.name, lang))}</h3>${far(lang, o.hotel)}<p>${esc(tr(o.program.name, lang))}<br>${o.dates.length ? esc(dateList(o.dates, lang)) : t.dateTbc}</p></div>
<div class="sum"><p>${t.rooms[o.room]}</p><p class="price"><strong>${money(o.price, lang)}</strong> <span>${t.perPerson}</span></p>${f.people > 1 ? `<p>${x.totalFor(f.people)}: <b>${money(o.price * f.people, lang)}</b></p>` : ''}
<div class="actions"><a class="btn small" href="${esc(u(`/register?${new URLSearchParams({ program: o.program.id, hotel: o.hotel.name.ar, room: o.room, people: f.people })}`))}">${x.book}</a><a class="btn line small" href="${u(`/programs/${esc(o.program.id)}`)}">${x.program}</a></div></div></li>`).join('')}</ul></div></section>`,
  });
}

const PHOTO_PROBLEM = { type: 'الصور المقبولة: JPG أو PNG.', many: `الحد الأقصى ${MAX_PHOTOS} صور لكل فندق.`, size: 'الصورة كبيرة جداً. جرّب من متصفح حديث ليصغّرها تلقائياً.' };
export function adminHotels(entries, photos, problem) {
  return page({
    title: 'صور الفنادق', admin: true,
    body: `<section class="band"><h1>صور الفنادق</h1><p class="hint">الصورة الأولى هي الغلاف. تظهر صور الفندق في كل برنامج فيه نفس الاسم. استعمل صوراً تملكها الوكالة أو أذن لكم الفندق بنشرها.</p>
${Object.hasOwn(PHOTO_PROBLEM, problem) ? `<p class="alert" role="alert">${PHOTO_PROBLEM[problem]}</p>` : ''}
<ul class="photos">${entries.map(({ hotel: h }, i) => {
    const ids = photos.get(h.name.ar) ?? [];
    return `<li><h2>${esc(h.name.ar)}</h2><div class="thumbs">${ids.map((id, n) => `<form method="post" action="/admin/hotels/delete-photo" data-confirm="حذف هذه الصورة؟"><img src="/photos/${id}" alt="صورة ${n + 1}" loading="lazy"><input type="hidden" name="id" value="${id}"><button class="btn line small">حذف</button></form>`).join('')}</div>
${ids.length < MAX_PHOTOS ? `<form method="post" action="/admin/hotels/photos" enctype="multipart/form-data" data-photos><input type="hidden" name="hotel" value="${esc(h.name.ar)}"><label for="photos-${i}">أضف صوراً (${ids.length} من ${MAX_PHOTOS})</label><input id="photos-${i}" type="file" name="files" multiple required accept="image/jpeg,image/png"><button class="btn small">رفع الصور</button></form>` : ''}</li>`;
  }).join('')}</ul></section>`,
  });
}

export function programPage(lang, p, a, photos = new Map()) {
  const t = L[lang], u = linker(lang), open = a.state === 'open';
  const lists = ['included', 'excluded'].map((k) => [k, p[k][lang].length ? p[k][lang] : p[k].ar]).filter(([, items]) => items.length);
  return page({
    lang, path: `/programs/${p.id}`, title: tr(p.name, lang), description: tr(p.summary, lang),
    body: `<section class="band deep head"><a class="back" href="${u('/#programs')}">${t.allPrograms}</a><h1>${esc(tr(p.name, lang))}</h1><p class="lead">${esc(tr(p.summary, lang))}</p>
<dl class="facts">${fact(t.departure, departures(t, lang, p, a))}${fact(t.duration, p.days && t.days(p.days))}${fact(t.route, esc(tr(p.route, lang)))}${fact(t.flight, p.direct ? t.direct : t.indirect)}${fact(t.madinahHotel, esc(tr(p.madinah, lang)))}</dl>
${seatNote(t, a)}<div class="actions">${open ? `<a class="btn gold" href="${u(`/register?program=${esc(p.id)}`)}">${t.registerNow}</a>` : ''}<a class="btn ghost" href="${esc(waLink(`${t.waText} (${tr(p.name, lang)})`))}" rel="noopener">${t.whatsapp}</a></div></section>
<section class="band"><h2>${t.hotelsTitle}</h2>${open ? `<p class="lead">${t.hotelsHint}</p>` : ''}<div class="hotels">${p.hotels.map((h) => hotelCard(lang, p, h, open, photos.get(h.name.ar))).join('')}</div><p class="hint gap">${t.stay.approx} ${t.stay.notBooked}</p></section>
${p.itinerary.length ? `<section class="band pale"><h2>${t.tripTitle}</h2><ol class="days">${p.itinerary.map((d) => `<li><h3>${esc(tr(d.title, lang))}</h3><p>${esc(tr(d.text, lang))}</p></li>`).join('')}</ol></section>` : ''}
${lists.length ? `<section class="band cols">${lists.map(([k, items]) => `<div><h2>${t[k]}</h2>${list(items, k === 'included' ? 'ticks' : 'crosses')}</div>`).join('')}</section>` : ''}
${open ? `<div class="bookbar"><p>${t.from} <strong>${money(minPrice(p.hotels), lang)}</strong></p><a class="btn" href="${u(`/register?program=${esc(p.id)}`)}">${t.stay.bookTrip}</a></div>` : ''}`,
  });
}

export function chooseProgram(lang, programs, avail) {
  const t = L[lang], u = linker(lang);
  const open = programs.map((p) => [p, avail(p)]).filter(([, a]) => a.state === 'open');
  if (!open.length) return messagePage(lang, ...t.noneOpen);
  return page({
    lang, path: '/register', title: t.formTitle,
    body: `<section class="band"><h1>${t.chooseProgram}</h1><ul class="choices">${open.map(([p, a]) => `<li><a href="${u(`/register?program=${esc(p.id)}`)}"><strong>${esc(tr(p.name, lang))}</strong><span>${departures(t, lang, p, a)}</span><span>${t.from} ${money(minPrice(p.hotels), lang)}</span></a></li>`).join('')}</ul></section>`,
  });
}

/** Three steps when JavaScript runs, one long form when it does not. */
export function registerPage(lang, p, a, values = {}, errors = {}, photos = new Map()) {
  const t = L[lang], u = linker(lang), f = t.fields, x = t.stay;
  const { aria, input, area, select } = controls(values, errors, t.choose);
  const radios = (id, label, cls, opts) => `<div class="field" role="radiogroup" aria-labelledby="${id}-label"><p class="label" id="${id}-label">${label}</p><div class="${cls}">${opts.map(([v, html, extra = '']) => `<label class="pick"><input type="radio" name="${id}" value="${esc(v)}" required${values[id] === v ? ' checked' : ''}${extra}${aria(id)}><span>${html}</span></label>`).join('')}</div>${errors[id] ? `<p class="err" id="${id}-err">${esc(errors[id])}</p>` : ''}</div>`;
  const step = (i, body) => `<fieldset data-step><legend><span class="num">${i + 1}.</span> ${x.steps[i]}</legend>${body}</fieldset>`;
  return page({
    lang, path: `/register?program=${p.id}`, title: t.formTitle,
    body: `<section class="band register"><div class="intro"><h1>${t.formTitle}</h1><p>${t.formIntro}</p>
<div class="chosen"><strong>${esc(tr(p.name, lang))}</strong><p>${departures(t, lang, p, a)}</p><a href="${u('/register')}">${t.changeProgram}</a></div>
<div class="total" aria-live="polite" id="total" data-currency="${esc(site.currency[lang])}" data-locale="${lang === 'fr' ? 'fr-FR' : 'en-US'}" data-label="${t.total}" data-each="${t.each}" data-title="${x.summary}" hidden></div><p class="hint gap">${x.notBooked}</p></div>
<form method="post" action="${u('/register')}" id="register-form" data-sending="${t.sending}"><input type="hidden" name="program" value="${esc(p.id)}">
<ol class="steps" hidden>${x.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
${Object.keys(errors).length ? `<p class="alert" role="alert">${t.alert}</p>` : ''}
${step(0, `${a.dates.length > 1 ? radios('departure', f.departure, 'picks', a.dates.map((d) => [d, dateList([d], lang)])) : ''}
${radios('hotel', f.hotel, 'picks hotelpicks', p.hotels.map((h) => [h.name.ar, `${cover(lang, h, photos.get(h.name.ar))}<b>${esc(tr(h.name, lang))}</b>${metres(h) ? `<small>${x.far(metres(h))}</small>` : `<small>${esc(street(lang, h))}</small>`}<small>${t.from} ${money(Math.min(...Object.values(h.prices)), lang)}</small>`, ` data-name="${esc(tr(h.name, lang))}" data-prices="${esc(JSON.stringify(h.prices))}"`]))}`)}
${step(1, `${radios('room', f.room, 'picks', ROOMS.filter((r) => p.hotels.some((h) => h.prices[r])).map((r) => [r, `<b>${t.rooms[r]}</b><small data-price></small>`, ` data-name="${t.rooms[r]}"`]))}
${input('people', f.people, `type="number" inputmode="numeric" min="1" max="${MAX_PEOPLE}"`)}`)}
${step(2, `${input('name', f.name, 'autocomplete="name" minlength="3" maxlength="100"')}
<div class="pair">${input('phone', f.phone, 'type="tel" dir="ltr" autocomplete="tel" maxlength="30"')}
${input('city', f.city, 'autocomplete="address-level2" maxlength="80"')}</div>
${select('passport', f.passport, PASSPORT.map((k) => [k, t.passport[k]]))}
${area('notes', f.notes, 3, 1000)}
<div class="hp" aria-hidden="true"><label for="website">${t.leaveEmpty}</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="field check"><input type="checkbox" id="consent" name="consent" value="yes" required${values.consent === 'yes' ? ' checked' : ''}${aria('consent')}><label for="consent">${t.consent}</label>${errors.consent ? `<p class="err" id="consent-err">${esc(errors.consent)}</p>` : ''}</div>`)}
<div class="actions"><button type="button" class="btn line" data-back hidden>${x.back}</button><button type="button" class="btn" data-next hidden>${x.next}</button><button class="btn" data-send>${t.submit}</button></div></form></section>`,
  });
}

export function thanksPage(lang, ref, visa = false) {
  const t = L[lang], [title, text] = visa ? t.visa.thanks : t.thanks;
  return page({
    lang, title,
    body: `<section class="band message"><h1>${title}</h1><p>${text}</p><p class="ref num">${esc(ref)}</p><div class="actions"><a class="btn" href="${esc(waLink(t.waRef(ref)))}" rel="noopener">${t.thanksWa}</a>${visa ? '' : `<a class="btn line" href="${linker(lang)('/#prepare')}">${t.thanksPrepare}</a>`}</div></section>`,
  });
}

export const messagePage = (lang, title, text) => page({
  lang, title,
  body: `<section class="band message"><h1>${esc(title)}</h1><p>${esc(text)}</p><a class="btn" href="${linker(lang)('/')}">${L[lang].homePage}</a></section>`,
});

const visaPrice = (lang, v) => (v.price ? money(v.price, lang) : L[lang].visa.ask);

function visaChoices(lang, visas) {
  const t = L[lang].visa;
  return `<ul class="choices">${visas.map((v) => `<li><a href="${linker(lang)(`/visas/${esc(v.id)}`)}"><strong>${esc(tr(v.name, lang))}</strong><span>${esc(tr(v.summary, lang))}</span><span>${t.price}${lang === 'fr' ? ' ' : ''}: ${visaPrice(lang, v)}</span></a></li>`).join('')}</ul>`;
}

export function visasPage(lang, visas) {
  const t = L[lang].visa;
  return page({
    lang, path: '/visas', title: t.title, description: t.description,
    body: `<section class="band"><h1>${t.title}</h1><p class="lead">${visas.length ? t.lead : t.none}</p>${visas.length ? `${visaChoices(lang, visas)}<p class="hint gap">${t.hint}</p>` : ''}<p class="hint">${t.private}</p></section>`,
  });
}

/** One visa with its documents and its request form. */
export function visaPage(lang, v, values = { people: '1' }, errors = {}) {
  const t = L[lang], x = t.visa, u = linker(lang), f = t.fields, name = tr(v.name, lang);
  const documents = v.documents[lang].length ? v.documents[lang] : v.documents.ar;
  const { aria, field, input, area } = controls(values, errors, t.choose);
  return page({
    lang, path: `/visas/${v.id}`, title: name, description: tr(v.summary, lang),
    body: `<section class="band deep head"><a class="back" href="${u('/visas')}">${x.all}</a><h1>${esc(name)}</h1><p class="lead">${esc(tr(v.summary, lang))}</p>
<dl class="facts">${fact(x.price, visaPrice(lang, v))}${fact(x.stay, esc(tr(v.stay, lang)))}${fact(x.delay, esc(tr(v.delay, lang)))}</dl>
<div class="actions"><a class="btn gold" href="#request">${x.formTitle}</a><a class="btn ghost" href="${esc(waLink(x.waText(name)))}" rel="noopener">${t.whatsapp}</a></div></section>
<section class="band register"><div class="intro">${documents.length ? `<h2>${x.documents}</h2>${list(documents, 'ticks')}` : ''}${tr(v.note, lang) ? `<h3 class="gap">${x.note}</h3><p>${esc(tr(v.note, lang))}</p>` : ''}<p class="hint gap">${x.hint}</p></div>
<form method="post" action="${u(`/visas/${esc(v.id)}`)}" id="request" enctype="multipart/form-data" data-sending="${t.sending}"><h2>${x.formTitle}</h2><p>${x.formIntro}</p>
${Object.keys(errors).length ? `<p class="alert" role="alert">${t.alert}</p>` : ''}
${input('name', f.name, 'autocomplete="name" minlength="3" maxlength="100"')}
<div class="pair">${input('phone', f.phone, 'type="tel" dir="ltr" autocomplete="tel" maxlength="30"')}
${input('city', f.city, 'autocomplete="address-level2" maxlength="80"')}</div>
<div class="pair">${input('people', f.people, `type="number" inputmode="numeric" min="1" max="${MAX_PEOPLE}"`)}
${input('travel_date', x.travelDate, 'type="date"', false)}</div>
${field('files', x.files, `<input id="files" name="files" type="file" multiple accept="image/jpeg,image/png,application/pdf" data-max="${MAX_FILES}" data-each="${MAX_FILE}" data-total="${MAX_UPLOAD - 64 * 1024}" data-many="${esc(x.fileErrors.many)}" data-size="${esc(x.fileErrors.size)}"${aria('files')}><p class="hint">${esc(x.filesHint(MAX_FILES, MAX_FILE / 1048576, MAX_UPLOAD / 1048576, KEEP_DAYS))}</p>`)}
${area('notes', f.notes, 3, 1000)}
<div class="hp" aria-hidden="true"><label for="website">${t.leaveEmpty}</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="field check"><input type="checkbox" id="consent" name="consent" value="yes" required${values.consent === 'yes' ? ' checked' : ''}${aria('consent')}><label for="consent">${x.consent}</label>${errors.consent ? `<p class="err" id="consent-err">${esc(errors.consent)}</p>` : ''}</div>
<button class="btn">${t.submit}</button></form></section>`,
  });
}

// Admin pages are in Arabic only.

export const loginPage = (to, wrong = false) => page({
  title: 'دخول الإدارة', admin: true, menu: false,
  body: `<section class="band login"><h1>دخول الإدارة</h1><form method="post" action="/admin/login"><input type="hidden" name="to" value="${esc(to)}"><input type="hidden" name="username" value="admin" autocomplete="username">
<div class="field"><label for="password">كلمة السر</label><input id="password" name="password" type="password" dir="ltr" required autofocus autocomplete="current-password"${wrong ? ' aria-invalid="true" aria-describedby="password-err"' : ''}>${wrong ? '<p class="err" id="password-err" role="alert">كلمة السر غير صحيحة</p>' : ''}</div>
<button class="btn">ادخل</button><p class="hint gap">تبقى داخلاً في هذا الجهاز 30 يوماً. لا تدخل من جهاز غيرك.</p></form></section>`,
});

const statusForm = (action, r) => `<form method="post" action="${action}"><input type="hidden" name="id" value="${r.id}"><select name="status" aria-label="حالة طلب ${esc(r.name)}">${Object.entries(STATUS).map(([k, label]) => `<option value="${k}"${r.status === k ? ' selected' : ''}>${label}</option>`).join('')}</select><button class="btn small">حفظ</button></form>`;

const deleteForm = (action, r) => `<form method="post" action="${action}" data-confirm="حذف طلب ${esc(r.name)} نهائياً؟"><input type="hidden" name="id" value="${r.id}"><button class="btn line small">حذف الطلب</button></form>`;

export function adminPage(rows, programs) {
  const t = L.ar;
  const name = (id) => programs.find((p) => p.id === id)?.name.ar ?? id;
  const when = new Intl.DateTimeFormat(t.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Algiers' });
  const count = (s) => rows.filter((r) => r.status === s).length;
  return page({
    title: 'طلبات التسجيل', admin: true,
    body: `<section class="band"><div class="admin-head"><h1>طلبات التسجيل</h1><a class="btn small" href="/admin/export.csv">تنزيل ملف Excel (CSV)</a></div>
<ul class="counts">${Object.entries(STATUS).map(([k, label]) => `<li><b class="num">${count(k)}</b> ${label}</li>`).join('')}</ul>
${rows.length ? `<div class="scroll"><table><thead><tr><th>الطلب</th><th>المعتمر</th><th>البرنامج</th><th>الفندق والغرفة</th><th>الأشخاص</th><th>المجموع</th><th>الجواز</th><th>ملاحظات</th><th>الحالة</th></tr></thead><tbody>
${rows.map((r) => `<tr><td><b class="num">${esc(r.ref)}</b><br>${when.format(new Date(r.created_at))}</td><td><b>${esc(r.name)}</b><br><a href="tel:${esc(r.phone)}">${ltr(r.phone)}</a><br>${esc(r.city)}</td><td>${esc(name(r.program))}<br>${r.departure ? esc(dateList([r.departure], 'ar')) : 'بدون تاريخ'}</td><td>${esc(r.hotel)}<br>${t.rooms[r.room]}</td><td>${r.people}</td><td>${money(r.total, 'ar')}</td><td>${t.passport[r.passport]}</td><td class="notes">${esc(r.notes)}</td>
<td>${statusForm('/admin/status', r)}${deleteForm('/admin/delete', r)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="lead">لا توجد طلبات بعد. ستظهر هنا فور تسجيل أول معتمر.</p>'}</section>${install('لوحة الإدارة في تليفونك', 'ثبّتها لتفتح الطلبات مباشرة من شاشة التليفون.', t.app)}`,
  });
}

export function adminVisaRequests(rows) {
  const when = new Intl.DateTimeFormat(L.ar.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Algiers' });
  return page({
    title: 'طلبات التأشيرة', admin: true,
    body: `<section class="band"><h1>طلبات التأشيرة</h1><p class="hint">الوثائق تُحذف تلقائياً بعد ${KEEP_DAYS} يوماً من الطلب. نزّل ما تحتاجه قبل ذلك.</p>
<ul class="counts">${Object.entries(STATUS).map(([k, label]) => `<li><b class="num">${rows.filter((r) => r.status === k).length}</b> ${label}</li>`).join('')}</ul>
${rows.length ? `<div class="scroll"><table><thead><tr><th>الطلب</th><th>الزبون</th><th>التأشيرة</th><th>الأشخاص</th><th>تاريخ السفر</th><th>الوثائق</th><th>ملاحظات</th><th>الحالة</th></tr></thead><tbody>
${rows.map((r) => `<tr><td><b class="num">${esc(r.ref)}</b><br>${when.format(new Date(r.created_at))}</td><td><b>${esc(r.name)}</b><br><a href="tel:${esc(r.phone)}">${ltr(r.phone)}</a><br>${esc(r.city)}</td><td>${esc(r.visa_name)}</td><td>${r.people}</td><td>${r.travel_date ? esc(dateList([r.travel_date], 'ar')) : 'غير محدد'}</td><td class="notes">${r.files.length ? `<ol>${r.files.map((f) => `<li><a href="/admin/files/${f.id}" target="_blank">${esc(f.name)}</a></li>`).join('')}</ol><form method="post" action="/admin/visa-requests/delete-files" data-confirm="حذف وثائق ${esc(r.name)} نهائياً؟"><input type="hidden" name="id" value="${r.id}"><button class="btn line small">حذف الوثائق</button></form>` : 'لا توجد'}</td><td class="notes">${esc(r.notes)}</td>
<td>${statusForm('/admin/visa-requests/status', r)}${deleteForm('/admin/visa-requests/delete', r)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="lead">لا توجد طلبات تأشيرة بعد.</p>'}</section>`,
  });
}

const VISA_DONE = { saved: 'تم حفظ التأشيرة.', hide: 'تم إخفاء التأشيرة من الموقع.', show: 'التأشيرة ظاهرة في الموقع من جديد.', deleted: 'تم حذف التأشيرة.' };

export function adminVisas(visas, done) {
  const action = (v, name, label, confirm = '') => `<form method="post" action="/admin/visas/${esc(v.id)}/${name}"${confirm ? ` data-confirm="${esc(confirm)}"` : ''}><button class="btn line small">${label}</button></form>`;
  return page({
    title: 'التأشيرات', admin: true,
    body: `<section class="band"><div class="admin-head"><h1>التأشيرات</h1><a class="btn small" href="/admin/visas/new">أضف تأشيرة</a></div>
${Object.hasOwn(VISA_DONE, done) ? `<p class="ok" role="status">${VISA_DONE[done]}</p>` : ''}
${visas.length ? `<ul class="manage">${visas.map((v) => `<li><div><h2>${esc(v.name.ar)}</h2><p><b>${v.hidden ? 'مخفية' : 'ظاهرة'}</b></p></div>
<dl><div><dt>السعر</dt><dd>${visaPrice('ar', v)}</dd></div><div><dt>الوثائق</dt><dd>${v.documents.ar.length}</dd></div><div><dt>الطلبات</dt><dd>${v.requests}</dd></div></dl>
<div class="actions"><a class="btn small" href="/admin/visas/${esc(v.id)}">تعديل</a>${v.hidden ? action(v, 'show', 'إظهار') : action(v, 'hide', 'إخفاء')}${v.requests ? '' : action(v, 'delete', 'حذف', `حذف «${v.name.ar}» نهائياً؟`)}</div></li>`).join('')}</ul><p class="hint">التأشيرة التي فيها طلبات لا تُحذف، لكن يمكن إخفاؤها.</p>` : '<p class="lead">لا توجد تأشيرات. أضف أول تأشيرة لتظهر في الموقع.</p>'}</section>`,
  });
}

/** v is null for a new visa. */
export function visaForm(v, values, errors = {}) {
  const { input, area } = controls(values, errors);
  const FR = 'lang="fr" dir="ltr"';
  const pair = (k, label, required = false) => `<div class="pair">${input(`${k}_ar`, label, 'maxlength="200"', required)}${input(`${k}_fr`, `${label} بالفرنسية`, `maxlength="200" ${FR}`, false)}</div>`;
  const areas = (k, label, rows, max) => `<div class="pair">${area(`${k}_ar`, label, rows, max)}${area(`${k}_fr`, `${label} بالفرنسية`, rows, max, FR)}</div>`;
  const title = v ? `تعديل ${v.name.ar}` : 'تأشيرة جديدة';
  return page({
    title, admin: true,
    body: `<section class="band editor"><a href="/admin/visas">كل التأشيرات</a><h1>${esc(title)}</h1><p class="hint">خانات الفرنسية اختيارية. إذا تركتها فارغة يظهر النص العربي في النسخة الفرنسية.</p>
<form method="post" id="program-form">
${Object.keys(errors).length ? '<p class="alert" role="alert">لم تُحفظ التأشيرة. راجع الخانات المؤشر عليها ثم أعد الحفظ.</p>' : ''}
<fieldset><legend>التأشيرة والسعر</legend>${pair('name', 'اسم التأشيرة', true)}${areas('summary', 'وصف قصير', 2, 400)}
${input('price', `السعر للشخص (${esc(site.currency.ar)})، واتركه فارغاً ليظهر «اتصل بنا»`, 'inputmode="numeric" maxlength="30"', false)}</fieldset>
<fieldset><legend>المدة</legend>${pair('stay', 'مدة الإقامة')}${pair('delay', 'مدة المعالجة')}</fieldset>
<fieldset><legend>الوثائق المطلوبة</legend><p class="hint">كل وثيقة في سطر.</p>${areas('documents', 'الوثائق', 8, 4000)}</fieldset>
<fieldset><legend>معلومة مهمة</legend>${areas('note', 'تظهر تحت الوثائق', 4, 800)}</fieldset>
<div class="save"><button class="btn">احفظ التأشيرة</button><a href="/admin/visas">إلغاء</a></div></form></section>`,
  });
}

const DONE = { saved: 'تم حفظ البرنامج.', hide: 'تم إخفاء البرنامج من الموقع.', show: 'البرنامج ظاهر في الموقع من جديد.', deleted: 'تم حذف البرنامج.' };

export function adminPrograms(programs, avail, done) {
  const t = L.ar;
  const action = (p, name, label, confirm = '') => `<form method="post" action="/admin/programs/${esc(p.id)}/${name}"${confirm ? ` data-confirm="${esc(confirm)}"` : ''}><button class="btn line small">${label}</button></form>`;
  return page({
    title: 'البرامج والأسعار', admin: true,
    body: `<section class="band"><div class="admin-head"><h1>البرامج والأسعار</h1><a class="btn small" href="/admin/programs/new">أضف برنامجاً</a></div>
${Object.hasOwn(DONE, done) ? `<p class="ok" role="status">${DONE[done]}</p>` : ''}
${programs.length ? `<ul class="manage">${programs.map((p) => {
    const a = avail(p);
    return `<li><div><h2>${esc(p.name.ar)}</h2><p><b>${p.hidden ? 'مخفي' : a.state === 'open' ? 'ظاهر' : t[a.state]}</b></p></div>
<dl><div><dt>الذهاب</dt><dd>${p.dates.length ? esc(dateList(p.dates, 'ar')) : 'بدون تاريخ'}</dd></div><div><dt>فنادق مكة</dt><dd>${p.hotels.length}</dd></div><div><dt>أقل سعر</dt><dd>${money(minPrice(p.hotels), 'ar')}</dd></div>
<div><dt>المقاعد المتبقية</dt><dd>${a.left === null ? 'غير محددة' : `${a.left} من ${p.seats}`}</dd></div></dl>
<div class="actions"><a class="btn small" href="/admin/programs/${esc(p.id)}">تعديل</a>${p.hidden ? action(p, 'show', 'إظهار') : action(p, 'hide', 'إخفاء')}${p.registrations ? '' : action(p, 'delete', 'حذف', `حذف «${p.name.ar}» نهائياً؟`)}</div></li>`;
  }).join('')}</ul><p class="hint">البرنامج الذي فيه طلبات تسجيل لا يُحذف، لكن يمكن إخفاؤه.</p>` : '<p class="lead">لا توجد برامج. أضف أول برنامج ليظهر في الموقع.</p>'}</section>`,
  });
}

export const BLANK_PROGRAM = { dates: [], direct: 'yes', route_ar: 'الجزائر، المدينة المنورة، جدة، الجزائر', route_fr: 'Alger, Médine, Djeddah, Alger', hotels: [], itinerary: [] };

/** p is null for a new program. */
export function programForm(p, values, errors = {}) {
  const t = L.ar;
  const { input, area } = controls(values, errors);
  const FR = 'lang="fr" dir="ltr"';
  const pair = (k, label, required = true) => `<div class="pair">${input(`${k}_ar`, label, 'maxlength="200"', required)}${input(`${k}_fr`, `${label} بالفرنسية`, `maxlength="200" ${FR}`, false)}</div>`;
  const areas = (k, label, rows, max) => `<div class="pair">${area(`${k}_ar`, label, rows, max)}${area(`${k}_fr`, `${label} بالفرنسية`, rows, max, FR)}</div>`;
  const cell = (name, label, v, attrs = '') => `<label>${label}<input name="${name}" value="${esc(v)}" maxlength="200" ${attrs}></label>`;
  const remove = (label) => `<button type="button" class="btn line small" data-remove hidden>${label}</button>`;
  const hotel = (h = {}) => `<li><div class="pair">${cell('h_name_ar', 'اسم الفندق', h.name_ar)}${cell('h_name_fr', 'اسم الفندق بالفرنسية', h.name_fr, FR)}</div>
<div class="pair">${cell('h_place_ar', 'الموقع والمسافة', h.place_ar)}${cell('h_place_fr', 'الموقع والمسافة بالفرنسية', h.place_fr, FR)}</div>
<div class="four">${ROOMS.map((r) => cell(`h_${r}`, t.rooms[r].replace('غرفة ', 'سعر ال'), h[r], 'inputmode="numeric"')).join('')}</div>
<label>الإطعام<select name="h_meals"><option value="">غير مذكور</option>${MEALS.map((m) => `<option value="${m}"${h.meals === m ? ' selected' : ''}>${t.meals[m]}</option>`).join('')}</select></label>${remove('احذف هذا الفندق')}</li>`;
  const stage = (d = {}) => `<li><div class="pair">${cell('s_title_ar', 'العنوان', d.title_ar)}${cell('s_title_fr', 'العنوان بالفرنسية', d.title_fr, FR)}</div>
<div class="pair"><label>الشرح<textarea name="s_text_ar" rows="3" maxlength="1500">${esc(d.text_ar)}</textarea></label><label>الشرح بالفرنسية<textarea name="s_text_fr" rows="3" maxlength="1500" ${FR}>${esc(d.text_fr)}</textarea></label></div>${remove('احذف هذه المرحلة')}</li>`;
  const rows = (k, render, add) => `${errors[k] ? `<p class="err" tabindex="-1" aria-invalid="true">${esc(errors[k])}</p>` : ''}<ol class="stages" data-list>${[...values[k], undefined].map((v) => render(v)).join('')}</ol><button type="button" class="btn line small" data-add hidden>${add}</button>`;
  return page({
    title: p ? `تعديل ${p.name.ar}` : 'برنامج جديد', admin: true,
    body: `<section class="band editor"><a href="/admin/programs">كل البرامج</a><h1>${p ? `تعديل ${esc(p.name.ar)}` : 'برنامج جديد'}</h1>
<p class="hint">خانات الفرنسية اختيارية. إذا تركتها فارغة يظهر النص العربي في النسخة الفرنسية.${p?.registrations ? ' تغيير السعر يطبق على الطلبات الجديدة فقط.' : ''}</p>
<form method="post" id="program-form">
${Object.keys(errors).length ? '<p class="alert" role="alert">لم يُحفظ البرنامج. راجع الخانات المؤشر عليها ثم أعد الحفظ.</p>' : ''}
<fieldset><legend>فنادق مكة والأسعار (${esc(site.currency.ar)} للشخص)</legend><p class="hint">اترك السعر فارغاً إذا كانت الغرفة غير متوفرة.</p>${rows('hotels', hotel, 'أضف فندقاً')}</fieldset>
<fieldset><legend>التعريف والمواعيد</legend>${pair('name', 'اسم البرنامج')}${areas('summary', 'وصف قصير', 2, 400)}
<p class="label" id="dates-label">تواريخ الذهاب (اتركها فارغة إذا لم تتحدد)</p><div class="trio" role="group" aria-labelledby="dates-label">${Array.from({ length: MAX_DATES }, (_, i) => `<input type="date" name="dates" aria-label="تاريخ ${i + 1}" value="${esc(values.dates[i])}">`).join('')}</div>${errors.dates ? `<p class="err">${esc(errors.dates)}</p>` : ''}
<div class="gap">${input('closes', 'إغلاق التسجيل بتوقيت الجزائر (اختياري)', 'type="datetime-local"', false)}<p class="hint">بدون موعد يُغلق التسجيل تلقائياً يوم الذهاب.</p></div>
<div class="pair gap">${input('days', 'مدة الرحلة بالأيام (اختياري)', 'inputmode="numeric" maxlength="5"', false)}${input('seats', 'عدد المقاعد (اختياري)', 'inputmode="numeric" maxlength="5"', false)}</div></fieldset>
<fieldset><legend>الرحلة</legend>${pair('route', 'المسار')}${pair('madinah', 'فندق المدينة', false)}
<div class="field check"><input type="checkbox" id="direct" name="direct" value="yes"${values.direct ? ' checked' : ''}><label for="direct">رحلة مباشرة</label></div></fieldset>
<fieldset><legend>السعر يشمل</legend><p class="hint">كل عنصر في سطر.</p>${areas('included', 'يشمل', 8, 4000)}${areas('excluded', 'لا يشمل', 4, 4000)}</fieldset>
<fieldset><legend>مراحل الرحلة</legend>${rows('itinerary', stage, 'أضف مرحلة')}</fieldset>
<div class="save"><button class="btn">احفظ البرنامج</button><a href="/admin/programs">إلغاء</a></div></form></section>`,
  });
}
