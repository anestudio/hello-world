import { MAX_PEOPLE, westernDigits } from './site.js';
import { L } from './i18n.js';

const PAIRS = { name: 200, summary: 400, stay: 200, delay: 200, note: 800 };
const clean = (v, max) => String(v ?? '').replaceAll('\r', '').trim().slice(0, max);
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);

export function visaToForm(v) {
  const values = { price: v.price ?? '' };
  for (const l of ['ar', 'fr']) {
    for (const k of Object.keys(PAIRS)) values[`${k}_${l}`] = v[k][l];
    values[`documents_${l}`] = v.documents[l].join('\n');
  }
  return values;
}

/** Returns { values, errors, visa }. visa is set only when there are no errors. price null means "contact us". */
export function parseVisa(form) {
  const values = {}, errors = {}, visa = {};
  for (const [k, max] of Object.entries(PAIRS)) {
    visa[k] = { ar: clean(form.get(`${k}_ar`), max), fr: clean(form.get(`${k}_fr`), max) };
    values[`${k}_ar`] = visa[k].ar;
    values[`${k}_fr`] = visa[k].fr;
  }
  for (const l of ['ar', 'fr']) values[`documents_${l}`] = clean(form.get(`documents_${l}`), 4000);
  visa.documents = { ar: lines(values.documents_ar), fr: lines(values.documents_fr) };
  values.price = westernDigits(clean(form.get('price'), 30)).replace(/[\s,.٬،]/g, '');
  visa.price = values.price ? Number(values.price) : null;
  for (const k of ['name_ar', 'summary_ar']) if (!values[k]) errors[k] = 'هذه الخانة مطلوبة';
  if (values.price && !(/^\d+$/.test(values.price) && visa.price > 0 && visa.price < 1e9)) errors.price = 'السعر غير صحيح';
  return { values, errors, visa: Object.keys(errors).length ? null : visa };
}

/** Returns { values, errors, record }; record only without errors. */
export function validateVisaRequest(form, visa, lang, today = new Date().toISOString().slice(0, 10)) {
  const E = L[lang].errors;
  const values = {
    people: westernDigits(clean(form.get('people'), 5)), travel_date: clean(form.get('travel_date'), 10), name: clean(form.get('name'), 100),
    phone: westernDigits(clean(form.get('phone'), 30)), city: clean(form.get('city'), 80), notes: clean(form.get('notes'), 1000), consent: clean(form.get('consent'), 5),
  };
  const errors = {};
  const people = /^\d+$/.test(values.people) ? Number(values.people) : 0;
  const phone = values.phone.replace(/[\s().-]/g, '');
  const date = values.travel_date;
  if (people < 1 || people > MAX_PEOPLE) errors.people = E.people(MAX_PEOPLE);
  if (date && !(/^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date) && date >= today)) errors.travel_date = L[lang].visa.dateError;
  if (values.name.length < 3) errors.name = E.name;
  if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = E.phone;
  if (!values.city) errors.city = E.city;
  if (values.consent !== 'yes') errors.consent = E.consent;
  const record = Object.keys(errors).length ? null : { visa: visa.id, visa_name: visa.name.ar, ...values, phone, people, lang };
  return { values, errors, record };
}
