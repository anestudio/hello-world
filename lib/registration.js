import { ROOMS, PASSPORT, MAX_PEOPLE, westernDigits } from './site.js';
import { L } from './i18n.js';

/** program is open (see availability). Returns { values, errors, record }; record only without errors. */
export function validate(form, program, { dates, left }, lang) {
  const text = (k, max) => String(form.get(k) ?? '').trim().slice(0, max);
  const E = L[lang].errors;
  const values = {
    program: program.id, departure: text('departure', 10), hotel: text('hotel', 200), room: text('room', 20), people: westernDigits(text('people', 5)),
    name: text('name', 100), phone: westernDigits(text('phone', 30)), city: text('city', 80),
    passport: text('passport', 20), notes: text('notes', 1000), consent: text('consent', 5),
  };
  if (dates.length === 1 && !values.departure) [values.departure] = dates;
  const errors = {};
  const people = /^\d+$/.test(values.people) ? Number(values.people) : 0;
  const phone = values.phone.replace(/[\s().-]/g, '');
  const hotel = program.hotels.find((h) => h.name.ar === values.hotel);

  if (dates.length ? !dates.includes(values.departure) : values.departure) errors.departure = E.departure;
  if (!hotel) errors.hotel = E.hotel;
  if (!ROOMS.includes(values.room)) errors.room = E.room;
  else if (hotel && !hotel.prices[values.room]) errors.room = E.roomMissing;
  if (people < 1 || people > MAX_PEOPLE) errors.people = E.people(MAX_PEOPLE);
  else if (left !== null && people > left) errors.people = E.left(left);
  if (values.name.length < 3) errors.name = E.name;
  if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = E.phone;
  if (!values.city) errors.city = E.city;
  if (!PASSPORT.includes(values.passport)) errors.passport = E.passport;
  if (values.consent !== 'yes') errors.consent = E.consent;

  const record = Object.keys(errors).length ? null : { ...values, phone, people, lang, total: hotel.prices[values.room] * people };
  return { values, errors, record };
}

/** CSV cell, protected against spreadsheet formula injection. */
export function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
}
