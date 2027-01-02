import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../lib/app.js';
import mysql from 'mysql2/promise';
import { openDb } from '../lib/db.js';
import { site, availability } from '../lib/site.js';
import { toForm } from '../lib/program.js';
import { visaToForm } from '../lib/visa.js';
import { createNotifier, mailAccount } from '../lib/mail.js';
import { announceChanges, createAnnouncer, KEY } from '../lib/indexnow.js';
import { dateList } from '../lib/i18n.js';
import { sessionCookie, hasSession } from '../lib/session.js';
import { updates } from '../lib/updates.js';
import { csvCell } from '../lib/registration.js';

// Fixed data keeps these tests independent of the real programs and dates.
const hotel = (name, prices, meals = '') => ({ name: { ar: name, fr: `${name}-fr` }, place: { ar: 'مكان', fr: '' }, meals, prices });
const program = {
  id: 'one', name: { ar: 'برنامج أول', fr: 'Premier' }, summary: { ar: 'وصف', fr: '' }, dates: ['2999-02-09', '2999-02-10'], days: null, seats: 5, direct: true,
  route: { ar: 'مسار', fr: 'Trajet' }, madinah: { ar: '', fr: '' }, hotels: [hotel('فندق أ', { quint: 100000, double: 300000 }), hotel('فندق ب', { quad: 200000 }, 'breakfast')],
  included: { ar: ['تذكرة', 'تأشيرة'], fr: [] }, excluded: { ar: [], fr: [] }, itinerary: [{ title: { ar: 'سفر', fr: '' }, text: { ar: 'شرح', fr: '' } }],
};
const visa = { id: 'land', name: { ar: 'تأشيرة بلد', fr: 'Visa Pays' }, summary: { ar: 'وصف', fr: '' }, price: null, stay: { ar: '', fr: '' }, delay: { ar: 'يومان', fr: '' }, documents: { ar: ['جواز'], fr: [] }, note: { ar: '', fr: '' } };
const { id: programId, ...programData } = program;
const undated = { ...program, id: 'undated', dates: [], seats: null };
// Each run works in databases of its own, created here and dropped at the end.
const { DB_HOST: host = '127.0.0.1', DB_PORT, DB_USER: user = 'root', DB_PASSWORD: password } = process.env;
const login = { host, port: Number(DB_PORT) || 3306, user, password };
const root = await mysql.createConnection(login);
const names = ['a', 'b'].map((s) => `umrah_test_${process.pid}_${Date.now()}_${s}`);
for (const n of names) await root.query(`CREATE DATABASE ${n}`);
const config = { ...login, database: names[0] };
const db = openDb(config, [program, undated], [visa]);
const mails = [];
let mailDown = false;
const transport = { sendMail: async (m) => { if (mailDown) throw new Error('down'); mails.push(m); } };
const notify = createNotifier({ db, site, transport, from: 'site@example.com' });
const server = createApp({ db, adminPassword: 'سر-secret', notify });
let base;
before(() => new Promise((r) => server.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); })));
after(async () => {
  server.close();
  await db.close();
  for (const n of names) await root.query(`DROP DATABASE ${n}`);
  await root.end();
});

const valid = { program: 'one', departure: '2999-02-10', hotel: 'فندق أ', room: 'double', people: '٢', name: 'معتمر تجريبي', phone: '0500 00 00 00', city: 'مدينة', passport: 'valid', notes: '<script>x</script>', consent: 'yes' };
const post = (path, data, headers = {}) => fetch(base + path, { method: 'POST', body: new URLSearchParams(data), redirect: 'manual', headers });
const auth = { Authorization: `Basic ${Buffer.from('admin:سر-secret').toString('base64')}` };
const get = async (path, headers = {}) => { const r = await fetch(base + path, { headers }); return { status: r.status, text: await r.text() }; };

test('public pages respond in both languages', async () => {
  for (const p of ['/', '/register', '/register?program=one', '/programs/one', '/visas', '/visas/land']) {
    const [ar, fr] = [await get(p), await get(`/fr${p}`)];
    assert.equal(ar.status, 200, p);
    assert.equal(fr.status, 200, p);
    assert.ok(ar.text.includes('dir="rtl"') && fr.text.includes('<html lang="fr" dir="ltr">'));
    assert.ok(!/undefined|\[object/.test(ar.text + fr.text), p);
  }
  assert.ok((await get('/fr/programs/one')).text.includes('Premier'));
  assert.equal((await get('/fr')).status, 200);
  for (const p of ['/programs/none', '/..%2fserver.js', '/fr/nope']) assert.equal((await get(p)).status, 404, p);
  assert.equal((await get('/fr/admin')).status, 401);
});

test('the real programs in site.json are well formed', async () => {
  const real = openDb({ ...login, database: names[1] }, site.programs, site.visas);
  const app = createApp({ db: real, adminPassword: 'x' });
  await new Promise((r) => app.listen(0, r));
  const paths = [...site.programs.map((p) => `/programs/${p.id}`), ...site.visas.map((v) => `/visas/${v.id}`)];
  for (const id of paths) for (const l of ['', '/fr']) {
    const r = await fetch(`http://localhost:${app.address().port}${l}${id}`);
    assert.equal(r.status, 200);
    assert.ok(!/undefined|NaN|Infinity/.test(await r.text()), id);
  }
  app.close();
  await real.close();
});

test('a valid registration is stored, priced by the server, emailed, and escaped in admin', async () => {
  const res = await post('/register', { ...valid, total: '1' });
  assert.equal(res.status, 303);
  const [row] = await db.list();
  assert.equal(res.headers.get('location'), `/thanks?ref=${row.ref}`);
  assert.deepEqual([row.people, row.phone, row.total, row.departure, row.hotel], [2, '0500000000', 600000, '2999-02-10', 'فندق أ']);
  const { text } = await get('/admin', auth);
  assert.ok(text.includes('معتمر تجريبي') && !text.includes('<script>x'));
  assert.equal(mails.length, 1);
  assert.equal(mails[0].to, site.email);
  for (const s of [row.ref, '0500000000', 'فندق أ', '600,000']) assert.ok(mails[0].text.includes(s), s);
});

test('a failed email is kept and sent later', async () => {
  mailDown = true;
  const res = await post('/fr/register', valid);
  assert.match(res.headers.get('location'), /^\/fr\/thanks/);
  await new Promise((r) => setTimeout(r, 20));
  assert.equal((await db.unsent()).length, 1);
  mailDown = false;
  await notify();
  assert.equal((await db.unsent()).length, 0);
  assert.equal(mails.length, 2);
});

test('invalid and bot submissions are not stored', async () => {
  const n = (await db.list()).length;
  for (const bad of [{ phone: '12' }, { people: '0' }, { people: '21' }, { people: '6' }, { room: 'constructor' }, { room: 'quad' }, { hotel: 'x' }, { departure: '' }, { departure: '2999-02-11' }, { program: 'x' }, { consent: '' }, { name: '' }]) {
    assert.equal((await post('/register', { ...valid, ...bad })).status, 422, JSON.stringify(bad));
  }
  await post('/register', { ...valid, website: 'spam' });
  assert.equal((await post('/register', valid, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await post('/register', { notes: 'x'.repeat(40000) })).status, 413);
  assert.equal((await db.list()).length, n);
});

test('an undated program without a seat limit accepts registrations', async () => {
  assert.equal((await post('/register', { ...valid, program: 'undated', departure: '', people: '20' })).status, 303);
});

test('admin needs the password; confirming uses up seats', async () => {
  for (const p of ['/admin', '/admin/programs', '/admin/export.csv']) assert.equal((await get(p)).status, 401);
  const { id } = (await db.list()).find((r) => r.program === 'one');
  assert.equal((await post('/admin/status', { id, status: 'confirmed' })).status, 401);
  assert.equal((await post('/admin/status', { id, status: 'bogus' }, auth)).status, 400);
  assert.equal((await post('/admin/status', { id: 'x', status: 'new' }, auth)).status, 400);
  assert.equal((await post('/admin/status', { id, status: 'confirmed' }, auth)).status, 303);
  assert.equal(availability(program, (await db.programs()).find((p) => p.id === 'one').confirmed).left, 3);
  assert.equal((await post('/register', { ...valid, people: '4' })).status, 422);
  assert.equal((await get('/admin/export.csv', auth)).status, 200);
});

const programBody = (changes = {}) => {
  const { dates, hotels, itinerary, ...rest } = { ...toForm(program), ...changes };
  const body = new URLSearchParams(rest);
  for (const d of dates) body.append('dates', d);
  for (const h of hotels) for (const k of ['name_ar', 'name_fr', 'place_ar', 'place_fr', 'meals', 'quint', 'quad', 'triple', 'double']) body.append(`h_${k}`, h[k] ?? '');
  for (const d of itinerary) for (const [k, v] of Object.entries(d)) body.append(`s_${k}`, v);
  return body;
};
const saved = async () => { const { id, hidden, registrations, confirmed, ...data } = (await db.programs()).find((p) => p.id === 'one'); return data; };

test('saving an unchanged program changes nothing', async () => {
  assert.equal((await post('/admin/programs/one', programBody())).status, 401);
  assert.equal((await post('/admin/programs/one', programBody(), auth)).status, 303);
  assert.deepEqual(await saved(), programData);
});

test('editing a price changes the public site but not past totals', async () => {
  const [row] = await db.list();
  const [a, b] = toForm(program).hotels;
  assert.equal((await post('/admin/programs/one', programBody({ name_ar: '<b>جديد</b>', hotels: [{ ...a, double: '٢٥٠ 000' }, b] }), auth)).status, 303);
  assert.equal((await saved()).hotels[0].prices.double, 250000);
  const { text } = await get('/programs/one');
  assert.ok(text.includes('250,000') && !text.includes('<b>جديد'));
  assert.equal((await db.list()).find((r) => r.id === row.id).total, row.total);
});

test('invalid programs are rejected and keep what was typed', async () => {
  const state = JSON.stringify(await db.programs());
  const [a, b] = toForm(program).hotels;
  for (const bad of [{ name_ar: '' }, { hotels: [] }, { hotels: [{ ...a, double: 'x' }] }, { hotels: [{ name_ar: 'ف' }] }, { hotels: [a, a] }, { hotels: [{ ...b, name_ar: '' }] }, { dates: ['2999-02-31'] }, { seats: 'x' }, { itinerary: [{ title_ar: '', title_fr: 'x', text_ar: '', text_fr: '' }] }]) {
    const res = await post('/admin/programs/one', programBody({ summary_ar: 'نص مكتوب', ...bad }), auth);
    assert.equal(res.status, 422, JSON.stringify(bad));
    assert.ok((await res.text()).includes('نص مكتوب'));
  }
  assert.equal(JSON.stringify(await db.programs()), state);
});

test('programs can be added, hidden, shown and deleted', async () => {
  assert.equal((await post('/admin/programs/new', programBody({ name_ar: 'برنامج مضاف' }), auth)).status, 303);
  const { id } = (await db.programs()).find((p) => p.name.ar === 'برنامج مضاف');
  const status = async () => (await get(`/programs/${id}`)).status;
  assert.equal(await status(), 200);
  assert.ok((await get('/sitemap.xml')).text.includes(`/fr/programs/${id}<`));
  await post(`/admin/programs/${id}/hide`, {}, auth);
  assert.ok(!(await get('/sitemap.xml')).text.includes(id));
  assert.equal(await status(), 404);
  assert.equal((await post('/register', { ...valid, program: id })).status, 422);
  await post(`/admin/programs/${id}/show`, {}, auth);
  assert.equal(await status(), 200);
  assert.equal((await post(`/admin/programs/${id}/delete`, {}, auth)).status, 303);
  assert.equal(await status(), 404);
  assert.equal((await post('/admin/programs/one/delete', {}, auth)).status, 409, 'has registrations');
  assert.equal((await get('/admin/programs/none', auth)).status, 404);
});

test('visa requests are checked, stored, emailed and managed', async () => {
  const ask = { people: '٢', travel_date: '2999-01-05', name: 'زبون تجريبي', phone: '0500 00 00 00', city: 'مدينة', notes: '<script>x</script>', consent: 'yes' };
  for (const bad of [{ people: '0' }, { phone: '1' }, { name: '' }, { city: '' }, { consent: '' }, { travel_date: '2999-02-31' }, { travel_date: '2000-01-01' }]) {
    assert.equal((await post('/visas/land', { ...ask, ...bad })).status, 422, JSON.stringify(bad));
  }
  await post('/visas/land', { ...ask, website: 'spam' });
  assert.equal((await post('/visas/land', ask, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await db.visaRequests()).length, 0);
  const sent = mails.length;
  const res = await post('/fr/visas/land', ask);
  const [row] = await db.visaRequests();
  assert.equal(res.headers.get('location'), `/fr/thanks?ref=${row.ref}&visa=1`);
  assert.deepEqual([row.people, row.phone, row.visa_name], [2, '0500000000', 'تأشيرة بلد']);
  await new Promise((r) => setTimeout(r, 50));
  assert.equal(mails.length, sent + 1);
  assert.ok(mails.at(-1).text.includes(row.ref) && mails.at(-1).subject.includes('تأشيرة'));
  for (const p of ['/admin/visas', '/admin/visa-requests', '/admin/visas/land']) {
    assert.equal((await get(p)).status, 401, p);
    assert.equal((await get(p, auth)).status, 200, p);
  }
  assert.ok(!(await get('/admin/visa-requests', auth)).text.includes('<script>x'));
  assert.equal((await post('/admin/visa-requests/status', { id: row.id, status: 'confirmed' }, auth)).status, 303);
  assert.equal((await db.visaRequests())[0].status, 'confirmed');
  assert.equal((await post('/admin/visas/land/delete', {}, auth)).status, 409, 'has requests');
});

test('visa documents are private, checked and removable', async () => {
  const ask = { people: '1', name: 'زبون بوثائق', phone: '0500000000', city: 'مدينة', consent: 'yes' };
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(300_000, 7)]);
  const send = (files, changes = {}) => {
    const body = new FormData();
    for (const [k, v] of Object.entries({ ...ask, ...changes })) body.append(k, v);
    for (const [name, data] of files) body.append('files', new Blob([data]), name);
    return fetch(`${base}/visas/land`, { method: 'POST', body, redirect: 'manual' });
  };
  const n = (await db.visaRequests()).length;
  assert.equal((await send([['a.jpg', '<script>x</script>']])).status, 422, 'content decides the type');
  assert.equal((await send(Array(9).fill(['a.jpg', jpg]))).status, 422);
  assert.equal((await send([['a.jpg', Buffer.concat([jpg, Buffer.alloc(8 * 1024 * 1024)])]])).status, 422);
  const again = await send([['a.jpg', jpg]], { phone: '1' });
  assert.ok((await again.text()).includes('اختر الوثائق من جديد'));
  assert.equal((await db.visaRequests()).length, n);
  assert.equal((await send([])).status, 303, 'documents are optional');
  assert.equal((await send([['<b>جواز</b>.jpg', jpg], ['b.pdf', '%PDF-1.4 x']])).status, 303);
  const [row] = await db.visaRequests();
  assert.equal(row.files.length, 2);
  const at = `/admin/files/${row.files[0].id}`;
  assert.equal((await get(at)).status, 401);
  assert.equal((await get(`/fr${at}`)).status, 401);
  const res = await fetch(base + at, { headers: auth });
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
  assert.ok(Buffer.from(await res.arrayBuffer()).equals(jpg));
  assert.ok(!(await get('/admin/visa-requests', auth)).text.includes('<b>جواز'));
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(mails.at(-1).text.includes('الوثائق المرفقة: 2') && !mails.at(-1).attachments);
  await db.deleteVisaFilesBefore(new Date(Date.now() - 1e6));
  assert.equal((await get(at, auth)).status, 200, 'recent documents stay');
  assert.equal((await post('/admin/visa-requests/delete-files', { id: row.id })).status, 401);
  assert.equal((await post('/admin/visa-requests/delete-files', { id: row.id }, auth)).status, 303);
  assert.equal((await get(at, auth)).status, 404);
  assert.equal(await db.storedBytes(), 0);
});

test('the app can be installed and keeps only its guide', async () => {
  for (const p of ['/app.webmanifest', '/fr/app.webmanifest', '/admin.webmanifest']) {
    const r = await fetch(base + p);
    assert.match(r.headers.get('content-type'), /manifest\+json/);
    const m = await r.json();
    assert.ok(m.name && m.start_url.startsWith(m.scope));
    for (const i of m.icons) assert.equal((await fetch(base + i.src)).headers.get('content-type'), 'image/png', i.src);
  }
  const [link] = JSON.parse((await get('/.well-known/assetlinks.json')).text);
  assert.match(link.target.sha256_cert_fingerprints[0], /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  const sw = await get('/sw.js');
  const files = JSON.parse(/const FILES = (\[.*\]);/.exec(sw.text)[1]);
  assert.match(sw.text, /const CACHE = 'guide-[0-9a-f]{12}'/);
  assert.ok(files.includes('/guide') && files.includes('/fr/guide') && !files.some((f) => f.includes('admin')));
  for (const f of files) assert.equal((await get(f)).status, 200, f);
  assert.ok((await get('/guide')).text.includes('tel:+213560346679'));
});

test('the privacy policy says how long documents are kept', async () => {
  for (const p of ['/privacy', '/fr/privacy']) {
    const r = await get(p);
    assert.equal(r.status, 200);
    assert.match(r.text, /90 (يوماً|jours)/);
  }
  assert.ok((await get('/guide')).text.includes('href="/privacy"'));
});

test('the admin signs in once per device', async () => {
  const signIn = (password, to = '/admin/visas') => post('/admin/login', { password, to });
  const refused = await signIn('wrong');
  assert.equal(refused.status, 401);
  assert.equal(refused.headers.get('set-cookie'), null);
  const page = await fetch(`${base}/admin/visas`);
  assert.equal(page.headers.get('www-authenticate'), null);
  assert.ok((await page.text()).includes('name="to" value="/admin/visas"'));
  const ok = await signIn('سر-secret');
  assert.equal(ok.headers.get('location'), '/admin/visas');
  const cookie = ok.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly; Secure; SameSite=Lax/);
  const Cookie = cookie.split(';')[0];
  assert.equal((await get('/admin', { Cookie })).status, 200);
  assert.equal((await get('/admin', { Cookie: `${Cookie.slice(0, -2)}xx` })).status, 401);
  assert.equal((await get('/admin', { Cookie: Cookie.replace(/=\d/, '=9') })).status, 401);
  for (const to of ['https://example.com', '//example.com', '/admin/../x', '/visas']) assert.equal((await signIn('سر-secret', to)).headers.get('location'), '/admin', to);
  assert.equal((await fetch(`${base}/admin/login`, { method: 'POST', body: new URLSearchParams({ password: 'سر-secret' }), headers: { Origin: 'https://example.com' }, redirect: 'manual' })).status, 403);
  const value = sessionCookie('p', 0).split(';')[0];
  assert.ok(hasSession(value, 'p', 1) && !hasSession(value, 'other', 1) && !hasSession(value, 'p', 31 * 864e5));
  assert.match((await post('/admin/logout', {}, { Cookie })).headers.get('set-cookie'), /Max-Age=0/);
});

test('every public page links to the agency pages', async () => {
  for (const p of ['/', '/fr', '/visas']) {
    const { text } = await get(p);
    for (const url of ['facebook.com/195278653926947', 'instagram.com/addeche_travel/', 'maps?cid=13981408632463715782']) assert.ok(text.includes(url), `${p} ${url}`);
  }
});

test('a customer can be removed on request', async () => {
  await db.add({ program: program.id, departure: '', hotel: 'x', room: 'quad', people: 1, total: 1, name: 'محذوف', phone: '0500000000', city: 'مدينة', passport: 'valid', notes: '', consent: 'yes', lang: 'ar' });
  const reg = (await db.list()).find((r) => r.name === 'محذوف');
  const record = { visa: 'land', visa_name: 'تأشيرة بلد', people: 1, travel_date: '', name: 'محذوف', phone: '0500000000', city: 'مدينة', notes: '', lang: 'ar' };
  await db.addVisaRequest(record, [{ name: 'a.pdf', type: 'application/pdf', data: Buffer.from('%PDF-1') }]);
  const ask = (await db.visaRequests()).find((r) => r.name === 'محذوف');
  for (const [p, id] of [['/admin/delete', reg.id], ['/admin/visa-requests/delete', ask.id]]) {
    assert.equal((await post(p, { id })).status, 401);
    assert.equal((await post(p, { id }, auth)).status, 303);
  }
  assert.ok(![...(await db.list()), ...(await db.visaRequests())].some((r) => r.name === 'محذوف'));
  assert.equal(await db.visaFile(ask.files[0].id), undefined);
});

test('visas can be edited, added, hidden and deleted', async () => {
  const find = async (name) => (await db.visas()).find((v) => v.name.ar === name);
  assert.equal((await post('/admin/visas/land', visaToForm(visa))).status, 401);
  assert.equal((await post('/admin/visas/land', visaToForm(visa), auth)).status, 303);
  const { hidden, requests, ...same } = await find('تأشيرة بلد');
  assert.deepEqual(same, visa);
  for (const bad of [{ name_ar: '' }, { price: 'x' }, { price: '0' }]) assert.equal((await post('/admin/visas/land', { ...visaToForm(visa), ...bad }, auth)).status, 422);
  assert.equal((await post('/admin/visas/new', { ...visaToForm(visa), name_ar: 'مضافة', price: '٩ 500' }, auth)).status, 303);
  const { id, price } = await find('مضافة');
  assert.equal(price, 9500);
  assert.ok((await get(`/visas/${id}`)).text.includes('9,500'));
  await post(`/admin/visas/${id}/hide`, {}, auth);
  assert.equal((await get(`/visas/${id}`)).status, 404);
  assert.ok(!(await get('/sitemap.xml')).text.includes(id));
  assert.equal((await post(`/admin/visas/${id}/delete`, {}, auth)).status, 303);
  assert.equal(await find('مضافة'), undefined);
});

test('registration closes at the chosen hour in Algeria', async () => {
  const p = { ...undated, dates: ['2026-12-30'], closes: '2026-12-29T17:00' };
  const at = (time) => availability(p, 0, '2026-12-29', Date.parse(time)).state;
  assert.equal(at('2026-12-29T15:59:59Z'), 'open');
  assert.equal(at('2026-12-29T16:00:00Z'), 'closed');
  const { id, ...data } = (await db.programs()).find((x) => x.id === 'one');
  await db.saveProgram('one', { ...data, closes: '2020-01-01T17:00' });
  const r = await post('/register', valid);
  assert.equal(r.status, 422);
  assert.ok(!(await get('/')).text.includes('/register?program=one'));
  assert.match((await get('/admin/programs/one', auth)).text, /type="datetime-local"[^>]*value="2020-01-01T17:00"|value="2020-01-01T17:00"[^>]*type="datetime-local"/);
  await db.saveProgram('one', data);
});

test('stored programs are updated once and later edits are kept', async () => {
  const name = `${names[0]}_u`;
  await root.query(`CREATE DATABASE ${name}`);
  const anjum = { ...hotel('فندق أنجم', { quad: 1 }), place: { ar: 'شارع', fr: 'Rue X' } };
  const open = () => openDb({ ...login, database: name }, [{ ...undated, id: 'december', dates: ['2026-12-30'], hotels: [anjum, hotel('آخر', { quad: 1 })] }], [], updates);
  try {
    let d = open();
    const [p] = await d.programs();
    assert.equal(p.closes, '2026-12-29T17:00');
    assert.deepEqual(p.hotels.map((h) => h.place), [{ ar: '250 متر، شارع', fr: '250 m, rue X' }, { ar: 'مكان', fr: '' }]);
    const { id, hidden, registrations, confirmed, ...data } = p;
    await d.saveProgram(id, { ...data, closes: '' });
    await d.close();
    d = open();
    assert.equal((await d.programs())[0].closes, '');
    await d.close();
  } finally { await root.query(`DROP DATABASE ${name}`); }
});

test('the January trips say Shaaban, and a name the agency changed is kept', () => {
  const { change } = updates.find((u) => u.step === 'january-shaaban');
  const p = { id: 'january', name: { ar: 'عمرة 13 جانفي', fr: 'Mon nom' }, summary: { ar: 'رحلة مباشرة يوم 13 جانفي: 3 ليالٍ', fr: '' } };
  change(p);
  assert.deepEqual([p.name, p.summary], [{ ar: 'عمرة شعبان 13 جانفي', fr: 'Mon nom' }, { ar: 'رحلة مباشرة في شعبان، يوم 13 جانفي: 3 ليالٍ', fr: '' }]);
});

test('a program added later reaches a database already in use, once', async () => {
  const name = `${names[0]}_n`;
  await root.query(`CREATE DATABASE ${name}`);
  const open = (seed, steps) => openDb({ ...login, database: name }, seed, [], steps);
  const steps = [{ step: 'add-new', add: 'new' }];
  const seed = [undated, { ...undated, id: 'new' }];
  try {
    let d = open([undated], []);
    assert.equal((await d.programs()).length, 1);
    await d.close();
    d = open(seed, steps);
    assert.deepEqual((await d.programs()).map((p) => p.id), ['undated', 'new']);
    await d.deleteProgram('new');
    await d.close();
    d = open(seed, steps);
    assert.equal((await d.programs()).length, 1, 'a deleted program stays deleted');
    await d.close();
  } finally { await root.query(`DROP DATABASE ${name}`); }
});

test('search engines and AI assistants get structured, current information', async () => {
  const graph = (text) => JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/s.exec(text)[1])['@graph'];
  const { text } = await get('/programs/one');
  const [agency, trip] = graph(text);
  assert.equal(agency['@type'], 'TravelAgency');
  const now = (await db.programs()).find((x) => x.id === 'one');
  const all = now.hotels.flatMap((h) => Object.values(h.prices));
  const low = Math.min(...all);
  assert.deepEqual([trip.offers.lowPrice, trip.offers.highPrice, trip.subTrip.length], [low, Math.max(...all), now.dates.length]);
  assert.ok(text.includes(`<title>${now.name.ar.replaceAll('<', '&lt;').replaceAll('>', '&gt;')} من الجزائر، ابتداءً من ${low.toLocaleString('en-US')} دج`));
  assert.match(text, /property="og:image" content="https:\/\/[^"]+\/share\.jpg"/);
  assert.equal((await fetch(`${base}/share.jpg`)).headers.get('content-type'), 'image/jpeg');
  assert.ok(graph((await get('/fr')).text).some((x) => x['@type'] === 'FAQPage'));
  assert.equal(graph((await get('/visas/land')).text)[1]['@type'], 'Service');
  assert.ok(!(await get('/register?program=one&x=')).text.includes('undefined'));
  const llms = (await get('/llms.txt')).text;
  assert.ok(llms.includes('/fr/programs/one') && llms.includes(`dès ${low} DZD`) && !/undefined|NaN/.test(llms));
  const { id, ...data } = (await db.programs()).find((x) => x.id === 'one');
  await db.saveProgram('one', { ...data, closes: '2020-01-01T17:00', summary: { ar: '</script><b>', fr: '' } });
  const closed = graph((await get('/programs/one')).text)[1];
  assert.equal(closed.offers, undefined);
  assert.equal(closed.description, '</script><b>');
  assert.ok(!(await get('/llms.txt')).text.includes('/programs/one)'));
  await db.saveProgram('one', data);
});

test('pages ask for the current style and script by version', async () => {
  const { text } = await get('/');
  for (const f of ['style.css', 'app.js']) {
    const [, path] = new RegExp(`"(/${f.replace('.', '\\.')}\\?v=[0-9a-f]{10})"`).exec(text);
    assert.equal((await fetch(base + path)).status, 200);
  }
});

test('the home page shows the agency on a map, and only Google may be framed', async () => {
  const r = await fetch(base);
  const text = await r.text();
  const src = /<iframe src="([^"]+)"/.exec(text)[1].replaceAll('&amp;', '&');
  assert.match(r.headers.get('content-security-policy'), new RegExp(`frame-src [^;]*${new URL(src).origin}`));
  assert.ok(site.social.google.endsWith(new URL(src).searchParams.get('cid')));
  assert.ok(text.includes(`destination_place_id=${site.map.placeId}`));
});

test('the footer lists every WhatsApp number', async () => {
  const { text } = await get('/');
  for (const n of ['213560346679', '213554567819', '213661317481']) assert.ok(text.includes(`https://wa.me/${n}?`), n);
});

test('IndexNow hears about changed pages once, and only from the real domain', async () => {
  const sent = [];
  let status = 500;
  const send = async (_, { body }) => { sent.push(JSON.parse(body)); return new Response('', { status }); };
  await assert.rejects(announceChanges(db, send), /HTTP 500/);
  status = 202;
  const all = await announceChanges(db, send);
  assert.deepEqual(sent[1], sent[0]); // the refused message is sent again whole
  const map = (await get('/sitemap.xml')).text;
  assert.equal(all, map.split('<loc>').length - 1);
  assert.ok(sent[1].urlList.every((u) => map.includes(`<loc>${u}</loc>`)));
  assert.equal((await get(new URL(sent[1].keyLocation).pathname)).text, KEY);
  assert.equal(await announceChanges(db, send), 0);

  const { id, hidden, registrations, confirmed, ...data } = (await db.programs()).find((x) => x.id === 'one');
  await db.saveProgram('one', { ...data, closes: '2020-01-01T17:00' });
  await announceChanges(db, send);
  assert.deepEqual(sent.at(-1).urlList.map((u) => new URL(u).pathname).sort(), ['/', '/fr/', '/fr/programs/one', '/programs/one']);
  await db.saveProgram('one', data);

  const count = sent.length;
  const visited = createAnnouncer(db, { delay: 1, send });
  visited('x.hostingersite.com');
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(sent.length, count);
  visited(new URL(site.url).host);
  for (let i = 0; i < 100 && sent.length === count; i++) await new Promise((r) => setTimeout(r, 20));
  assert.equal(sent.length, count + 1);
  await new Promise((r) => setTimeout(r, 100));
});

test('availability, dates and CSV cells', () => {
  assert.deepEqual(availability(program, 0, '2999-02-09').dates, ['2999-02-10']);
  assert.equal(availability(program, 0, '2999-02-10').state, 'closed');
  assert.equal(availability(program, 5, '2999-01-01').state, 'full');
  assert.equal(availability(undated, 500).state, 'open');
  assert.equal(dateList(['2027-02-09', '2027-02-10'], 'fr'), '9 et 10 février 2027');
  assert.equal(dateList(['2027-02-09', '2027-02-10'], 'ar'), '9 و10 فيفري 2027');
  assert.equal(csvCell('=1+1'), `"'=1+1"`);
});

test('a restart keeps the data and does not bring deleted programs back', async () => {
  const n = (await db.list()).length;
  const again = openDb(config, [program, undated, { ...undated, id: 'extra' }]);
  assert.equal((await again.programs()).some((p) => p.id === 'extra'), false);
  assert.equal((await again.list()).length, n);
  await again.close();
});

test('a database that is down gives an error page, not a crash', async () => {
  const down = openDb({ ...login, port: 1, database: 'x' });
  const app = createApp({ db: down, adminPassword: 'x' });
  await new Promise((r) => app.listen(0, r));
  const at = `http://localhost:${app.address().port}`;
  assert.equal((await fetch(`${at}/`)).status, 500);
  assert.equal((await fetch(`${at}/style.css`)).status, 200);
  app.close();
  await down.close();
});

test('the email account comes from Gmail settings or an SMTP address', () => {
  const gmail = mailAccount({ GMAIL_USER: 'agency@gmail.com ', GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' });
  assert.equal(gmail.from, 'agency@gmail.com');
  assert.deepEqual(gmail.smtp.auth, { user: 'agency@gmail.com', pass: 'abcdefghijklmnop' });
  assert.deepEqual(mailAccount({ SMTP_URL: 'smtps://x', MAIL_FROM: 'a@b.c' }), { from: 'a@b.c', smtp: 'smtps://x' });
  assert.equal(mailAccount({ GMAIL_USER: 'agency@gmail.com' }), null);
});

test('visits are counted by source and step, and only the server counts requests', async () => {
  const before = (await db.visitsSince('2000-01-01')).facebook ?? {};
  for (const step of ['visit', 'visit', 'sent', 'bogus']) assert.equal((await post('/count', { step, source: 'facebook' })).status, 204);
  await post('/count', { step: 'visit', source: '<script>' });
  assert.equal((await post('/count', { step: 'visit' }, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await post('/register', { ...valid, program: 'undated', departure: '', source: 'facebook' })).status, 303);
  const { facebook, ...others } = await db.visitsSince('2000-01-01');
  assert.deepEqual([facebook.visit, facebook.sent], [(before.visit ?? 0) + 2, (before.sent ?? 0) + 1]);
  assert.ok(Object.keys(others).every((s) => s === 'direct'));
  assert.equal((await get('/admin/stats')).status, 401);
  const { text } = await get('/admin/stats?days=x', auth);
  assert.ok(text.includes('فيسبوك') && text.includes('?utm_source=tiktok'));
  assert.deepEqual(await db.visitsSince('2999-01-01'), {});
});

test('a program without a date asks for interest, a dated one shows its closing time', async () => {
  const undatedPage = (await get('/programs/undated')).text;
  assert.ok(undatedPage.includes('سجّل اهتمامك') && undatedPage.includes('قيد التأكيد'));
  const res = await post('/register', { ...valid, program: 'undated', departure: '' });
  const thanks = (await get(res.headers.get('location'))).text;
  assert.ok(thanks.includes('فور تأكيد موعد الطيران') && !thanks.includes('خلال ساعة'));
  const { id, ...data } = (await db.programs()).find((x) => x.id === 'one');
  await db.saveProgram('one', { ...data, closes: '2999-02-08T17:00' });
  const dated = (await get('/programs/one')).text;
  assert.ok(dated.includes('آخر أجل للتسجيل') && dated.includes('17:00') && !dated.includes('سجّل اهتمامك'));
  await db.saveProgram('one', data);
});

test('photos, reviews and terms show only once the agency adds them', async () => {
  const shown = async () => [/id="photos"/.test((await get('/')).text), /id="reviews"/.test((await get('/')).text), /id="terms"/.test((await get('/programs/one')).text)];
  const { photos, reviews, terms, showProof } = site;
  Object.assign(site, { showProof: true, photos: [], reviews: [], terms: { ar: [], fr: [] } });
  assert.deepEqual(await shown(), [false, false, false]);
  Object.assign(site, { photos: [{ file: 'a.jpg', alt: { ar: 'صورة', fr: '' } }], reviews: [{ text: '<i>نص</i>', name: 'اسم', from: 'google' }], terms: { ar: ['شرط'], fr: [] } });
  assert.deepEqual(await shown(), [true, true, true]);
  assert.ok(!(await get('/')).text.includes('<i>نص'));
  site.showProof = false;
  assert.deepEqual(await shown(), [false, false, true]);
  Object.assign(site, { photos, reviews, terms, showProof });
});

test('the 13 January trip gets its seats and closing time, unless the agency set them', () => {
  const { change } = updates.find((u) => u.step === 'january-13-seats');
  const after = (p, confirmed) => { change(p, confirmed); return [p.seats, p.closes]; };
  const trip = { id: 'january', dates: ['2027-01-13'], seats: null };
  assert.deepEqual(after({ ...trip }, 3), [13, '2027-01-12T17:30']);
  assert.equal(availability({ ...trip, seats: 13 }, 3, '2027-01-02').left, 10);
  assert.deepEqual(after({ ...trip, seats: 7, closes: '2027-01-11T12:00' }, 0), [7, '2027-01-11T12:00']);
  assert.deepEqual(after({ ...trip, id: 'january-27', dates: ['2027-01-27'] }, 0), [null, undefined]);
});
