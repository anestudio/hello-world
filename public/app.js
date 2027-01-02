// First, so that no other handler marks a form as sending when it can not leave the phone.
document.addEventListener('submit', (e) => {
  if (navigator.onLine) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  alert(document.body.dataset.offline);
}, true);

const admin = /^\/admin(\/|$)/.test(location.pathname);
if (document.querySelector('link[rel=manifest]')) {
  if (!admin) navigator.serviceWorker?.register('/sw.js').catch(() => {});
} else {
  // The app is off: clear what an earlier visit left on the phone.
  navigator.serviceWorker?.getRegistrations().then((all) => all.forEach((r) => r.unregister())).catch(() => {});
  globalThis.caches?.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
}

// Counts each step once per visit, with where the visit came from. Nothing identifies the visitor; see lib/stats.js.
if (!admin) {
  const KNOWN = { facebook: /^(facebook|fb|meta)$|(^|\.)(facebook\.com|fb\.me)$/, instagram: /^(instagram|ig)$|(^|\.)instagram\.com$/, tiktok: /^tiktok$|(^|\.)tiktok\.com$/, google: /^google$|(^|\.)google\.[a-z.]+$/, ouedkniss: /^ouedkniss$|(^|\.)ouedkniss\.com$/, whatsapp: /^whatsapp$|(^|\.)(whatsapp\.com|wa\.me)$/ };
  const named = (s) => Object.keys(KNOWN).find((k) => KNOWN[k].test(s));
  const arrival = () => {
    const utm = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    if (utm) return named(utm) ?? 'other';
    const from = document.referrer && new URL(document.referrer).hostname;
    return !from || from === location.hostname ? 'direct' : named(from) ?? 'other';
  };
  try {
    const visit = JSON.parse(sessionStorage.getItem('visit')) ?? { source: arrival(), steps: [] };
    const count = (step) => {
      if (visit.steps.includes(step)) return;
      visit.steps.push(step);
      sessionStorage.setItem('visit', JSON.stringify(visit));
      navigator.sendBeacon('/count', new URLSearchParams({ step, source: visit.source }));
    };
    count('visit');
    if (/^(\/fr)?\/programs\//.test(location.pathname)) count('program');
    if (document.getElementById('register-form')) count('form');
    document.addEventListener('click', (e) => { if (e.target.closest('a[href^="tel:"], a[href^="https://wa.me/"]')) count('contact'); });
    const source = document.querySelector('#register-form [name=source]');
    if (source) source.value = visit.source;
  } catch { /* storage is blocked: the site works the same, uncounted */ }
}

const offline = document.getElementById('offline');
const missed = new URLSearchParams(location.search).get('offline');
if (offline && missed) {
  const to = new URL(missed, location.origin);
  if (to.origin === location.origin) offline.querySelector('a').href = to.href;
  offline.hidden = false;
}

const installButton = document.querySelector('[data-install]');
if (installButton) {
  let offer;
  document.querySelector(`[data-steps=${/iPhone|iPad/.test(navigator.userAgent) ? 'iphone' : 'android'}]`).open = true;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; installButton.hidden = false; });
  installButton.addEventListener('click', () => { offer.prompt(); installButton.hidden = true; });
}

const form = document.getElementById('register-form');
if (form) {
  const total = document.getElementById('total');
  const { hotel, room, people } = form.elements;
  const update = () => {
    const chosen = hotel.selectedOptions[0]?.dataset.prices;
    const prices = JSON.parse(chosen ?? '{}');
    for (const o of room.options) o.disabled = !!(chosen && o.value && !prices[o.value]);
    if (room.selectedOptions[0]?.disabled) room.value = '';
    const each = prices[room.value];
    const n = Number(people.value);
    total.hidden = !(each && Number.isInteger(n) && n > 0);
    if (total.hidden) return;
    const { currency, locale, label, each: eachLabel } = total.dataset;
    const money = (v) => {
      const b = document.createElement('bdi');
      b.textContent = `${v.toLocaleString(locale)} ${currency}`;
      return b;
    };
    const strong = document.createElement('strong');
    strong.append(money(each * n));
    total.replaceChildren(label, strong, `${eachLabel} `, money(each));
  };
  form.addEventListener('input', update);
  addEventListener('pageshow', update);
}

const files = document.getElementById('files');
files?.addEventListener('change', () => {
  const { max, each, total, many, size } = files.dataset;
  const sizes = [...files.files].map((f) => f.size);
  const tooBig = sizes.some((n) => n > each) || sizes.reduce((a, b) => a + b, 0) > total;
  files.setCustomValidity(sizes.length > max ? many : tooBig ? size : '');
  files.reportValidity();
});

for (const f of document.querySelectorAll('form[data-sending]')) {
  const button = f.querySelector('button');
  const label = button.textContent;
  f.addEventListener('submit', () => { button.disabled = true; button.textContent = f.dataset.sending; });
  addEventListener('pageshow', () => { button.disabled = false; button.textContent = label; });
  f.querySelector('[aria-invalid]')?.focus();
}

for (const f of document.querySelectorAll('form[data-confirm]')) {
  f.addEventListener('submit', (e) => { if (!confirm(f.dataset.confirm)) e.preventDefault(); });
}

const editor = document.getElementById('program-form');
if (editor) {
  let dirty = false;
  for (const rows of editor.querySelectorAll('[data-list]')) {
    const add = rows.nextElementSibling;
    const blank = rows.lastElementChild.cloneNode(true);
    blank.querySelector('[data-remove]').hidden = false;
    if (rows.children.length > 1) rows.lastElementChild.remove(); // the spare row is for browsers without JavaScript
    for (const b of rows.querySelectorAll('[data-remove]')) b.hidden = false;
    add.hidden = false;
    add.addEventListener('click', () => {
      rows.append(blank.cloneNode(true));
      rows.lastElementChild.querySelector('input').focus();
    });
    rows.addEventListener('click', (e) => {
      if (!e.target.closest('[data-remove]')) return;
      e.target.closest('li').remove();
      dirty = true;
      add.focus();
    });
  }
  editor.addEventListener('input', () => { dirty = true; });
  editor.addEventListener('submit', () => { dirty = false; });
  addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
  editor.querySelector('[aria-invalid]')?.focus();
}
