import test from 'node:test';
import assert from 'node:assert/strict';

process.env.APP = 'off';
const { createApp } = await import('../lib/app.js');

test('nothing of the app shows while it is off', async (t) => {
  const db = { programs: async () => [], visas: async () => [], list: async () => [], hotelPhotos: async () => new Map() };
  const server = createApp({ db, adminPassword: 'x' }).listen(0);
  t.after(() => { server.close(); server.closeAllConnections(); });
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = (p, headers = {}) => fetch(base + p, { redirect: 'manual', headers });
  const auth = { Authorization: `Basic ${Buffer.from('a:x').toString('base64')}` };
  for (const p of ['/', '/fr', '/visas', '/admin']) {
    const r = await get(p, auth);
    assert.equal(r.status, 200, p);
    assert.doesNotMatch(await r.text(), /id="install"|class="tabs"|rel="manifest"|href="[^"]*\/guide"/, p);
  }
  for (const p of ['/app.webmanifest', '/fr/app.webmanifest', '/admin.webmanifest', '/sw.js']) assert.equal((await get(p)).status, 404, p);
  assert.equal((await get('/fr/guide')).headers.get('location'), '/fr/#rites');
  assert.ok(!(await (await get('/sitemap.xml')).text()).includes('/guide'));
});
