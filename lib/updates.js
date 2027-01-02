/**
 * Changes to the programs stored in the database, each applied once, in order.
 * confirmed: people in the program's confirmed registrations, which count against its seats.
 * add: the id of a program in site.json to store as well.
 * change(program, confirmed) edits a copy of the stored data; it must leave alone what the agency has edited since.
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
  { step: 'january-shaaban', change(p) {
    const day = { january: 13, 'january-27': 27 }[p.id];
    if (!day) return;
    const text = [['name', 'ar', `عمرة ${day} جانفي`, `عمرة شعبان ${day} جانفي`], ['name', 'fr', `Omra du ${day} janvier`, `Omra Chaabane du ${day} janvier`],
      ['summary', 'ar', `رحلة مباشرة يوم ${day} جانفي`, `رحلة مباشرة في شعبان، يوم ${day} جانفي`], ['summary', 'fr', `Vol direct le ${day} janvier`, `Vol direct en Chaabane, le ${day} janvier`]];
    for (const [k, lang, from, to] of text) if (p[k][lang].startsWith(from)) p[k] = { ...p[k], [lang]: p[k][lang].replace(from, to) };
  } },
  // The agency said on 2 January that 10 seats were left, and that registration ends on the 12th; 17:30 is its closing time.
  { step: 'january-13-seats', change(p, confirmed) {
    if (p.id !== 'january' || p.dates.join() !== '2027-01-13') return;
    p.seats ??= 10 + confirmed;
    p.closes ||= '2027-01-12T17:30';
  } },
];
