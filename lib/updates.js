/**
 * Changes to the programs stored in the database, each applied once, in order.
 * add: the id of a program in site.json to store as well.
 * change(program) edits a copy of the stored data; it must leave alone what the agency has edited since.
 */
export const updates = [
  { step: 'december-closes', change(p) {
    if (p.id === 'december' && p.dates.join() === '2026-12-30' && !p.closes) p.closes = '2026-12-29T17:00';
  } },
  { step: 'anjum-distance', change(p) {
    for (const h of p.hotels) {
      if (h.name.ar !== 'فندق أنجم' || /\d/.test(h.place.ar)) continue;
      h.place = { ar: `250 متر، ${h.place.ar}`, fr: h.place.fr && `250 m, ${h.place.fr.replace(/^Rue/, 'rue')}` };
    }
  } },
  { step: 'add-shawwal', add: 'shawwal' },
];
