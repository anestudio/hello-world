import { readFileSync } from 'node:fs';

export const site = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8'));

/** The installable app stays off the site until the agency launches it: "app": true in site.json, or APP=on and APP=off to override it. */
export const appOn = process.env.APP ? process.env.APP === 'on' : site.app;

export const ROOMS = ['quint', 'quad', 'triple', 'double'];
export const MEALS = ['none', 'breakfast', 'iftar_or_suhoor', 'half_board', 'full_board'];
export const PASSPORT = ['valid', 'renewing', 'none'];
export const STATUS = { new: 'جديد', contacted: 'تم الاتصال', confirmed: 'مؤكد', cancelled: 'ملغى' };
export const MAX_PEOPLE = 20;

export const westernDigits = (s) => s
  .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
  .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0);

const today = () => new Date().toISOString().slice(0, 10);

/** closes is a time in Algeria (UTC+1 all year), like "2026-12-29T17:00". */
const ended = ({ closes }, clock) => !!closes && clock >= Date.parse(`${closes}:00+01:00`);

/**
 * open | full | closed. dates holds the departures still ahead; a program with
 * no date at all stays open. left is null when the agency set no seat limit.
 */
export function availability(program, confirmedPeople, now = today(), clock = Date.now()) {
  const dates = program.dates.filter((d) => d > now);
  const left = program.seats ? Math.max(0, program.seats - confirmedPeople) : null;
  return { dates, left, state: (program.dates.length && !dates.length) || ended(program, clock) ? 'closed' : left === 0 ? 'full' : 'open' };
}
