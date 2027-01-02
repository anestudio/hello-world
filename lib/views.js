import { site, appOn, ROOMS, MEALS, PASSPORT, STATUS, MAX_PEOPLE } from './site.js';
import { L, tr, dateList, money as plainMoney } from './i18n.js';
import { MAX_DATES } from './program.js';
import { MAX_FILES, MAX_FILE, MAX_UPLOAD, KEEP_DAYS } from './files.js';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { heroArt } from './art.js';
import * as seo from './seo.js';
import { SOURCES, STEPS, PERIODS } from './stats.js';

// The hosting lets browsers keep these files for a week, so a changed file needs a new address.
const fresh = Object.fromEntries(['style.css', 'app.js'].map((f) => [f, `/${f}?v=${createHash('sha256').update(readFileSync(new URL(`../public/${f}`, import.meta.url))).digest('hex').slice(0, 10)}`]));

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const linker = (lang) => (path) => (lang === 'fr' ? `/fr${path}` : path);
const money = (n, lang) => `<bdi class="num">${esc(plainMoney(n, lang, site.currency))}</bdi>`;
const list = (items, cls = '') => `<ul class="${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
// The first number in site.json answers the WhatsApp buttons; the footer lists them all.
const waLink = (text, phone = site.whatsapp[0]) => `https://wa.me/213${phone.replace(/\s/g, '').slice(1)}?text=${encodeURIComponent(text)}`;
const ltr = (s) => `<bdi dir="ltr">${esc(s)}</bdi>`;
const minPrice = (hotels) => Math.min(...hotels.flatMap((h) => Object.values(h.prices)));
const TALBIYAH = 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ';

/** path: the page's address without /fr, used for the language switch; null when it has none. */
function page({ lang = 'ar', title, body, description, path = null, admin = false, menu = true, data = [] }) {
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
${['ar', 'fr'].map((l) => `<link rel="alternate" hreflang="${l}" href="${esc(site.url + linker(l)(path))}">`).join('')}
${Object.entries({ type: 'website', site_name: name, title, description: description ?? t.description, url: site.url + u(path), image: seo.SHARE_IMAGE, 'image:width': 1200, 'image:height': 630, locale: lang === 'fr' ? 'fr_FR' : 'ar_DZ' }).map(([k, v]) => `<meta property="og:${k}" content="${esc(v)}">`).join('')}
<meta name="twitter:card" content="summary_large_image">
${seo.jsonLd([seo.agency(lang), ...data])}`}
<link rel="icon" href="/favicon.png" type="image/png">
${appOn ? `<link rel="manifest" href="${admin ? '/admin.webmanifest' : u('/app.webmanifest')}">
<link rel="apple-touch-icon" href="/icons/${admin ? 'admin' : 'app'}-180.png">
<meta name="apple-mobile-web-app-title" content="${admin ? 'إدارة عداش' : esc(name)}">
<meta name="theme-color" content="#0e5f59">
` : ''}<link rel="preload" href="/fonts/el-messiri-${lang === 'fr' ? 'latin' : 'arabic'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${fresh['style.css']}">
<script src="${fresh['app.js']}" defer></script>
</head>
<body data-offline="${esc(t.app.offlineForm)}">
<a class="skip" href="#main">${t.skip}</a>
<header class="top band"><a class="brand" href="${u('/')}"><img src="/logo.png" alt="" width="48" height="48">${esc(name)}</a>
${admin ? !menu ? '' : '<nav class="admin-nav" aria-label="قائمة الإدارة"><a href="/admin">الطلبات</a><a href="/admin/programs">البرامج والأسعار</a><a href="/admin/visa-requests">طلبات التأشيرة</a><a href="/admin/visas">التأشيرات</a><a href="/admin/stats">الزيارات</a></nav><form method="post" action="/admin/logout" class="logout"><button>خروج</button></form>'
    : `<nav aria-label="${t.menu}">${Object.entries(t.nav).map(([k, v]) => `<a href="${u(k === 'visas' ? '/visas' : `/#${k}`)}">${v}</a>`).join('')}</nav>
<a class="lang" lang="${t.other}" hreflang="${t.other}" href="${esc(linker(t.other)(path ?? '/'))}">${t.otherName}</a><a class="btn small" href="${u('/register')}">${t.registerNow}</a>`}</header>
<main id="main">${body}</main>
${admin ? '' : `<footer class="band" id="contact"><div><strong class="brand"><img src="/logo.png" alt="" width="48" height="48">${esc(name)}</strong>${['license', 'agrement', 'iata'].map((k) => `<p>${t[k]} ${ltr(site[k])}</p>`).join('')}</div>
<dl><div><dt>${t.phone}</dt>${site.phones.map((n) => `<dd><a href="tel:${esc(n.replace(/\s/g, ''))}">${ltr(n)}</a></dd>`).join('')}</div>
<div><dt>${t.whatsapp}</dt>${site.whatsapp.map((n) => `<dd><a href="${esc(waLink(t.waText, n))}" rel="noopener">${ltr(n)}</a></dd>`).join('')}</div>
<div><dt>${t.email}</dt><dd><a href="mailto:${esc(site.email)}">${ltr(site.email)}</a></dd></div>
<div><dt>${t.address}</dt><dd>${ltr(site.address)}</dd></div>
<div><dt>${t.follow}</dt><dd class="social">${Object.entries(site.social).map(([k, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${SOCIAL[k]}<span>${t.social[k]}</span></a>`).join('')}</dd></div></dl><p><a href="${u('/privacy')}">${t.privacy.title}</a></p></footer>${appOn ? tabs(lang, path) : ''}`}
</body>
</html>`;
}

// Every icon fills the same 48 by 48 disc.
const SOCIAL = {
  facebook: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#1877f2"/><path d="M27 39V26h4.4l.8-5.4H27v-3.4c0-1.7.8-3 3.1-3h2.4V9.6c-.5-.1-2-.3-3.8-.3-4.5 0-7.4 2.7-7.4 7.4v3.9h-4.8V26h4.8v13z" fill="#fff"/></svg>',
  instagram: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><defs><radialGradient id="ig" cx=".3" cy="1.05" r="1.1"><stop offset="0" stop-color="#fd5"/><stop offset=".25" stop-color="#ffb13d"/><stop offset=".5" stop-color="#ff543e"/><stop offset=".75" stop-color="#c837ab"/><stop offset="1" stop-color="#6a4bd8"/></radialGradient></defs><circle cx="24" cy="24" r="24" fill="url(#ig)"/><g fill="none" stroke="#fff" stroke-width="2.8"><rect x="12" y="12" width="24" height="24" rx="7"/><circle cx="24" cy="24" r="5.8"/></g><circle cx="31" cy="17" r="1.8" fill="#fff"/></svg>',
  google: '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#fff"/><g transform="translate(10.5 10.5) scale(.5625)"><path fill="#ea4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285f4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#fbbc05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34a853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></g></svg>',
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
const closing = (t, lang, p, a) => (p.closes && a.state === 'open' ? esc(t.closesAt(dateList([p.closes.slice(0, 10)], lang), p.closes.slice(11))) : '');
/** Without a date the customer leaves a request and is called once the flight is confirmed. */
const signUp = (t, p) => (p.dates.length ? t.register : t.interest);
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

function programCard(lang, p, a) {
  const t = L[lang], u = linker(lang);
  return `<article class="program">
<h3><a href="${u(`/programs/${esc(p.id)}`)}">${esc(tr(p.name, lang))}</a></h3>
<p>${esc(tr(p.summary, lang))}</p>
<p class="price">${t.from} <strong>${money(minPrice(p.hotels), lang)}</strong> <span>${t.perPerson}</span></p>
<dl>${fact(t.departure, departures(t, lang, p, a))}${fact(t.closes, closing(t, lang, p, a))}${fact(t.duration, p.days && t.days(p.days))}${fact(t.flight, p.direct ? t.direct : t.indirect)}
${fact(t.makkahHotels, t.hotelCount(p.hotels.length))}${fact(t.madinahHotel, esc(tr(p.madinah, lang)))}</dl>
<div class="end">${seatNote(t, a)}
<div class="actions"><a class="btn" href="${u(`/programs/${esc(p.id)}`)}">${t.details}</a>${a.state === 'open' ? `<a class="btn line" href="${u(`/register?program=${esc(p.id)}`)}">${signUp(t, p)}</a>` : ''}</div></div>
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
<h2>${g.call}</h2><p>${g.callHint}</p><ul class="calls">${[...new Set([site.whatsapp[0], ...site.phones])].map((n) => `<li><a class="btn line" href="tel:${esc(abroad(n).replace(/\s/g, ''))}">${ltr(abroad(n))}</a></li>`).join('')}</ul></section>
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

/** The button works even where the map itself cannot load. */
function map(lang) {
  const t = L[lang], to = new URLSearchParams({ api: 1, destination: `${site.name.fr}, ${site.address}`, destination_place_id: site.map.placeId });
  return `<section class="band pale place" id="map"><div><h2>${t.mapTitle}</h2><p>${ltr(site.address)}</p><p>${t.mapHours}</p><a class="btn" href="https://www.google.com/maps/dir/?${esc(to)}" target="_blank" rel="noopener">${t.directions}</a></div>
<iframe src="https://www.google.com/maps?cid=${site.map.cid}&amp;hl=${lang}&amp;output=embed" title="${t.mapLabel}" loading="lazy" allowfullscreen></iframe></section>`;
}

/** The agency's own photos and real reviews, from site.json. Hidden until showProof is true. */
function proof(lang) {
  if (!site.showProof) return '';
  const t = L[lang], { photos, reviews } = site;
  return `${photos.length ? `<section class="band" id="photos"><h2>${t.photosTitle}</h2><ul class="photos">${photos.map((p) => `<li><img src="/photos/${esc(p.file)}" alt="${esc(tr(p.alt, lang))}" loading="lazy" width="800" height="600"></li>`).join('')}</ul></section>` : ''}
${reviews.length ? `<section class="band" id="reviews"><h2>${t.reviewsTitle}</h2>${site.rating ? `<p class="lead">${t.rating(site.rating.average, site.rating.count)}</p>` : ''}<ul class="reviews">${reviews.map((r) => `<li><p dir="auto" class="said">${esc(r.text)}</p><p class="hint">${esc(r.name)}${lang === 'fr' ? ', ' : '، '}${t.social[r.from]}</p></li>`).join('')}</ul><a href="${esc(site.social.google)}" target="_blank" rel="noopener">${t.reviewsAll}</a></section>` : ''}`;
}

export function home(lang, programs, avail, visas = []) {
  const t = L[lang], u = linker(lang);
  return page({
    lang, path: '/', title: t.tagline, data: [seo.website(lang), seo.questions(t.faq(MAX_PEOPLE))],
    body: `<section class="hero">${heroArt(t.artLabel)}<div class="hero-text"><h1>${t.heroTitle}</h1><p>${t.heroText}</p>
<div class="actions"><a class="btn gold" href="#programs">${t.seePrograms}</a><a class="btn ghost" href="${u('/register')}">${t.registerNow}</a></div></div></section>
<section class="band" id="programs"><h2>${t.programsTitle}</h2>${programs.length ? `<div class="programs">${programs.map((p) => programCard(lang, p, avail(p))).join('')}</div>` : `<p class="lead">${t.noPrograms}</p>`}</section>
${proof(lang)}
${visas.length ? `<section class="band pale" id="visas"><h2>${t.visa.title}</h2><p class="lead">${t.visa.lead}</p>${visaChoices(lang, visas)}</section>` : ''}
${rites(t)}
${prepare(t)}
<section class="band" id="faq"><h2>${t.faqTitle}</h2><div class="faq">${t.faq(MAX_PEOPLE).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
${install(t.app.title, t.app.text, t.app, 'pale')}
${map(lang)}
<section class="band cta"><div><h2>${t.ctaTitle}</h2><p>${t.ctaText}</p></div><a class="btn gold" href="${u('/register')}">${t.registerNow}</a></section>`,
  });
}

function hotelCard(lang, p, h, open) {
  const t = L[lang], u = linker(lang);
  const room = (r) => {
    const inner = `<span>${t.rooms[r]}</span><strong>${money(h.prices[r], lang)}</strong>`;
    return `<li>${open ? `<a href="${esc(u(`/register?${new URLSearchParams({ program: p.id, hotel: h.name.ar, room: r })}`))}">${inner}</a>` : `<div>${inner}</div>`}</li>`;
  };
  return `<article class="hotel"><header><h3>${esc(tr(h.name, lang))}</h3><p>${esc(tr(h.place, lang))}</p></header>
<ul>${ROOMS.filter((r) => h.prices[r]).map(room).join('')}</ul>${h.meals ? `<p class="meals">${t.meals[h.meals]}</p>` : ''}</article>`;
}

export function programPage(lang, p, a) {
  const t = L[lang], u = linker(lang), open = a.state === 'open', terms = site.terms[lang].length ? site.terms[lang] : site.terms.ar;
  const lists = ['included', 'excluded'].map((k) => [k, p[k][lang].length ? p[k][lang] : p[k].ar]).filter(([, items]) => items.length);
  return page({
    lang, path: `/programs/${p.id}`, title: seo.programTitle(lang, p, a), description: seo.programDescription(lang, p, a),
    data: [seo.trip(lang, p, a), seo.crumbs(lang, [[tr(p.name, lang), `/programs/${p.id}`]])],
    body: `<section class="band deep head"><a class="back" href="${u('/#programs')}">${t.allPrograms}</a><h1>${esc(tr(p.name, lang))}</h1><p class="lead">${esc(tr(p.summary, lang))}</p>
<dl class="facts">${fact(t.departure, departures(t, lang, p, a))}${fact(t.closes, closing(t, lang, p, a))}${fact(t.duration, p.days && t.days(p.days))}${fact(t.route, esc(tr(p.route, lang)))}${fact(t.flight, p.direct ? t.direct : t.indirect)}${fact(t.madinahHotel, esc(tr(p.madinah, lang)))}</dl>
${seatNote(t, a)}${open && !p.dates.length ? `<p>${t.interestHint}</p>` : ''}<div class="actions">${open ? `<a class="btn gold" href="${u(`/register?program=${esc(p.id)}`)}">${p.dates.length ? t.registerNow : t.interest}</a>` : ''}<a class="btn ghost" href="${esc(waLink(`${t.waText} (${tr(p.name, lang)})`))}" rel="noopener">${t.whatsapp}</a></div></section>
<section class="band"><h2>${t.hotelsTitle}</h2>${open ? `<p class="lead">${t.hotelsHint}</p>` : ''}<div class="hotels">${p.hotels.map((h) => hotelCard(lang, p, h, open)).join('')}</div></section>
${p.itinerary.length ? `<section class="band pale"><h2>${t.tripTitle}</h2><ol class="days">${p.itinerary.map((d) => `<li><h3>${esc(tr(d.title, lang))}</h3><p>${esc(tr(d.text, lang))}</p></li>`).join('')}</ol></section>` : ''}
${lists.length ? `<section class="band cols">${lists.map(([k, items]) => `<div><h2>${t[k]}</h2>${list(items, k === 'included' ? 'ticks' : 'crosses')}</div>`).join('')}</section>` : ''}
${terms.length ? `<section class="band pale" id="terms"><h2>${t.termsTitle}</h2>${list(terms, 'ticks')}</section>` : ''}`,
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

export function registerPage(lang, p, a, values = {}, errors = {}) {
  const t = L[lang], u = linker(lang), f = t.fields;
  const { aria, input, area, select } = controls(values, errors, t.choose);
  return page({
    lang, path: `/register?program=${p.id}`, title: t.formTitle,
    body: `<section class="band register"><div class="intro"><h1>${t.formTitle}</h1><p>${p.dates.length ? t.formIntro : t.interestIntro}</p>
<div class="chosen"><strong>${esc(tr(p.name, lang))}</strong><p>${departures(t, lang, p, a)}</p><a href="${u('/register')}">${t.changeProgram}</a></div>
<div class="total" aria-live="polite" id="total" data-currency="${esc(site.currency[lang])}" data-locale="${lang === 'fr' ? 'fr-FR' : 'en-US'}" data-label="${t.total}" data-each="${t.each}" hidden></div></div>
<form method="post" action="${u('/register')}" id="register-form" data-sending="${t.sending}"><input type="hidden" name="program" value="${esc(p.id)}"><input type="hidden" name="source">
${Object.keys(errors).length ? `<p class="alert" role="alert">${t.alert}</p>` : ''}
<fieldset><legend>${t.tripLegend}</legend>
${a.dates.length > 1 ? select('departure', f.departure, a.dates.map((d) => [d, dateList([d], lang)])) : ''}
${select('hotel', f.hotel, p.hotels.map((h) => [h.name.ar, [tr(h.name, lang), tr(h.place, lang)].filter(Boolean).join(lang === 'fr' ? ', ' : '، '), ` data-prices="${esc(JSON.stringify(h.prices))}"`]))}
<div class="pair">${select('room', f.room, ROOMS.filter((r) => p.hotels.some((h) => h.prices[r])).map((r) => [r, t.rooms[r]]))}
${input('people', f.people, `type="number" inputmode="numeric" min="1" max="${MAX_PEOPLE}"`)}</div></fieldset>
<fieldset><legend>${t.youLegend}</legend>
${input('name', f.name, 'autocomplete="name" minlength="3" maxlength="100"')}
<div class="pair">${input('phone', f.phone, 'type="tel" dir="ltr" autocomplete="tel" maxlength="30"')}
${input('city', f.city, 'autocomplete="address-level2" maxlength="80"')}</div>
${select('passport', f.passport, PASSPORT.map((k) => [k, t.passport[k]]))}
${area('notes', f.notes, 3, 1000)}</fieldset>
<div class="hp" aria-hidden="true"><label for="website">${t.leaveEmpty}</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<div class="field check"><input type="checkbox" id="consent" name="consent" value="yes" required${values.consent === 'yes' ? ' checked' : ''}${aria('consent')}><label for="consent">${t.consent}</label>${errors.consent ? `<p class="err" id="consent-err">${esc(errors.consent)}</p>` : ''}</div>
<button class="btn">${t.submit}</button></form></section>`,
  });
}

/** interest: the chosen program has no date yet. */
export function thanksPage(lang, ref, visa = false, interest = false) {
  const t = L[lang], [title, usual] = visa ? t.visa.thanks : t.thanks, text = interest ? t.thanksInterest : usual;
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
    lang, path: `/visas/${v.id}`, title: t.seo.visa(name), description: tr(v.summary, lang),
    data: [seo.visaService(lang, v), seo.crumbs(lang, [[x.title, '/visas'], [name, `/visas/${v.id}`]])],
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
<div class="pair gap">${input('days', 'مدة الرحلة بالأيام (اختياري)', 'inputmode="numeric" maxlength="5"', false)}${input('seats', 'عدد المقاعد (اختياري)', 'inputmode="numeric" maxlength="5"', false)}</div><p class="hint">يظهر للزوار: هذا العدد ناقص أشخاص الطلبات «المؤكدة» في الموقع${p ? ` (${p.confirmed} الآن)` : ''}. من حجز بالهاتف أو في المكتب لا يُحسب، فأنقص العدد بنفسك.</p></fieldset>
<fieldset><legend>الرحلة</legend>${pair('route', 'المسار')}${pair('madinah', 'فندق المدينة', false)}
<div class="field check"><input type="checkbox" id="direct" name="direct" value="yes"${values.direct ? ' checked' : ''}><label for="direct">رحلة مباشرة</label></div></fieldset>
<fieldset><legend>السعر يشمل</legend><p class="hint">كل عنصر في سطر.</p>${areas('included', 'يشمل', 8, 4000)}${areas('excluded', 'لا يشمل', 4, 4000)}</fieldset>
<fieldset><legend>مراحل الرحلة</legend>${rows('itinerary', stage, 'أضف مرحلة')}</fieldset>
<div class="save"><button class="btn">احفظ البرنامج</button><a href="/admin/programs">إلغاء</a></div></form></section>`,
  });
}

const SOURCE_NAMES = { facebook: 'فيسبوك', instagram: 'إنستغرام', tiktok: 'تيك توك', google: 'غوغل', ouedkniss: 'واد كنيس', whatsapp: 'واتساب', other: 'مواقع أخرى', direct: 'مباشر أو غير معروف' };
const STEP_NAMES = { visit: 'زيارات', program: 'فتحوا برنامجاً', form: 'فتحوا التسجيل', contact: 'ضغطوا على الهاتف أو واتساب', sent: 'طلبات العمرة' };

/** counts: { source: { step: n } } over the last days. */
export function adminStats(counts, days) {
  const n = (source, step) => counts[source]?.[step] ?? 0;
  const total = (step) => SOURCES.reduce((sum, s) => sum + n(s, step), 0);
  const shown = SOURCES.filter((s) => counts[s]);
  const row = (label, value, tag) => `<tr><${tag} scope="row">${label}</${tag}>${STEPS.map((s) => `<td class="num">${value(s)}</td>`).join('')}</tr>`;
  return page({
    title: 'الزيارات', admin: true,
    body: `<section class="band"><h1>الزيارات</h1><p class="hint">من أين يأتي الزوار وأين يتوقفون. أرقام إجمالية بلا أسماء، وقد تنقص قليلاً لأن بعض المتصفحات تمنع العدّ.</p>
<nav class="actions" aria-label="المدة">${PERIODS.map((d) => `<a class="btn small${d === days ? '' : ' line'}" href="/admin/stats?days=${d}"${d === days ? ' aria-current="page"' : ''}>${L.ar.days(d)}</a>`).join('')}</nav>
${shown.length ? `<div class="scroll gap"><table class="stats"><thead><tr><th>المصدر</th>${STEPS.map((s) => `<th>${STEP_NAMES[s]}</th>`).join('')}</tr></thead><tbody>${shown.map((s) => row(SOURCE_NAMES[s], (step) => n(s, step), 'td')).join('')}${row('المجموع', total, 'th')}</tbody></table></div>` : '<p class="lead gap">لا توجد أرقام في هذه المدة بعد.</p>'}
<h2 class="gap">روابط الإعلانات</h2><p>ضع في كل إعلان رابطه، حتى تعرف أي إعلان يجلب الطلبات. يمكنك إضافة الجزء نفسه بعد علامة الاستفهام إلى رابط أي برنامج.</p>
<dl class="tracked">${SOURCES.slice(0, -2).map((s) => `<div><dt>${SOURCE_NAMES[s]}</dt><dd>${ltr(`${site.url}/?utm_source=${s}`)}</dd></div>`).join('')}</dl></section>`,
  });
}
