import { site, availability, appOn } from './site.js';
import { L, tr, dateList, money } from './i18n.js';

const abs = (lang, path) => `${site.url}${lang === 'fr' ? '/fr' : ''}${path}`;
const AGENCY = `${site.url}/#agency`;
export const SHARE_IMAGE = `${site.url}/share.jpg`;
const abroad = (n) => `+213${n.replace(/\s/g, '').slice(1)}`;
const prices = (p) => p.hotels.flatMap((h) => Object.values(h.prices));

export const agency = (lang) => ({
  '@type': 'TravelAgency', '@id': AGENCY, name: tr(site.name, lang), alternateName: Object.values(site.name).filter((n) => n !== tr(site.name, lang)),
  url: site.url, logo: `${site.url}/logo.png`, image: SHARE_IMAGE, description: L[lang].description,
  telephone: [...new Set([...site.whatsapp, ...site.phones])].map(abroad), email: site.email, currenciesAccepted: 'DZD',
  address: { '@type': 'PostalAddress', ...site.postal }, geo: { '@type': 'GeoCoordinates', ...site.geo },
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', ...site.hours },
  identifier: ['license', 'agrement', 'iata'].map((k) => ({ '@type': 'PropertyValue', name: L[lang][k], value: site[k] })),
  sameAs: Object.values(site.social), hasMap: site.social.google,
});

export const website = (lang) => ({ '@type': 'WebSite', '@id': `${site.url}/#website`, url: site.url, name: tr(site.name, lang), publisher: { '@id': AGENCY }, inLanguage: ['ar', 'fr'] });

export const crumbs = (lang, trail) => ({
  '@type': 'BreadcrumbList', itemListElement: [[tr(site.name, lang), '/'], ...trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(lang, path) })),
});

export const questions = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

/** a: availability() of the program. Prices are offered only while registration is open. */
export function trip(lang, p, a) {
  const all = prices(p), url = abs(lang, `/programs/${p.id}`);
  return {
    '@type': 'TouristTrip', '@id': url, url, name: tr(p.name, lang), description: tr(p.summary, lang), image: SHARE_IMAGE, provider: { '@id': AGENCY },
    ...(p.itinerary.length && { itinerary: { '@type': 'ItemList', itemListElement: p.itinerary.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: tr(d.title, lang) })) } }),
    ...(a.dates.length && { subTrip: a.dates.map((d) => ({ '@type': 'TouristTrip', name: `${tr(p.name, lang)}: ${dateList([d], lang)}`, departureTime: d })) }),
    ...(a.state === 'open' && { offers: { '@type': 'AggregateOffer', priceCurrency: 'DZD', lowPrice: Math.min(...all), highPrice: Math.max(...all), offerCount: all.length, availability: 'https://schema.org/InStock', url } }),
  };
}

export const visaService = (lang, v) => ({
  '@type': 'Service', '@id': abs(lang, `/visas/${v.id}`), url: abs(lang, `/visas/${v.id}`), name: tr(v.name, lang), description: tr(v.summary, lang), serviceType: 'Visa', areaServed: 'DZ', provider: { '@id': AGENCY },
});

/** "<" is escaped, so stored text cannot close the script element. */
export const jsonLd = (items) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': items }).replaceAll('<', '\\u003c')}</script>`;

export function programTitle(lang, p, a) {
  const t = L[lang].seo;
  return a.state === 'open' ? t.program(tr(p.name, lang), money(Math.min(...prices(p)), lang, site.currency)) : t.closed(tr(p.name, lang));
}
export const programDescription = (lang, p, a) => [tr(p.summary, lang), a.dates.length && L[lang].seo.dates(dateList(a.dates, lang)), L[lang].seo.agency].filter(Boolean).join(' ');

/** A plain summary for AI assistants, always built from the current programs. */
export function llmsText(programs, visas) {
  const line = (s) => s.replace(/\s+/g, ' ').trim();
  const open = programs.map((p) => [p, availability(p, p.confirmed)]).filter(([, a]) => a.state === 'open');
  return `# ${site.name.fr} | ${site.name.ar}

> Agence de voyages algérienne privée à Birtouta (Alger), spécialisée dans la Omra au départ d'Alger, avec un service de visas. وكالة أسفار جزائرية خاصة في بئر توتة، تنظم رحلات العمرة من الجزائر وتحضر ملفات التأشيرة.

- Licence Omra : ${site.license} ; agrément : ${site.agrement} ; IATA : ${site.iata}
- Adresse : ${site.address}
- Téléphone : ${site.phones.map(abroad).join(', ')} ; WhatsApp : ${site.whatsapp.map(abroad).join(', ')} ; e-mail : ${site.email}
- Prix en dinars algériens (DZD), par personne. L'inscription en ligne est une demande : l'agence confirme les places, et aucun paiement ne se fait sur le site.

## Programmes Omra | برامج العمرة

${open.map(([p, a]) => `- [${line(tr(p.name, 'fr'))} | ${line(p.name.ar)}](${abs('fr', `/programs/${p.id}`)}): ${a.dates.length ? `départ ${dateList(a.dates, 'fr')}` : 'date à confirmer'} ; ${p.hotels.map((h) => `${line(tr(h.name, 'fr'))}${h.place.fr ? ` (${line(h.place.fr)})` : ''} dès ${Math.min(...Object.values(h.prices))} DZD`).join(' ; ')}`).join('\n') || '- Aucun programme ouvert actuellement.'}

## Visas | التأشيرات

${visas.map((v) => `- [${line(tr(v.name, 'fr'))} | ${line(v.name.ar)}](${abs('fr', `/visas/${v.id}`)}): ${line(tr(v.summary, 'fr'))}`).join('\n')}

## Pages

- [العربية](${site.url}/)
- [Français](${site.url}/fr/)
`;
}

/** [path, content] of every page offered to search engines; content changes when the page does. */
export function indexedPages(programs, visas) {
  const open = programs.filter((p) => !p.hidden).map(({ registrations, confirmed, ...p }) => [p, availability(p, confirmed)]).filter(([, a]) => a.state !== 'closed')
    .map(([p, a]) => [`/programs/${p.id}`, [p, a.state, a.dates]]);
  const shown = visas.filter((v) => !v.hidden).map(({ requests, ...v }) => [`/visas/${v.id}`, v]);
  return [['/', [open, shown]], ...open, ['/visas', shown], ...(appOn ? [['/guide', '']] : []), ['/privacy', ''], ...shown];
}
