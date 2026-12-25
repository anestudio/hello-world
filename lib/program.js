import { ROOMS, westernDigits } from './site.js';

const CITIES = ['makkah', 'madinah'];
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);

/** Flat form values for an existing program. */
export function toForm(p) {
  const values = {
    name: p.name, summary: p.summary, suits: p.suits, start: p.start, end: p.end, seats: p.seats, flight: p.flight, meals: p.meals,
    included: p.included.join('\n'), excluded: p.excluded.join('\n'), itinerary: p.itinerary,
  };
  for (const c of CITIES) Object.assign(values, { [`${c}_nights`]: p.nights[c] ?? 0, [`${c}_hotel`]: p.hotels[c]?.name ?? '', [`${c}_distance`]: p.hotels[c]?.distance ?? '' });
  for (const r of Object.keys(ROOMS)) values[`price_${r}`] = p.prices[r] ?? '';
  return values;
}

/** Returns { values, errors, program }. program is set only when there are no errors. */
export function parseProgram(form) {
  const text = (k, max = 200) => String(form.get(k) ?? '').replaceAll('\r', '').trim().slice(0, max);
  // Accepts "185 000", "185,000", "185.000" and Arabic digits.
  const number = (k) => westernDigits(text(k, 30)).replace(/[\s,.٬،]/g, '');
  const values = {}, errors = {};
  for (const k of ['name', 'suits', 'start', 'end', 'flight', 'meals', 'makkah_hotel', 'makkah_distance', 'madinah_hotel', 'madinah_distance']) values[k] = text(k);
  values.summary = text('summary', 400);
  for (const k of ['included', 'excluded']) values[k] = text(k, 4000);
  const [dayDays, dayTitles, dayTexts] = ['day_days', 'day_title', 'day_text'].map((k) => form.getAll(k));
  values.itinerary = dayTitles.slice(0, 60).map((title, i) => ({
    days: String(dayDays[i] ?? '').trim().slice(0, 60), title: title.trim().slice(0, 150), text: String(dayTexts[i] ?? '').trim().slice(0, 1500),
  })).filter((d) => d.days || d.title || d.text);

  const integer = (k, min, max, message) => {
    values[k] = number(k);
    const n = Number(values[k]);
    if (!/^\d+$/.test(values[k]) || n < min || n > max) errors[k] = message;
    return n;
  };
  const seats = integer('seats', 1, 1000, 'أدخل عدداً بين 1 و1000');
  const nights = { makkah: integer('makkah_nights', 1, 90, 'أدخل عدد الليالي'), madinah: integer('madinah_nights', 0, 90, 'أدخل عدد الليالي، أو 0') };
  const prices = {};
  for (const r of Object.keys(ROOMS)) {
    const k = `price_${r}`;
    if (number(k)) prices[r] = integer(k, 1, 1e9, 'أدخل سعراً صحيحاً');
    else values[k] = '';
  }
  if (!Object.keys(prices).length) errors[`price_${Object.keys(ROOMS)[0]}`] = 'أدخل سعر غرفة واحدة على الأقل';

  for (const k of ['name', 'summary', 'flight', 'meals', 'makkah_hotel', 'makkah_distance']) if (!values[k]) errors[k] = 'هذه الخانة مطلوبة';
  if (nights.madinah > 0 && !values.madinah_hotel) errors.madinah_hotel = 'أدخل فندق المدينة، أو اجعل الليالي 0';
  if (!isDate(values.start)) errors.start = 'أدخل تاريخ الذهاب';
  if (!isDate(values.end)) errors.end = 'أدخل تاريخ العودة';
  else if (!errors.start && values.end <= values.start) errors.end = 'تاريخ العودة يجب أن يكون بعد الذهاب';
  if (!errors.start && !errors.end && !errors.makkah_nights && !errors.madinah_nights) {
    const max = Math.round((Date.parse(values.end) - Date.parse(values.start)) / 864e5);
    if (nights.makkah + nights.madinah > max) errors.makkah_nights = `مجموع ليالي مكة والمدينة أكثر من مدة الرحلة (${max})`;
  }
  if (values.itinerary.some((d) => !d.days || !d.title)) errors.itinerary = 'اكتب اليوم والعنوان في كل مرحلة، أو أفرغ خاناتها لحذفها';

  const hotels = { makkah: { name: values.makkah_hotel, distance: values.makkah_distance } };
  if (nights.madinah > 0) hotels.madinah = { name: values.madinah_hotel, distance: values.madinah_distance };
  const program = Object.keys(errors).length ? null : {
    name: values.name, summary: values.summary, suits: values.suits, start: values.start, end: values.end, seats, nights, hotels,
    flight: values.flight, meals: values.meals, prices, included: lines(values.included), excluded: lines(values.excluded), itinerary: values.itinerary,
  };
  return { values, errors, program };
}
