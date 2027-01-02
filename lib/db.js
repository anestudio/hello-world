import { randomInt } from 'node:crypto';
import mysql from 'mysql2/promise';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newRef = () => Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
const COLUMNS = ['program', 'departure', 'hotel', 'room', 'people', 'total', 'name', 'phone', 'city', 'passport', 'notes', 'lang'];
const VISA_COLUMNS = ['visa', 'visa_name', 'people', 'travel_date', 'name', 'phone', 'city', 'notes', 'lang'];
const TABLE = 'ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin';
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS registrations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ref VARCHAR(16) NOT NULL UNIQUE,
    created_at VARCHAR(30) NOT NULL,
    program VARCHAR(64) NOT NULL,
    departure VARCHAR(10) NOT NULL,
    hotel VARCHAR(255) NOT NULL,
    room VARCHAR(16) NOT NULL,
    people INT NOT NULL,
    total BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(64) NOT NULL,
    city VARCHAR(255) NOT NULL,
    passport VARCHAR(16) NOT NULL,
    notes TEXT NOT NULL,
    lang VARCHAR(2) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'new',
    emailed TINYINT NOT NULL DEFAULT 0,
    INDEX (program)
  ) ${TABLE}`,
  `CREATE TABLE IF NOT EXISTS programs (
    position INT AUTO_INCREMENT PRIMARY KEY,
    id VARCHAR(64) NOT NULL UNIQUE,
    hidden TINYINT NOT NULL DEFAULT 0,
    data MEDIUMTEXT NOT NULL
  ) ${TABLE}`,
  `CREATE TABLE IF NOT EXISTS visas (
    position INT AUTO_INCREMENT PRIMARY KEY,
    id VARCHAR(64) NOT NULL UNIQUE,
    hidden TINYINT NOT NULL DEFAULT 0,
    data MEDIUMTEXT NOT NULL
  ) ${TABLE}`,
  `CREATE TABLE IF NOT EXISTS visa_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ref VARCHAR(16) NOT NULL UNIQUE,
    created_at VARCHAR(30) NOT NULL,
    visa VARCHAR(64) NOT NULL,
    visa_name VARCHAR(255) NOT NULL,
    people INT NOT NULL,
    travel_date VARCHAR(10) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(64) NOT NULL,
    city VARCHAR(255) NOT NULL,
    notes TEXT NOT NULL,
    lang VARCHAR(2) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'new',
    emailed TINYINT NOT NULL DEFAULT 0,
    INDEX (visa)
  ) ${TABLE}`,
  `CREATE TABLE IF NOT EXISTS visa_files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    request INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    type VARCHAR(32) NOT NULL,
    size INT NOT NULL,
    created_at VARCHAR(30) NOT NULL,
    data MEDIUMBLOB NOT NULL,
    INDEX (request)
  ) ${TABLE}`,
  `CREATE TABLE IF NOT EXISTS announced (url VARCHAR(255) PRIMARY KEY, hash CHAR(64) NOT NULL) ${TABLE}`,
  `CREATE TABLE IF NOT EXISTS visits (day CHAR(10) NOT NULL, source VARCHAR(16) NOT NULL, step VARCHAR(16) NOT NULL, n INT NOT NULL, PRIMARY KEY (day, source, step)) ${TABLE}`,
  `CREATE TABLE IF NOT EXISTS setup (step VARCHAR(32) PRIMARY KEY) ${TABLE}`,
];
const ADD_PROGRAM = 'INSERT INTO programs (id, data) VALUES (?, ?)';
const ADD_VISA = 'INSERT INTO visas (id, data) VALUES (?, ?)';

/**
 * config: mysql2 connection options. seed and visas: programs and visas copied in the
 * first time a database is used. updates: see updates.js. Connects on first use, and again on the next call if that failed.
 */
export function openDb(config, seed = [], visas = [], updates = []) {
  const pool = mysql.createPool({ ...config, charset: 'utf8mb4', connectionLimit: 5, maxIdle: 1, idleTimeout: 30_000 });

  async function prepare() {
    for (const sql of SCHEMA) await pool.query(sql);
    const c = await pool.getConnection();
    try {
      await c.beginTransaction();
      // These rows record the seeding, so deleted entries do not come back on restart.
      for (const [step, sql, items] of [['seeded', ADD_PROGRAM, seed], ['visas', ADD_VISA, visas]]) {
        const [{ affectedRows }] = await c.execute('INSERT IGNORE INTO setup (step) VALUES (?)', [step]);
        if (affectedRows) for (const { id, ...data } of items) await c.execute(sql, [id, JSON.stringify(data)]);
      }
      for (const { step, change, add } of updates) {
        const [{ affectedRows }] = await c.execute('INSERT IGNORE INTO setup (step) VALUES (?)', [step]);
        if (!affectedRows) continue;
        const { id: added, ...content } = seed.find((p) => p.id === add) ?? {};
        if (added) await c.execute(ADD_PROGRAM.replace('INSERT', 'INSERT IGNORE'), [added, JSON.stringify(content)]);
        if (!change) continue;
        const confirmed = new Map((await c.query("SELECT program, SUM(people) AS n FROM registrations WHERE status = 'confirmed' GROUP BY program"))[0].map((r) => [r.program, Number(r.n)]));
        for (const { id, data } of (await c.query('SELECT id, data FROM programs FOR UPDATE'))[0]) {
          const p = { ...JSON.parse(data), id };
          change(p, confirmed.get(id) ?? 0);
          const { id: _, ...next } = p;
          if (JSON.stringify(next) !== data) await c.execute('UPDATE programs SET data = ? WHERE id = ?', [JSON.stringify(next), id]);
        }
      }
      await c.commit();
    } catch (e) {
      c.destroy(); // drops the open transaction
      throw e;
    }
    c.release();
  }
  let ready;
  async function run(sql, values = []) {
    ready ??= prepare().catch((e) => { ready = undefined; throw e; });
    await ready;
    return (await pool.execute(sql, values))[0];
  }
  // mysql2 counts matched rows, so saving the same value again is still true.
  const changed = async (sql, values) => (await run(sql, values)).affectedRows > 0;
  // Dated programs first, earliest departure first; undated ones keep their order after them.
  const order = (p) => p.dates[0] ?? '9999';

  return {
    async add(r) {
      const ref = newRef();
      await run(`INSERT INTO registrations (ref, created_at, ${COLUMNS.join(', ')}) VALUES (?, ?${', ?'.repeat(COLUMNS.length)})`, [ref, new Date().toISOString(), ...COLUMNS.map((c) => r[c])]);
      return ref;
    },
    /** Every program, hidden ones included. confirmed: people in confirmed registrations. */
    async programs() {
      const rows = await run(`SELECT p.id, p.hidden, p.data, COUNT(r.id) AS registrations, SUM(CASE WHEN r.status = 'confirmed' THEN r.people ELSE 0 END) AS confirmed
        FROM programs p LEFT JOIN registrations r ON r.program = p.id GROUP BY p.position, p.id, p.hidden, p.data ORDER BY p.position`);
      return rows.map((r) => ({ ...JSON.parse(r.data), id: r.id, hidden: !!r.hidden, registrations: r.registrations, confirmed: Number(r.confirmed) }))
        .sort((a, b) => order(a).localeCompare(order(b)));
    },
    /** Creates the program when id is null. Returns false when id does not exist. */
    saveProgram: (id, data) => (id ? changed('UPDATE programs SET data = ? WHERE id = ?', [JSON.stringify(data), id])
      : changed(ADD_PROGRAM, [`p-${newRef().toLowerCase()}`, JSON.stringify(data)])),
    setHidden: (id, hidden) => changed('UPDATE programs SET hidden = ? WHERE id = ?', [hidden ? 1 : 0, id]),
    /** Refuses (false) when the program has registrations. */
    deleteProgram: (id) => changed('DELETE FROM programs WHERE id = ? AND NOT EXISTS (SELECT 1 FROM registrations r WHERE r.program = programs.id)', [id]),
    list: () => run('SELECT * FROM registrations ORDER BY id DESC'),
    unsent: () => run('SELECT * FROM registrations WHERE emailed = 0 ORDER BY id'),
    markSent: (id) => run('UPDATE registrations SET emailed = 1 WHERE id = ?', [id]),
    setStatus: (id, status) => changed('UPDATE registrations SET status = ? WHERE id = ?', [status, id]),
    /** Every visa, hidden ones included. */
    async visas() {
      const rows = await run('SELECT v.id, v.hidden, v.data, (SELECT COUNT(*) FROM visa_requests r WHERE r.visa = v.id) AS requests FROM visas v ORDER BY v.position');
      return rows.map((r) => ({ ...JSON.parse(r.data), id: r.id, hidden: !!r.hidden, requests: r.requests }));
    },
    /** Creates the visa when id is null. Returns false when id does not exist. */
    saveVisa: (id, data) => (id ? changed('UPDATE visas SET data = ? WHERE id = ?', [JSON.stringify(data), id])
      : changed(ADD_VISA, [`v-${newRef().toLowerCase()}`, JSON.stringify(data)])),
    setVisaHidden: (id, hidden) => changed('UPDATE visas SET hidden = ? WHERE id = ?', [hidden ? 1 : 0, id]),
    /** Refuses (false) when the visa has requests. */
    deleteVisa: (id) => changed('DELETE FROM visas WHERE id = ? AND NOT EXISTS (SELECT 1 FROM visa_requests r WHERE r.visa = visas.id)', [id]),
    /** Stores the request with its documents, or nothing at all. */
    async addVisaRequest(r, files = []) {
      await run('SELECT 1'); // the tables exist after this
      const ref = newRef(), now = new Date().toISOString();
      const c = await pool.getConnection();
      try {
        await c.beginTransaction();
        const [{ insertId }] = await c.execute(`INSERT INTO visa_requests (ref, created_at, ${VISA_COLUMNS.join(', ')}) VALUES (?, ?${', ?'.repeat(VISA_COLUMNS.length)})`, [ref, now, ...VISA_COLUMNS.map((k) => r[k])]);
        for (const f of files) await c.execute('INSERT INTO visa_files (request, name, type, size, created_at, data) VALUES (?, ?, ?, ?, ?, ?)', [insertId, f.name, f.type, f.data.length, now, f.data]);
        await c.commit();
      } catch (e) {
        c.destroy(); // drops the open transaction
        throw e;
      }
      c.release();
      return ref;
    },
    async visaRequests() {
      const files = await run('SELECT id, request, name, size FROM visa_files ORDER BY id');
      return (await run('SELECT * FROM visa_requests ORDER BY id DESC')).map((r) => ({ ...r, files: files.filter((f) => f.request === r.id) }));
    },
    unsentVisaRequests: () => run('SELECT r.*, (SELECT COUNT(*) FROM visa_files f WHERE f.request = r.id) AS files FROM visa_requests r WHERE r.emailed = 0 ORDER BY r.id'),
    visaFile: async (id) => (await run('SELECT f.*, r.ref FROM visa_files f JOIN visa_requests r ON r.id = f.request WHERE f.id = ?', [id]))[0],
    deleteRegistration: (id) => changed('DELETE FROM registrations WHERE id = ?', [id]),
    /** The documents go first: if the second step fails, the request is still there to delete again. */
    deleteVisaRequest: async (id) => {
      await run('DELETE FROM visa_files WHERE request = ?', [id]);
      return changed('DELETE FROM visa_requests WHERE id = ?', [id]);
    },
    deleteVisaFiles: (request) => changed('DELETE FROM visa_files WHERE request = ?', [request]),
    deleteVisaFilesBefore: async (date) => (await run('DELETE FROM visa_files WHERE created_at < ?', [date.toISOString()])).affectedRows,
    storedBytes: async () => Number((await run('SELECT COALESCE(SUM(size), 0) AS n FROM visa_files'))[0].n),
    markVisaRequestSent: (id) => run('UPDATE visa_requests SET emailed = 1 WHERE id = ?', [id]),
    setVisaRequestStatus: (id, status) => changed('UPDATE visa_requests SET status = ? WHERE id = ?', [status, id]),
    count: (day, source, step) => run('INSERT INTO visits (day, source, step, n) VALUES (?, ?, ?, 1) ON DUPLICATE KEY UPDATE n = n + 1', [day, source, step]),
    /** { source: { step: n } } from that day on. */
    async visitsSince(day) {
      const counts = {};
      for (const r of await run('SELECT source, step, SUM(n) AS n FROM visits WHERE day >= ? GROUP BY source, step', [day])) (counts[r.source] ??= {})[r.step] = Number(r.n);
      return counts;
    },
    /** Page address to content hash, as last accepted by IndexNow. */
    announced: async () => new Map((await run('SELECT url, hash FROM announced')).map((r) => [r.url, r.hash])),
    /** [url, hash] pairs; no hash forgets the page. */
    async setAnnounced(pages) {
      for (const [url, hash] of pages) {
        if (hash) await run('REPLACE INTO announced (url, hash) VALUES (?, ?)', [url, hash]);
        else await run('DELETE FROM announced WHERE url = ?', [url]);
      }
    },
    close: () => pool.end(),
  };
}
