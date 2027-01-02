import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { llmsText, indexedPages } from './seo.js';
import { KEY } from './indexnow.js';
import { site, appOn, STATUS, availability } from './site.js';
import { L } from './i18n.js';
import { validate, csvCell } from './registration.js';
import { parseProgram, toForm } from './program.js';
import { parseVisa, visaToForm, validateVisaRequest } from './visa.js';
import { readFiles, EXTENSION, MAX_UPLOAD, MAX_STORED } from './files.js';
import { isPassword, sessionCookie, hasSession, SIGNED_OUT } from './session.js';
import { appManifest, adminManifest, assetLinks, serviceWorker } from './pwa.js';
import { STEPS, PERIODS, sourceOf, dayInAlgiers } from './stats.js';
import * as views from './views.js';

const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
// Only files that exist at startup are served, so a request path never touches the disk.
const assets = new Map(readdirSync(publicDir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => {
  const full = `${f.parentPath.replace(/\/$/, '')}/${f.name}`;
  return [`/${full.slice(publicDir.length)}`, { body: readFileSync(full), type: TYPES[extname(f.name)] ?? 'application/octet-stream' }];
}));

async function readForm(req, maxBody = 32 * 1024) {
  if (Number(req.headers['content-length']) > maxBody) throw Object.assign(new Error('body too large'), { status: 413 });
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > maxBody) throw Object.assign(new Error('body too large'), { status: 413 });
    chunks.push(c);
  }
  const type = req.headers['content-type'] ?? '';
  if (/^multipart\/form-data/i.test(type)) {
    return new Response(Buffer.concat(chunks), { headers: { 'Content-Type': type } }).formData().catch(() => { throw Object.assign(new Error('bad form'), { status: 400 }); });
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

// None of these need the database, so the app installs and its guide opens even when that is down.
const guides = { '/guide': views.guidePage('ar'), '/fr/guide': views.guidePage('fr') };
const fixed = { ...guides, '/privacy': views.privacyPage('ar'), '/fr/privacy': views.privacyPage('fr') };
const MANIFEST = 'application/manifest+json; charset=utf-8';
const appFiles = appOn ? {
  '/app.webmanifest': [appManifest('ar'), MANIFEST], '/fr/app.webmanifest': [appManifest('fr'), MANIFEST], '/admin.webmanifest': [adminManifest, MANIFEST],
  '/.well-known/assetlinks.json': [assetLinks, 'application/json; charset=utf-8'],
  '/sw.js': [serviceWorker(assets, guides), TYPES['.js']],
} : {};

/** French pages live under /fr with the same paths as the Arabic ones. */
function locate(url) {
  const { pathname } = url;
  return pathname === '/fr' || pathname.startsWith('/fr/') ? { lang: 'fr', path: pathname.slice(3) || '/' } : { lang: 'ar', path: pathname };
}

export function createApp({ db, adminPassword, notify = () => {}, visited = () => {} }) {
  const avail = (p) => availability(p, p.confirmed);

  const authorized = (req) => {
    if (hasSession(req.headers.cookie, adminPassword)) return true;
    const [scheme, token = ''] = (req.headers.authorization ?? '').split(' ');
    if (scheme.toLowerCase() !== 'basic') return false;
    const pair = Buffer.from(token, 'base64').toString('utf8');
    return isPassword(pair.slice(pair.indexOf(':') + 1), adminPassword);
  };
  // Browsers send Origin on every POST; refusing a foreign one stops cross-site form posts.
  const sameOrigin = (req) => {
    if (!req.headers.origin) return true;
    try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
  };

  async function handle(req, res) {
    visited(req.headers.host);
    const send = (status, body, headers = {}) => {
      res.writeHead(status, {
        'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'self'; frame-src https://www.google.com https://maps.google.com; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
        // The hosting's free address shows the same site; only the real domain belongs in search results.
        ...(/\.hostingersite\.com$/i.test(req.headers.host ?? '') && { 'X-Robots-Tag': 'noindex' }),
        'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...headers,
      });
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    const redirect = (to) => send(303, '', { Location: to });
    const url = new URL(req.url, 'http://localhost');
    const { lang, path } = locate(url);
    const link = views.linker(lang);
    const say = (status, [title, text], headers) => send(status, views.messagePage(lang, title, text), headers);
    const route = `${req.method === 'HEAD' ? 'GET' : req.method} ${path}`;

    if (path === '/admin' || path.startsWith('/admin/')) {
      if (!adminPassword) return say(503, ['لوحة الإدارة غير مفعلة', 'اضبط المتغير ADMIN_PASSWORD ثم أعد تشغيل الموقع.']);
    }
    if (req.method === 'POST' && !sameOrigin(req)) return say(403, L[lang].refused);
    if (route === 'POST /admin/login') {
      const form = await readForm(req);
      const to = /^\/admin(\/[\w-]+)*$/.test(form.get('to') ?? '') ? form.get('to') : '/admin';
      if (isPassword(form.get('password') ?? '', adminPassword)) return send(303, '', { Location: to, 'Set-Cookie': sessionCookie(adminPassword) });
      await setTimeout(1000); // slows guessing down
      return send(401, views.loginPage(to, true));
    }
    if (route === 'POST /admin/logout') return send(303, '', { Location: '/admin', 'Set-Cookie': SIGNED_OUT });
    if ((path === '/admin' || path.startsWith('/admin/')) && !authorized(req)) return send(401, views.loginPage(req.method === 'GET' ? path : '/admin'));

    const asset = req.method !== 'POST' && assets.get(url.pathname);
    if (asset) return send(200, asset.body, { 'Content-Type': asset.type, 'Cache-Control': url.pathname.startsWith('/fonts/') ? 'public, max-age=31536000' : 'no-cache' });

    if (!appOn && route === 'GET /guide') return redirect(link('/#rites'));
    if (route.startsWith('GET ') && Object.hasOwn(fixed, url.pathname)) return send(200, fixed[url.pathname]);
    if (route.startsWith('GET ') && Object.hasOwn(appFiles, url.pathname)) {
      const [body, type] = appFiles[url.pathname];
      return send(200, body, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    }

    if (route === 'POST /count') {
      const form = await readForm(req, 1024);
      // Requests are counted where they are stored, never on the browser's word.
      if (STEPS.includes(form.get('step')) && form.get('step') !== 'sent') await db.count(dayInAlgiers(), sourceOf(form.get('source')), form.get('step'));
      return send(204);
    }

    const programs = await db.programs();
    const visible = programs.filter((p) => !p.hidden);
    const findProgram = (id) => programs.find((p) => p.id === id);

    const edit = /^(GET|POST) \/admin\/programs\/([\w-]+)(?:\/(hide|show|delete))?$/.exec(route);
    if (edit) {
      const [, method, id, action] = edit;
      const p = id === 'new' ? null : findProgram(id);
      if (p === undefined || (action && (!p || method === 'GET'))) return say(404, ['البرنامج غير موجود', 'ربما حُذف من قبل.']);
      if (action === 'delete') {
        return (await db.deleteProgram(id)) ? redirect('/admin/programs?done=deleted')
          : say(409, ['لا يمكن حذف البرنامج', 'فيه طلبات تسجيل. أخفه من الموقع بدل حذفه.']);
      }
      if (action) {
        await db.setHidden(id, action === 'hide');
        return redirect(`/admin/programs?done=${action}`);
      }
      if (method === 'GET') return send(200, views.programForm(p, p ? toForm(p) : views.BLANK_PROGRAM));
      const { values, errors, program } = parseProgram(await readForm(req, 1024 * 1024));
      if (!program) return send(422, views.programForm(p, values, errors));
      await db.saveProgram(p ? id : null, program);
      return redirect('/admin/programs?done=saved');
    }

    const editVisa = /^(GET|POST) \/admin\/visas\/([\w-]+)(?:\/(hide|show|delete))?$/.exec(route);
    if (editVisa) {
      const [, method, id, action] = editVisa;
      const v = id === 'new' ? null : (await db.visas()).find((x) => x.id === id);
      if (v === undefined || (action && (!v || method === 'GET'))) return say(404, ['التأشيرة غير موجودة', 'ربما حُذفت من قبل.']);
      if (action === 'delete') {
        return (await db.deleteVisa(id)) ? redirect('/admin/visas?done=deleted')
          : say(409, ['لا يمكن حذف التأشيرة', 'فيها طلبات. أخفها من الموقع بدل حذفها.']);
      }
      if (action) {
        await db.setVisaHidden(id, action === 'hide');
        return redirect(`/admin/visas?done=${action}`);
      }
      if (method === 'GET') return send(200, views.visaForm(v, v ? visaToForm(v) : {}));
      const { values, errors, visa } = parseVisa(await readForm(req, 256 * 1024));
      if (!visa) return send(422, views.visaForm(v, values, errors));
      await db.saveVisa(v ? id : null, visa);
      return redirect('/admin/visas?done=saved');
    }

    const file = /^GET \/admin\/files\/(\d{1,9})$/.exec(route);
    if (file) {
      const f = await db.visaFile(Number(file[1]));
      if (!f) return say(404, ['الوثيقة غير موجودة', 'ربما حُذفت من قبل.']);
      const how = f.type === 'application/pdf' ? 'attachment' : 'inline';
      return send(200, f.data, { 'Content-Type': f.type, 'Content-Disposition': `${how}; filename="${f.ref}-${f.id}.${EXTENSION[f.type]}"` });
    }

    const visaRoute = /^(GET|POST) \/visas\/([\w-]+)$/.exec(route);
    if (visaRoute) {
      const v = (await db.visas()).find((x) => x.id === visaRoute[2] && !x.hidden);
      if (!v) return say(404, L[lang].notFound);
      if (visaRoute[1] === 'GET') return send(200, views.visaPage(lang, v));
      const form = await readForm(req, MAX_UPLOAD);
      if (form.get('website')) return redirect(link('/')); // honeypot: only bots fill it
      const { values, errors, record } = validateVisaRequest(form, v, lang);
      const { files, error } = await readFiles(form);
      const full = files.length && await db.storedBytes() + files.reduce((n, f) => n + f.data.length, 0) > MAX_STORED;
      // Browsers drop the chosen files when the form comes back, so say it.
      const problem = error ?? (full ? 'stored' : !record && files.length ? 'again' : null);
      if (problem) errors.files = L[lang].visa.fileErrors[problem];
      if (!record || problem) return send(422, views.visaPage(lang, v, values, errors));
      const ref = await db.addVisaRequest(record, files);
      notify();
      return redirect(link(`/thanks?ref=${ref}&visa=1`));
    }

    const page = /^GET \/programs\/([\w-]+)$/.exec(route);
    if (page) {
      const p = visible.find((x) => x.id === page[1]);
      if (p) return send(200, views.programPage(lang, p, avail(p)));
    }
    const q = (k) => url.searchParams.get(k) ?? '';
    const shownVisas = async () => (await db.visas()).filter((v) => !v.hidden);
    switch (route) {
      case 'GET /': return send(200, views.home(lang, visible, avail, await shownVisas()));
      case 'GET /visas': return send(200, views.visasPage(lang, await shownVisas()));
      case 'GET /llms.txt': return send(200, llmsText(visible, await shownVisas()), { 'Content-Type': TYPES['.txt'] });
      case `GET /${KEY}.txt`: return send(200, KEY, { 'Content-Type': TYPES['.txt'] });
      case 'GET /robots.txt': return send(200, `User-agent: *\nDisallow: /admin\nSitemap: ${site.url}/sitemap.xml\n`, { 'Content-Type': TYPES['.txt'] });
      case 'GET /sitemap.xml': {
        const urls = indexedPages(programs, await db.visas()).flatMap(([p]) => ['ar', 'fr'].map((l) => `<url><loc>${site.url}${views.linker(l)(p)}</loc></url>`));
        return send(200, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, { 'Content-Type': 'application/xml; charset=utf-8' });
      }
      case 'GET /register': {
        const p = visible.find((x) => x.id === q('program'));
        if (!p) return send(200, views.chooseProgram(lang, visible, avail));
        const a = avail(p);
        if (a.state !== 'open') return say(200, L[lang].programClosed);
        return send(200, views.registerPage(lang, p, a, { hotel: q('hotel'), room: q('room'), people: '1' }));
      }
      case 'POST /register': {
        const form = await readForm(req);
        if (form.get('website')) return redirect(link('/')); // honeypot: only bots fill it
        const p = visible.find((x) => x.id === form.get('program'));
        const a = p && avail(p);
        if (a?.state !== 'open') return say(422, L[lang].programClosed);
        const { values, errors, record } = validate(form, p, a, lang);
        if (!record) return send(422, views.registerPage(lang, p, a, values, errors));
        const ref = await db.add(record);
        notify();
        await db.count(dayInAlgiers(), sourceOf(form.get('source')), 'sent').catch((e) => console.error('request not counted:', e.message));
        return redirect(link(`/thanks?ref=${ref}${p.dates.length ? '' : '&soon=1'}`));
      }
      case 'GET /thanks': return /^[A-Z0-9]{7}$/.test(q('ref')) ? send(200, views.thanksPage(lang, q('ref'), q('visa') === '1', q('soon') === '1')) : redirect(link('/'));
      case 'GET /admin': return send(200, views.adminPage(await db.list(), programs));
      case 'GET /admin/programs': return send(200, views.adminPrograms(programs, avail, q('done')));
      case 'GET /admin/stats': {
        const days = PERIODS.find((d) => String(d) === q('days')) ?? PERIODS[0];
        return send(200, views.adminStats(await db.visitsSince(dayInAlgiers(days - 1)), days));
      }
      case 'GET /admin/visas': return send(200, views.adminVisas(await db.visas(), q('done')));
      case 'POST /admin/delete':
      case 'POST /admin/visa-requests/delete': {
        const [remove, back] = path === '/admin/delete' ? [db.deleteRegistration, '/admin'] : [db.deleteVisaRequest, '/admin/visa-requests'];
        const id = Number((await readForm(req)).get('id'));
        if (Number.isSafeInteger(id)) await remove(id);
        return redirect(back);
      }
      case 'POST /admin/visa-requests/delete-files': {
        const id = Number((await readForm(req)).get('id'));
        if (Number.isSafeInteger(id)) await db.deleteVisaFiles(id);
        return redirect('/admin/visa-requests');
      }
      case 'GET /admin/visa-requests': return send(200, views.adminVisaRequests(await db.visaRequests()));
      case 'POST /admin/status':
      case 'POST /admin/visa-requests/status': {
        const [save, back] = path === '/admin/status' ? [db.setStatus, '/admin'] : [db.setVisaRequestStatus, '/admin/visa-requests'];
        const form = await readForm(req);
        const id = Number(form.get('id'));
        const ok = Number.isSafeInteger(id) && Object.hasOwn(STATUS, form.get('status') ?? '') && await save(id, form.get('status'));
        return ok ? redirect(back) : say(400, ['تعذر الحفظ', 'الطلب أو الحالة غير صحيحة.']);
      }
      case 'GET /admin/export.csv': {
        const t = L.ar;
        const head = ['رقم الطلب', 'التاريخ', 'البرنامج', 'الذهاب', 'الفندق', 'الغرفة', 'الأشخاص', `المجموع (${site.currency.ar})`, 'الاسم', 'الهاتف', 'الولاية', 'الجواز', 'ملاحظات', 'الحالة'];
        const lines = (await db.list()).map((r) => [r.ref, r.created_at, findProgram(r.program)?.name.ar ?? r.program, r.departure, r.hotel, t.rooms[r.room], r.people, r.total, r.name, r.phone, r.city, t.passport[r.passport], r.notes, STATUS[r.status]]);
        const csv = '\ufeff' + [head, ...lines].map((l) => l.map(csvCell).join(',')).join('\r\n');
        return send(200, csv, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="registrations.csv"' });
      }
    }
    return say(404, L[lang].notFound);
  }

  return createServer((req, res) => {
    handle(req, res).catch((e) => {
      if (!e.status) console.error(e);
      if (res.headersSent) return res.destroy();
      const lang = req.url.startsWith('/fr/') ? 'fr' : 'ar';
      res.writeHead(e.status ?? 500, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
      res.end(views.messagePage(lang, ...L[lang].failure));
    });
  });
}
