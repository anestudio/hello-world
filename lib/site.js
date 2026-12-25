import { readFileSync } from 'node:fs';

export const site = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));

export const ROOMS = { quad: 'غرفة رباعية', triple: 'غرفة ثلاثية', double: 'غرفة ثنائية' };
export const PASSPORT = { valid: 'صالح لأكثر من 6 أشهر', renewing: 'في طور التجديد', none: 'ليس لدي جواز بعد' };
export const STATUS = { new: 'جديد', contacted: 'تم الاتصال', confirmed: 'مؤكد', cancelled: 'ملغى' };
export const MAX_PEOPLE = 20;

export const westernDigits = (s) => s
  .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
  .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0);
const today = () => new Date().toISOString().slice(0, 10);

/** open | full | closed (departure date reached) */
export function availability(program, confirmedPeople, now = today()) {
  const left = Math.max(0, program.seats - confirmedPeople);
  return { left, state: program.start <= now ? 'closed' : left === 0 ? 'full' : 'open' };
}
