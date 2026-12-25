import { ROOMS, PASSPORT, MAX_PEOPLE, findProgram, availability } from './site.js';

const westernDigits = (s) => s
  .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
  .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0);

/** Returns { values, errors, record }. record is set only when there are no errors. */
export function validate(form, confirmedPeople) {
  const text = (k, max) => String(form.get(k) ?? '').trim().slice(0, max);
  const values = {
    program: text('program', 60), room: text('room', 20), people: westernDigits(text('people', 5)),
    name: text('name', 100), phone: westernDigits(text('phone', 30)), city: text('city', 80),
    passport: text('passport', 20), notes: text('notes', 1000), consent: text('consent', 5),
  };
  const errors = {};
  const program = findProgram(values.program);
  const people = /^\d+$/.test(values.people) ? Number(values.people) : 0;
  const phone = values.phone.replace(/[\s().-]/g, '');

  if (people < 1 || people > MAX_PEOPLE) errors.people = `أدخل عدداً بين 1 و${MAX_PEOPLE}`;
  if (!program) errors.program = 'اختر البرنامج';
  else {
    const { state, left } = availability(program, confirmedPeople(program.id));
    if (state === 'closed') errors.program = 'انتهى التسجيل في هذا البرنامج، اختر برنامجاً آخر';
    else if (state === 'full') errors.program = 'اكتملت مقاعد هذا البرنامج، اختر برنامجاً آخر';
    else if (people > left && !errors.people) errors.people = `عدد المقاعد المتبقية: ${left}`;
  }
  if (!Object.hasOwn(ROOMS, values.room)) errors.room = 'اختر نوع الغرفة';
  if (values.name.length < 3) errors.name = 'أدخل الاسم الكامل';
  if (!/^\+?\d{9,15}$/.test(phone)) errors.phone = 'أدخل رقم هاتف صحيحاً';
  if (!values.city) errors.city = 'أدخل المدينة';
  if (!Object.hasOwn(PASSPORT, values.passport)) errors.passport = 'اختر حالة الجواز';
  if (values.consent !== 'yes') errors.consent = 'نحتاج موافقتك حتى نتصل بك';

  const record = Object.keys(errors).length ? null
    : { ...values, phone, people, total: program.prices[values.room] * people };
  return { values, errors, record };
}

/** CSV cell, protected against spreadsheet formula injection. */
export function csvCell(v) {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
}
