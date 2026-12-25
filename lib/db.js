import { DatabaseSync } from 'node:sqlite';
import { randomInt } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newRef = () => Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

/** seed: programs copied in the first time a database is created. */
export function openDb(file, seed = []) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY,
      ref TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      program TEXT NOT NULL,
      room TEXT NOT NULL,
      people INTEGER NOT NULL,
      total INTEGER NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      passport TEXT NOT NULL,
      notes TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new'
    );
    CREATE TABLE IF NOT EXISTS programs (
      id TEXT PRIMARY KEY,
      hidden INTEGER NOT NULL DEFAULT 0,
      sample INTEGER NOT NULL DEFAULT 0,
      data TEXT NOT NULL
    )`);
  const addProgram = db.prepare('INSERT INTO programs (id, sample, data) VALUES (?, ?, ?)');
  // user_version records the seeding, so deleted examples do not come back on restart.
  if (db.prepare('PRAGMA user_version').get().user_version === 0) {
    db.exec('BEGIN');
    for (const { id, sample, ...data } of seed) addProgram.run(id, sample ? 1 : 0, JSON.stringify(data));
    db.exec('PRAGMA user_version = 1; COMMIT');
  }
  const programs = db.prepare(`SELECT p.*, (SELECT COUNT(*) FROM registrations r WHERE r.program = p.id) AS registrations FROM programs p`);
  const updateProgram = db.prepare('UPDATE programs SET data = ?, sample = 0 WHERE id = ?');
  const hideProgram = db.prepare('UPDATE programs SET hidden = ? WHERE id = ?');
  const deleteProgram = db.prepare('DELETE FROM programs WHERE id = ? AND NOT EXISTS (SELECT 1 FROM registrations WHERE program = programs.id)');
  const insert = db.prepare(`INSERT INTO registrations
    (ref, created_at, program, room, people, total, name, phone, city, passport, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const all = db.prepare('SELECT * FROM registrations ORDER BY id DESC');
  const confirmed = db.prepare(`SELECT COALESCE(SUM(people), 0) AS n FROM registrations WHERE program = ? AND status = 'confirmed'`);
  const setStatus = db.prepare('UPDATE registrations SET status = ? WHERE id = ?');
  return {
    add(r) {
      const ref = newRef();
      insert.run(ref, new Date().toISOString(), r.program, r.room, r.people, r.total, r.name, r.phone, r.city, r.passport, r.notes);
      return ref;
    },
    /** Every program, hidden ones included, by departure date. */
    programs: () => programs.all().map((r) => ({ ...JSON.parse(r.data), id: r.id, hidden: !!r.hidden, sample: !!r.sample, registrations: r.registrations }))
      .sort((a, b) => a.start.localeCompare(b.start)),
    /** Creates the program when id is null. Returns false when id does not exist. */
    saveProgram(id, data) {
      if (id) return updateProgram.run(JSON.stringify(data), id).changes > 0;
      addProgram.run(`p-${newRef().toLowerCase()}`, 0, JSON.stringify(data));
      return true;
    },
    setHidden: (id, hidden) => hideProgram.run(hidden ? 1 : 0, id).changes > 0,
    /** Refuses (false) when the program has registrations. */
    deleteProgram: (id) => deleteProgram.run(id).changes > 0,
    list: () => all.all(),
    confirmedPeople: (program) => confirmed.get(program).n,
    setStatus: (id, status) => setStatus.run(status, id).changes > 0,
    close: () => db.close(),
  };
}
