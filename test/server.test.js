import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';
import { openDb } from '../lib/db.js';
import { site, availability } from '../lib/site.js';
import { csvCell } from '../lib/registration.js';

// Far-future dates keep these tests independent of the real schedule.
site.programs.forEach((p) => { p.start = '2999-01-01'; p.end = '2999-01-10'; });
const [program] = site.programs;
const db = openDb(':memory:');
const server = createApp({ db, adminPassword: 'سر-secret' });
let base;
before(() => new Promise((r) => server.listen(0, () => { base = `http://localhost:${server.address().port}`; r(); })));
after(() => { server.close(); db.close(); });

const valid = { program: program.id, room: 'double', people: '٢', name: 'معتمر تجريبي', phone: '0500 00 00 00', city: 'مدينة', passport: 'valid', notes: '<script>x</script>', consent: 'yes' };
const post = (path, data, headers = {}) => fetch(base + path, { method: 'POST', body: new URLSearchParams(data), redirect: 'manual', headers });
const auth = { Authorization: `Basic ${Buffer.from('admin:سر-secret').toString('base64')}` };

test('public pages respond', async () => {
  for (const p of ['/', '/register', '/style.css', ...site.programs.map((x) => `/programs/${x.id}`)]) assert.equal((await fetch(base + p)).status, 200, p);
  assert.equal((await fetch(`${base}/programs/none`)).status, 404);
  assert.equal((await fetch(`${base}/..%2fserver.js`)).status, 404);
});

test('a valid registration is stored, priced by the server, and escaped in admin', async () => {
  const res = await post('/register', { ...valid, total: '1' });
  assert.equal(res.status, 303);
  const [row] = db.list();
  assert.equal(res.headers.get('location'), `/thanks?ref=${row.ref}`);
  assert.equal(row.people, 2);
  assert.equal(row.phone, '0500000000');
  assert.equal(row.total, program.prices.double * 2);
  const html = await (await fetch(`${base}/admin`, { headers: auth })).text();
  assert.ok(html.includes('معتمر تجريبي') && !html.includes('<script>x'));
});

test('invalid and bot submissions are not stored', async () => {
  const n = db.list().length;
  for (const bad of [{ phone: '12' }, { people: '0' }, { people: '21' }, { room: 'constructor' }, { program: 'x' }, { consent: '' }, { name: '' }]) {
    assert.equal((await post('/register', { ...valid, ...bad })).status, 422, JSON.stringify(bad));
  }
  await post('/register', { ...valid, website: 'spam' });
  assert.equal((await post('/register', valid, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await post('/register', { notes: 'x'.repeat(40000) })).status, 413);
  assert.equal(db.list().length, n);
});

test('admin needs the password', async () => {
  for (const p of ['/admin', '/admin/export.csv']) assert.equal((await fetch(base + p)).status, 401);
  assert.equal((await post('/admin/status', { id: 1, status: 'confirmed' })).status, 401);
  assert.equal((await fetch(`${base}/admin/export.csv`, { headers: auth })).status, 200);
});

test('confirming registrations uses up seats', async () => {
  const { id } = db.list()[0];
  assert.equal((await post('/admin/status', { id, status: 'bogus' }, auth)).status, 400);
  assert.equal((await post('/admin/status', { id, status: 'confirmed' }, auth)).status, 303);
  assert.equal(availability(program, db.confirmedPeople(program.id)).left, program.seats - 2);
  const seats = program.seats;
  program.seats = 2;
  assert.equal((await post('/register', valid)).status, 422);
  program.seats = seats;
});

test('departed programs close; CSV cells are safe', () => {
  assert.equal(availability(program, 0, '2999-01-01').state, 'closed');
  assert.equal(csvCell('=1+1'), `"'=1+1"`);
});
