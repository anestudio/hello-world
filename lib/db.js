import { DatabaseSync } from 'node:sqlite';
import { randomInt } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const VERSION = 2;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newRef = () => Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
const COLUMNS = ['program', 'departure', 'hotel', 'room', 'people', 'total', 'name', 'phone', 'city', 'passport', 'notes', 'lang'];

/** seed: programs copied in the first time a database is created. */
export function openDb(file, seed = []) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  const version = db.prepare('PRAGMA user_version').get().user_version;
  const old = version !== VERSION && db.prepare(`SELECT 1 FROM sqlite_master WHERE name = 'registrations'`).get();
  if (old) throw new Error(`${file} was made by an early trial version of this site. Move it away and start again.`);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY,
      ref TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      program TEXT NOT NULL,
      departure TEXT NOT NULL,
      hotel TEXT NOT NULL,
      room TEXT NOT NULL,
      people INTEGER NOT NULL,
      total INTEGER NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      passport TEXT NOT NULL,
      notes TEXT NOT NULL,
      lang TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      emailed INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS programs (
      position INTEGER PRIMARY KEY,
      id TEXT NOT NULL UNIQUE,
      hidden INTEGER NOT NULL DEFAULT 0,
      data TEXT NOT NULL
    )`);
  const addProgram = db.prepare('INSERT INTO programs (id, data) VALUES (?, ?)');
  // user_version records the seeding, so deleted programs do not come back on restart.
  if (version !== VERSION) {
    db.exec('BEGIN');
    for (const { id, ...data } of seed) addProgram.run(id, JSON.stringify(data));
    db.exec(`PRAGMA user_version = ${VERSION}; COMMIT`);
  }
  const programs = db.prepare(`SELECT p.*, (SELECT COUNT(*) FROM registrations r WHERE r.program = p.id) AS registrations FROM programs p ORDER BY position`);
  const updateProgram = db.prepare('UPDATE programs SET data = ? WHERE id = ?');
  const hideProgram = db.prepare('UPDATE programs SET hidden = ? WHERE id = ?');
  const deleteProgram = db.prepare('DELETE FROM programs WHERE id = ? AND NOT EXISTS (SELECT 1 FROM registrations WHERE program = programs.id)');
  const insert = db.prepare(`INSERT INTO registrations (ref, created_at, ${COLUMNS.join(', ')}) VALUES (?, ?${', ?'.repeat(COLUMNS.length)})`);
  const all = db.prepare('SELECT * FROM registrations ORDER BY id DESC');
  const unsent = db.prepare('SELECT * FROM registrations WHERE emailed = 0 ORDER BY id');
  const sent = db.prepare('UPDATE registrations SET emailed = 1 WHERE id = ?');
  const confirmed = db.prepare(`SELECT COALESCE(SUM(people), 0) AS n FROM registrations WHERE program = ? AND status = 'confirmed'`);
  const setStatus = db.prepare('UPDATE registrations SET status = ? WHERE id = ?');
  // Dated programs first, earliest departure first; undated ones keep their order after them.
  const order = (p) => p.dates[0] ?? '9999';
  return {
    add(r) {
      const ref = newRef();
      insert.run(ref, new Date().toISOString(), ...COLUMNS.map((c) => r[c]));
      return ref;
    },
    /** Every program, hidden ones included. */
    programs: () => programs.all().map((r) => ({ ...JSON.parse(r.data), id: r.id, hidden: !!r.hidden, registrations: r.registrations }))
      .sort((a, b) => order(a).localeCompare(order(b))),
    /** Creates the program when id is null. Returns false when id does not exist. */
    saveProgram(id, data) {
      if (id) return updateProgram.run(JSON.stringify(data), id).changes > 0;
      addProgram.run(`p-${newRef().toLowerCase()}`, JSON.stringify(data));
      return true;
    },
    setHidden: (id, hidden) => hideProgram.run(hidden ? 1 : 0, id).changes > 0,
    /** Refuses (false) when the program has registrations. */
    deleteProgram: (id) => deleteProgram.run(id).changes > 0,
    list: () => all.all(),
    unsent: () => unsent.all(),
    markSent: (id) => sent.run(id),
    confirmedPeople: (program) => confirmed.get(program).n,
    setStatus: (id, status) => setStatus.run(status, id).changes > 0,
    close: () => db.close(),
  };
}
