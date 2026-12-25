import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, ROOMS, PASSPORT, STATUS, availability } from './lib/site.js';
import { openDb } from './lib/db.js';
import { validate, csvCell } from './lib/registration.js';
import { parseProgram, toForm } from './lib/program.js';
import * as views from './lib/views.js';

const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const publicDir = fileURLToPath(new URL('./public/', import.meta.url));
// Only files that exist at startup are served, so a request path never touches the disk.
const assets = new Map(readdirSync(publicDir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => {
  const full = `${f.parentPath.replace(/\/$/, '')}/${f.name}`;
  return [`/${full.slice(publicDir.length)}`, { body: readFileSync(full), type: TYPES[extname(f.name)] ?? 'application/octet-stream' }];
}));

async function readForm(req, maxBody = 32 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > maxBody) throw Object.assign(new Error('body too large'), { status: 413 });
    chunks.push(c);
  }
  return new URLSearchParams(Buffer.concat(chunks).toString('utf8'));
}

const sha = (s) => createHash('sha256').update(s).digest();

export function createApp({ db, adminPassword }) {
  const avail = (p) => availability(p, db.confirmedPeople(p.id));

  const authorized = (req) => {
    const [scheme, token = ''] = (req.headers.authorization ?? '').split(' ');
    if (scheme.toLowerCase() !== 'basic') return false;
    const pair = Buffer.from(token, 'base64').toString('utf8');
    return timingSafeEqual(sha(pair.slice(pair.indexOf(':') + 1)), sha(adminPassword));
  };
  // Browsers send Origin on every POST; refusing a foreign one stops cross-site form posts.
  const sameOrigin = (req) => {
    if (!req.headers.origin) return true;
    try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; }
  };

  async function handle(req, res) {
    const send = (status, body, headers = {}) => {
      res.writeHead(status, {
        'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
        'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...headers,
      });
      res.end(req.method === 'HEAD' ? undefined : body);
    };
    const redirect = (to) => send(303, '', { Location: to });
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    const route = `${req.method === 'HEAD' ? 'GET' : req.method} ${path}`;

    if (path === '/admin' || path.startsWith('/admin/')) {
      if (!adminPassword) return send(503, views.messagePage('لوحة الإدارة غير مفعلة', 'اضبط المتغير ADMIN_PASSWORD ثم أعد تشغيل الموقع.'));
      if (!authorized(req)) return send(401, views.messagePage('الدخول مطلوب', 'أدخل كلمة سر الإدارة.'), { 'WWW-Authenticate': 'Basic realm="admin", charset="UTF-8"' });
    }
    if (req.method === 'POST' && !sameOrigin(req)) return send(403, views.messagePage('طلب مرفوض', 'أعد المحاولة من داخل الموقع.'));

    const programs = db.programs();
    const visible = programs.filter((p) => !p.hidden);
    const findProgram = (id) => programs.find((p) => p.id === id);

    const edit = /^(GET|POST) \/admin\/programs\/([\w-]+)(?:\/(hide|show|delete))?$/.exec(route);
    if (edit) {
      const [, method, id, action] = edit;
      const p = id === 'new' ? null : findProgram(id);
      if (p === undefined || (action && (!p || method === 'GET'))) return send(404, views.messagePage('البرنامج غير موجود', 'ربما حُذف من قبل.'));
      if (action === 'delete') {
        return db.deleteProgram(id) ? redirect('/admin/programs?done=deleted')
          : send(409, views.messagePage('لا يمكن حذف البرنامج', 'فيه طلبات تسجيل. أخفه من الموقع بدل حذفه.'));
      }
      if (action) {
        db.setHidden(id, action === 'hide');
        return redirect(`/admin/programs?done=${action}`);
      }
      if (method === 'GET') return send(200, views.programForm(p, p ? toForm(p) : { madinah_nights: 0, itinerary: [] }));
      const { values, errors, program } = parseProgram(await readForm(req, 512 * 1024));
      if (!program) return send(422, views.programForm(p, values, errors));
      db.saveProgram(p ? id : null, program);
      return redirect('/admin/programs?done=saved');
    }

    const program = /^GET \/programs\/([\w-]+)$/.exec(route);
    if (program) {
      const p = visible.find((x) => x.id === program[1]);
      if (p) return send(200, views.programPage(p, avail(p), visible));
    }
    switch (route) {
      case 'GET /': return send(200, views.home(visible, avail));
      case 'GET /register': return send(200, views.registerPage(visible, avail, { program: url.searchParams.get('program') ?? '', people: '1' }));
      case 'POST /register': {
        const form = await readForm(req);
        if (form.get('website')) return redirect('/'); // honeypot: only bots fill it
        const { values, errors, record } = validate(form, visible, db.confirmedPeople);
        if (!record) return send(422, views.registerPage(visible, avail, values, errors));
        return redirect(`/thanks?ref=${db.add(record)}`);
      }
      case 'GET /thanks': {
        const ref = url.searchParams.get('ref') ?? '';
        return /^[A-Z0-9]{7}$/.test(ref) ? send(200, views.thanksPage(ref)) : redirect('/');
      }
      case 'GET /admin': return send(200, views.adminPage(db.list(), programs));
      case 'GET /admin/programs': return send(200, views.adminPrograms(programs, avail, url.searchParams.get('done')));
      case 'POST /admin/status': {
        const form = await readForm(req);
        const ok = Object.hasOwn(STATUS, form.get('status') ?? '') && db.setStatus(Number(form.get('id')), form.get('status'));
        return ok ? redirect('/admin') : send(400, views.messagePage('تعذر الحفظ', 'الطلب أو الحالة غير صحيحة.'));
      }
      case 'GET /admin/export.csv': {
        const head = ['رقم الطلب', 'التاريخ', 'البرنامج', 'الغرفة', 'الأشخاص', `المجموع (${site.currency})`, 'الاسم', 'الهاتف', 'المدينة', 'الجواز', 'ملاحظات', 'الحالة'];
        const lines = db.list().map((r) => [r.ref, r.created_at, findProgram(r.program)?.name ?? r.program, ROOMS[r.room], r.people, r.total, r.name, r.phone, r.city, PASSPORT[r.passport], r.notes, STATUS[r.status]]);
        const csv = '\ufeff' + [head, ...lines].map((l) => l.map(csvCell).join(',')).join('\r\n');
        return send(200, csv, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="registrations.csv"' });
      }
    }
    const asset = req.method !== 'POST' && assets.get(path);
    if (asset) return send(200, asset.body, { 'Content-Type': asset.type, 'Cache-Control': path.startsWith('/fonts/') ? 'public, max-age=31536000' : 'no-cache' });
    return send(404, views.messagePage('الصفحة غير موجودة', 'ربما تغيّر الرابط أو انتهى البرنامج.'));
  }

  return createServer((req, res) => {
    handle(req, res).catch((e) => {
      if (!e.status) console.error(e);
      if (res.headersSent) return res.destroy();
      res.writeHead(e.status ?? 500, { 'Content-Type': 'text/html; charset=utf-8', Connection: 'close' });
      res.end(views.messagePage('حدث خطأ', 'لم يُحفظ الطلب. أعد المحاولة بعد قليل.'));
    });
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 3000;
  const seed = site.programs.map((p) => ({ ...p, sample: site.sample }));
  const db = openDb(process.env.DB_FILE || fileURLToPath(new URL('./data/registrations.db', import.meta.url)), seed);
  createApp({ db, adminPassword: process.env.ADMIN_PASSWORD }).listen(port, () => {
    console.log(`http://localhost:${port}`);
    if (!process.env.ADMIN_PASSWORD) console.log('ADMIN_PASSWORD is not set: /admin is disabled');
  });
}
