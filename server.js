import nodemailer from 'nodemailer';
import { createApp } from './lib/app.js';
import { openDb } from './lib/db.js';
import { createNotifier } from './lib/mail.js';
import { site } from './lib/site.js';

// No top-level await here: some hosts load this file with require(), which refuses it.
const { PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, ADMIN_PASSWORD, SMTP_URL, MAIL_FROM } = process.env;
if (!DB_NAME || !DB_USER) throw new Error('Set DB_NAME, DB_USER and DB_PASSWORD to the MySQL database of the site.');
// localhost can resolve to IPv6, which MySQL accounts on shared hosting often refuse.
const host = !DB_HOST || DB_HOST === 'localhost' ? '127.0.0.1' : DB_HOST;
const db = openDb({ host, port: Number(DB_PORT) || 3306, database: DB_NAME, user: DB_USER, password: DB_PASSWORD }, site.programs);
db.programs().then((p) => console.log(`database ready, ${p.length} programs`), (e) => console.error('database not reachable:', e.message));

let notify;
if (SMTP_URL && MAIL_FROM) {
  notify = createNotifier({ db, site, transport: nodemailer.createTransport(SMTP_URL), from: MAIL_FROM });
  notify();
  setInterval(notify, 5 * 60 * 1000);
} else console.log('SMTP_URL or MAIL_FROM is not set: no email is sent for new registrations');
if (!ADMIN_PASSWORD) console.log('ADMIN_PASSWORD is not set: /admin is disabled');

const port = Number(PORT) || 3000;
createApp({ db, adminPassword: ADMIN_PASSWORD, notify }).listen(port, () => console.log(`http://localhost:${port}`));
