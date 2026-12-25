import { DatabaseSync } from 'node:sqlite';
import { randomInt } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newRef = () => Array.from({ length: 7 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');

export function openDb(file) {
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
    )`);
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
    list: () => all.all(),
    confirmedPeople: (program) => confirmed.get(program).n,
    setStatus: (id, status) => setStatus.run(status, id).changes > 0,
    close: () => db.close(),
  };
}
