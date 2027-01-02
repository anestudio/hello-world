/**
 * Visits are counted as totals per day, source and step. Nothing about the visitor is stored,
 * which is what the privacy policy promises.
 */
export const SOURCES = ['facebook', 'instagram', 'tiktok', 'google', 'ouedkniss', 'whatsapp', 'other', 'direct'];
export const STEPS = ['visit', 'program', 'form', 'contact', 'sent'];
export const PERIODS = [7, 30, 90];

export const sourceOf = (v) => (SOURCES.includes(v) ? v : 'direct');

/** The date in Algeria, UTC+1 all year, some days ago. */
export const dayInAlgiers = (ago = 0, clock = Date.now()) => new Date(clock + 3_600_000 - ago * 86_400_000).toISOString().slice(0, 10);
