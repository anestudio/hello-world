import { ROOMS, MAX_PEOPLE, westernDigits } from './site.js';

export const MAX_PHOTOS = 8;
/** The admin page shrinks photos in the browser first, so a larger file means that step did not run. */
export const MAX_PHOTO = 2 * 1024 * 1024;

/** The agency writes the distance to the Haram in the hotel's place: "700 متر، شارع أجياد". */
export const metres = (h) => Number(/([\d.,]+)\s*متر/.exec(westernDigits(h.place.ar))?.[1].replace(/[.,]/g, '')) || null;

const query = (h) => `${h.name.ar} مكة المكرمة`;
export const mapUrl = (h) => `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: query(h) })}`;
export const walkUrl = (h) => `https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', origin: query(h), destination: 'المسجد الحرام، مكة المكرمة', travelmode: 'walking' })}`;

/** Each hotel once, nearest first, with the programs that use it. */
export function catalogue(programs) {
  const all = new Map();
  for (const p of programs) {
    for (const h of p.hotels) {
      const entry = all.get(h.name.ar) ?? { hotel: h, stays: [] };
      entry.stays.push({ program: p, prices: h.prices });
      all.set(h.name.ar, entry);
    }
  }
  return [...all.values()].sort((a, b) => (metres(a.hotel) ?? 1e9) - (metres(b.hotel) ?? 1e9));
}

export const DISTANCES = [300, 500, 600, 700, 800];
export const SORTS = ['price', 'near', 'date'];

/** programs: open ones, as { program, dates }. Unknown filter values are ignored. */
export function search(programs, params) {
  const number = (k, max) => { const n = Number(westernDigits(params.get(k) ?? '').replace(/[\s,.٬،]/g, '')); return Number.isInteger(n) && n > 0 && n <= max ? n : null; };
  const pick = (k, list) => (list.includes(params.get(k)) ? params.get(k) : '');
  const months = [...new Set(programs.flatMap(({ dates }) => dates.map((d) => d.slice(0, 7))))].sort();
  const f = { month: pick('month', months), room: pick('room', ROOMS), people: number('people', MAX_PEOPLE) ?? 1, max: number('max', 1e9), distance: number('distance', 1e5), sort: pick('sort', SORTS) || 'price' };
  const offers = [];
  for (const { program, dates } of programs) {
    const left = f.month ? dates.filter((d) => d.startsWith(f.month)) : dates;
    if (f.month && !left.length) continue;
    for (const hotel of program.hotels) {
      const room = f.room || ROOMS.filter((r) => hotel.prices[r]).sort((a, b) => hotel.prices[a] - hotel.prices[b])[0];
      const price = hotel.prices[room], far = metres(hotel);
      if (!price || (f.max && price > f.max) || (f.distance && !(far && far <= f.distance))) continue;
      offers.push({ program, dates: left, hotel, room, price, metres: far });
    }
  }
  const by = { price: (o) => o.price, near: (o) => o.metres ?? 1e9, date: (o) => (o.dates[0] ? Date.parse(o.dates[0]) : 1e15) }[f.sort];
  return { filters: f, months, offers: offers.sort((a, b) => by(a) - by(b) || a.price - b.price) };
}
