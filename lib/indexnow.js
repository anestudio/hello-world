import { createHash } from 'node:crypto';
import { site } from './site.js';
import { indexedPages } from './seo.js';

// Not a secret: IndexNow (Bing and others) reads it on the site to check that the site sent the message.
export const KEY = '9aa11cde76bdf622c478ec3125af2ac4';
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const HOST = new URL(site.url).host;
const hash = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');

/** Tells IndexNow which pages were added, changed or closed since the last message it accepted. */
export async function announceChanges(db, send = fetch) {
  const now = new Map(indexedPages(await db.programs(), await db.visas()).flatMap(([path, content]) => ['', '/fr'].map((l) => [site.url + l + path, hash(content)])));
  const before = await db.announced();
  const urls = [...new Set([...now.keys(), ...before.keys()])].filter((u) => now.get(u) !== before.get(u));
  if (!urls.length) return 0;
  const r = await send(ENDPOINT, {
    method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${site.url}/${KEY}.txt`, urlList: urls }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  await db.setAnnounced(urls.map((u) => [u, now.get(u)]));
  console.log(`IndexNow accepted ${urls.length} pages (HTTP ${r.status})`);
  return urls.length;
}

/**
 * Call with the Host of each request. A visit to the real domain starts a check a little later, so several
 * edits go out as one message; the copy on the free address and test servers never send anything.
 */
export function createAnnouncer(db, { delay = 2 * 60 * 1000, send } = {}) {
  let timer;
  return (host) => {
    if (host !== HOST || timer) return;
    timer = setTimeout(() => {
      announceChanges(db, send).catch((e) => console.error('IndexNow message not sent:', e.message)).finally(() => { timer = undefined; });
    }, delay);
    timer.unref();
  };
}
