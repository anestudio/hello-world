import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const DAYS = 30;
const sha = (s) => createHash('sha256').update(s).digest();
const sign = (password, expires) => createHmac('sha256', sha(password)).update(`admin ${expires}`).digest('base64url');
const same = (a, b) => timingSafeEqual(sha(a), sha(b));

export const isPassword = (given, password) => same(given, password);

/** The signature depends on the password, so changing the password signs every device out. */
export function sessionCookie(password, now = Date.now()) {
  const expires = now + DAYS * 24 * 60 * 60 * 1000;
  return `admin=${expires}.${sign(password, expires)}; Path=/admin; Max-Age=${DAYS * 24 * 60 * 60}; HttpOnly; Secure; SameSite=Lax`;
}
export const SIGNED_OUT = 'admin=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Lax';

export function hasSession(cookies = '', password, now = Date.now()) {
  const found = /(?:^|;\s*)admin=(\d{1,16})\.([\w-]+)(?:;|$)/.exec(cookies);
  return !!found && Number(found[1]) > now && same(found[2], sign(password, found[1]));
}
