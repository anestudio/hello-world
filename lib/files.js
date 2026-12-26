export const MAX_FILES = 8;
export const MAX_FILE = 8 * 1024 * 1024;
export const MAX_UPLOAD = 30 * 1024 * 1024;
/** Uploads stop here, so documents can never fill the database that registrations need. */
export const MAX_STORED = 600 * 1024 * 1024;
export const KEEP_DAYS = 90;

/** The type comes from the content, never from the name or the browser. */
function typeOf(b) {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  return null;
}
export const EXTENSION = { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf' };

/** Returns { files, error }. error is the key of a message in i18n visa.fileErrors. */
export async function readFiles(form) {
  const sent = form.getAll('files').filter((f) => typeof f === 'object' && f.size > 0);
  if (sent.length > MAX_FILES) return { files: [], error: 'many' };
  if (sent.some((f) => f.size > MAX_FILE)) return { files: [], error: 'size' };
  const files = [];
  for (const f of sent) {
    const data = Buffer.from(await f.arrayBuffer());
    const type = typeOf(data);
    if (!type) return { files: [], error: 'type' };
    files.push({ name: f.name.replace(/[\p{C}/\\]/gu, ' ').trim().slice(-150) || 'document', type, data });
  }
  return { files, error: null };
}
