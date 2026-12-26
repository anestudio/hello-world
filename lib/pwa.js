import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { site } from './site.js';
import { L } from './i18n.js';

const source = readFileSync(new URL('service-worker.js', import.meta.url), 'utf8');
const icons = (name) => [192, 512].flatMap((s) => ['any', 'maskable'].map((purpose) => ({ src: `/icons/${name}-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose })));
const look = { display: 'standalone', background_color: '#ffffff', theme_color: '#0e5f59' };

export const appManifest = (lang) => JSON.stringify({
  id: '/', start_url: lang === 'fr' ? '/fr' : '/', scope: '/', lang, dir: L[lang].dir,
  name: site.name[lang], short_name: site.name[lang], description: L[lang].description, ...look, icons: icons('app'),
});
export const adminManifest = JSON.stringify({
  id: '/admin', start_url: '/admin', scope: '/admin', lang: 'ar', dir: 'rtl', name: `إدارة ${site.name.ar}`, short_name: 'إدارة عداش', ...look, icons: icons('admin'),
});

/** What the app keeps on the phone: the guide in both languages and the files it needs. */
export function serviceWorker(assets, pages) {
  const files = [...assets.keys()].filter((p) => /^\/((style\.css|app\.js|logo\.png|favicon\.png)|fonts\/.*\.woff2)$/.test(p));
  const hash = createHash('sha256').update(source);
  for (const f of files) hash.update(assets.get(f).body);
  for (const html of Object.values(pages)) hash.update(html);
  return source.replace('__CACHE__', `guide-${hash.digest('hex').slice(0, 12)}`).replace('__FILES__', JSON.stringify([...Object.keys(pages), ...files]));
}

/** Lets the Play Store app open the site without an address bar. Google Play signs with its own key, so its fingerprint goes here too. */
export const assetLinks = JSON.stringify([{
  relation: ['delegate_permission/common.handle_all_urls'],
  target: { namespace: 'android_app', package_name: site.android.package, sha256_cert_fingerprints: site.android.fingerprints },
}]);
