import { ROOMS, MEALS, westernDigits } from './site.js';

export const MAX_DATES = 6;
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);
const PAIRS = { name: 200, summary: 400, route: 200, madinah: 200 };

/** Flat form values for an existing program; hotels and itinerary stay as lists of flat rows. */
export function toForm(p) {
  const values = { dates: p.dates, closes: p.closes ?? '', days: p.days ?? '', seats: p.seats ?? '', direct: p.direct ? 'yes' : '' };
  for (const k of Object.keys(PAIRS)) for (const l of ['ar', 'fr']) values[`${k}_${l}`] = p[k][l];
  for (const k of ['included', 'excluded']) for (const l of ['ar', 'fr']) values[`${k}_${l}`] = p[k][l].join('\n');
  values.hotels = p.hotels.map((h) => ({ name_ar: h.name.ar, name_fr: h.name.fr, place_ar: h.place.ar, place_fr: h.place.fr, meals: h.meals, ...h.prices }));
  values.itinerary = p.itinerary.map((d) => ({ title_ar: d.title.ar, title_fr: d.title.fr, text_ar: d.text.ar, text_fr: d.text.fr }));
  return values;
}

/** Returns { values, errors, program }. program is set only when there are no errors. */
export function parseProgram(form) {
  const clean = (v, max) => String(v ?? '').replaceAll('\r', '').trim().slice(0, max);
  // Accepts "185 000", "185,000", "185.000" and Arabic digits.
  const digits = (v) => westernDigits(clean(v, 30)).replace(/[\s,.٬،]/g, '');
  const rows = (prefix, keys, max) => {
    const columns = keys.map((k) => form.getAll(`${prefix}_${k}`));
    return columns[0].slice(0, 60).map((_, i) => Object.fromEntries(keys.map((k, c) => [k, clean(columns[c][i], max)])));
  };
  const values = {}, errors = {}, pair = {};
  for (const [k, max] of Object.entries(PAIRS)) {
    pair[k] = { ar: clean(form.get(`${k}_ar`), max), fr: clean(form.get(`${k}_fr`), max) };
    values[`${k}_ar`] = pair[k].ar;
    values[`${k}_fr`] = pair[k].fr;
  }
  for (const k of ['included', 'excluded']) {
    for (const l of ['ar', 'fr']) values[`${k}_${l}`] = clean(form.get(`${k}_${l}`), 4000);
    pair[k] = { ar: lines(values[`${k}_ar`]), fr: lines(values[`${k}_fr`]) };
  }
  for (const k of ['name_ar', 'summary_ar', 'route_ar']) if (!values[k]) errors[k] = 'هذه الخانة مطلوبة';

  values.direct = form.get('direct') === 'yes' ? 'yes' : '';
  values.dates = form.getAll('dates').map((d) => clean(d, 10)).filter(Boolean).slice(0, MAX_DATES);
  if (!values.dates.every(isDate)) errors.dates = 'أحد التواريخ غير صحيح';
  values.closes = clean(form.get('closes'), 16);
  if (values.closes && !(isDate(values.closes.slice(0, 10)) && /^T([01]\d|2[0-3]):[0-5]\d$/.test(values.closes.slice(10)))) errors.closes = 'أدخل اليوم والساعة، أو اترك الخانة فارغة';
  for (const [k, max] of [['days', 90], ['seats', 1000]]) {
    values[k] = digits(form.get(k));
    if (values[k] && (!/^\d+$/.test(values[k]) || +values[k] < 1 || +values[k] > max)) errors[k] = `أدخل عدداً بين 1 و${max}، أو اترك الخانة فارغة`;
  }

  values.hotels = rows('h', ['name_ar', 'name_fr', 'place_ar', 'place_fr', 'meals', ...ROOMS], 200)
    .map((h) => { for (const r of ROOMS) h[r] = digits(h[r]); return h; })
    .filter(({ meals, ...h }) => Object.values(h).some(Boolean));
  const names = values.hotels.map((h) => h.name_ar);
  if (!names.length) errors.hotels = 'أضف فندقاً واحداً على الأقل';
  else if (names.some((n) => !n)) errors.hotels = 'اكتب اسم كل فندق بالعربية';
  else if (new Set(names).size < names.length) errors.hotels = 'اسم الفندق مكرر';
  for (const h of values.hotels) {
    if (h.meals && !MEALS.includes(h.meals)) h.meals = '';
    const prices = ROOMS.map((r) => h[r]).filter(Boolean);
    if (!errors.hotels && !prices.length) errors.hotels = `أدخل سعر غرفة واحدة على الأقل في ${h.name_ar}`;
    if (!errors.hotels && !prices.every((v) => /^\d+$/.test(v) && +v > 0 && +v < 1e9)) errors.hotels = `أحد الأسعار غير صحيح في ${h.name_ar}`;
  }

  values.itinerary = rows('s', ['title_ar', 'title_fr', 'text_ar', 'text_fr'], 1500).filter((d) => Object.values(d).some(Boolean));
  if (values.itinerary.some((d) => !d.title_ar)) errors.itinerary = 'اكتب عنوان كل مرحلة بالعربية، أو أفرغ خاناتها لحذفها';

  const program = Object.keys(errors).length ? null : {
    ...pair, direct: values.direct === 'yes', dates: [...new Set(values.dates)].sort(), ...(values.closes && { closes: values.closes }),
    days: values.days ? +values.days : null, seats: values.seats ? +values.seats : null,
    hotels: values.hotels.map((h) => ({
      name: { ar: h.name_ar, fr: h.name_fr }, place: { ar: h.place_ar, fr: h.place_fr }, meals: h.meals,
      prices: Object.fromEntries(ROOMS.filter((r) => h[r]).map((r) => [r, +h[r]])),
    })),
    itinerary: values.itinerary.map((d) => ({ title: { ar: d.title_ar, fr: d.title_fr }, text: { ar: d.text_ar, fr: d.text_fr } })),
  };
  return { values, errors, program };
}
