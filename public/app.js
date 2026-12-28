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
  const { currency, locale, label, each: eachLabel, title } = total.dataset;
  const el = (tag, ...content) => { const e = document.createElement(tag); e.append(...content); return e; };
  const money = (v) => el('bdi', `${v.toLocaleString(locale)} ${currency}`);
  const chosen = (name) => form.querySelector(`[name=${name}]:checked`);
  const update = () => {
    const hotel = chosen('hotel');
    const prices = JSON.parse(hotel?.dataset.prices ?? '{}');
    for (const r of form.querySelectorAll('[name=room]')) {
      r.disabled = !!hotel && !prices[r.value];
      if (r.disabled) r.checked = false;
      r.parentElement.querySelector('[data-price]').replaceChildren(prices[r.value] ? money(prices[r.value]) : '');
    }
    const room = chosen('room');
    const each = prices[room?.value];
    const n = Number(form.elements.people.value);
    total.hidden = !hotel;
    if (!hotel) return;
    const lines = [el('p', title), el('b', hotel.dataset.name)];
    if (each) lines.push(el('p', room.dataset.name));
    if (each && Number.isInteger(n) && n > 0) lines.push(el('p', label), el('strong', money(each * n)), el('p', `${eachLabel} `, money(each)));
    total.replaceChildren(...lines);
  };
  form.addEventListener('input', update);
  addEventListener('pageshow', update);

  const steps = [...form.querySelectorAll('[data-step]')];
  const marks = [...form.querySelectorAll('.steps li')];
  const [back, next, send] = ['back', 'next', 'send'].map((k) => form.querySelector(`[data-${k}]`));
  const filled = (s) => [...s.elements].every((e) => e.checkValidity());
  let at = 0;
  const show = (i, move = true) => {
    at = i;
    steps.forEach((s, k) => { s.hidden = k !== i; });
    marks.forEach((m, k) => { if (k === i) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); });
    back.hidden = i === 0;
    next.hidden = i === steps.length - 1;
    send.hidden = !next.hidden;
    if (move) form.scrollIntoView({ block: 'start' });
  };
  const forward = () => {
    const wrong = [...steps[at].elements].find((e) => !e.checkValidity());
    if (wrong) wrong.reportValidity(); else show(at + 1);
  };
  next.addEventListener('click', forward);
  back.addEventListener('click', () => show(at - 1));
  // Enter in a field presses the send button even while it is hidden.
  send.addEventListener('click', (e) => { if (at < steps.length - 1) { e.preventDefault(); forward(); } });
  form.querySelector('.steps').hidden = false;
  update();
  const wrong = steps.findIndex((s) => s.querySelector('[aria-invalid]'));
  show(wrong >= 0 ? wrong : filled(steps[0]) ? 1 : 0, false);
}

// Phone photos are far larger than a page needs, so they are shrunk before they are sent.
for (const f of document.querySelectorAll('form[data-photos]')) {
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = f.elements.files;
    f.querySelector('button').disabled = true;
    try {
      const small = new DataTransfer();
      for (const file of input.files) {
        const image = await createImageBitmap(file);
        const scale = Math.min(1, 1280 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((r) => { canvas.toBlob(r, 'image/jpeg', 0.82); });
        small.items.add(new File([blob], 'photo.jpg', { type: 'image/jpeg' }));
      }
      input.files = small.files;
    } catch { /* the server checks the original and says what is wrong */ }
    f.submit();
  });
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
  const button = f.querySelector('button:not([type=button])');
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
