import nodemailer from 'nodemailer';
import { createApp } from './lib/app.js';
import { openDb } from './lib/db.js';
import { createNotifier, mailAccount } from './lib/mail.js';
import { KEEP_DAYS } from './lib/files.js';
import { createAnnouncer } from './lib/indexnow.js';
import { updates } from './lib/updates.js';
import { site } from './lib/site.js';

// No top-level await here: some hosts load this file with require(), which refuses it.
const { PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, ADMIN_PASSWORD } = process.env;
if (!DB_NAME || !DB_USER) throw new Error('Set DB_NAME, DB_USER and DB_PASSWORD to the MySQL database of the site.');
// localhost can resolve to IPv6, which MySQL accounts on shared hosting often refuse.
const host = !DB_HOST || DB_HOST === 'localhost' ? '127.0.0.1' : DB_HOST;
const db = openDb({ host, port: Number(DB_PORT) || 3306, database: DB_NAME, user: DB_USER, password: DB_PASSWORD }, site.programs, site.visas, updates);
db.programs().then((p) => console.log(`database ready, ${p.length} programs`), (e) => console.error('database not reachable:', e.message));

const DAY = 24 * 60 * 60 * 1000;
const removeOldFiles = () => db.deleteVisaFilesBefore(new Date(Date.now() - KEEP_DAYS * DAY)).then((n) => n && console.log(`${n} old documents deleted`), (e) => console.error('old documents not deleted:', e.message));
removeOldFiles();
setInterval(removeOldFiles, DAY);

let notify;
const mail = mailAccount(process.env);
if (mail) {
  const transport = nodemailer.createTransport(mail.smtp);
  transport.verify().then(() => console.log('email account ready'), (e) => console.error('email account refused:', e.message));
  notify = createNotifier({ db, site, transport, from: mail.from });
  notify();
  setInterval(notify, 5 * 60 * 1000);
} else console.log('no email account is set: no email is sent for new registrations');
if (!ADMIN_PASSWORD) console.log('ADMIN_PASSWORD is not set: /admin is disabled');

const port = Number(PORT) || 3000;
createApp({ db, adminPassword: ADMIN_PASSWORD, notify, visited: createAnnouncer(db) }).listen(port, () => console.log(`http://localhost:${port}`));
