const form = document.getElementById('register-form');
if (form) {
  const total = document.getElementById('total');
  const { program, room, people } = form.elements;
  const update = () => {
    const chosen = program.selectedOptions[0]?.dataset.prices;
    const prices = JSON.parse(chosen ?? '{}');
    for (const o of room.options) o.disabled = !!(chosen && o.value && !prices[o.value]);
    if (room.selectedOptions[0]?.disabled) room.value = '';
    const each = prices[room.value];
    const n = Number(people.value);
    total.hidden = !(each && Number.isInteger(n) && n > 0);
    if (total.hidden) return;
    const strong = document.createElement('strong');
    strong.textContent = `${(each * n).toLocaleString('en-US')} ${total.dataset.currency}`;
    total.replaceChildren('المجموع التقديري', strong, `السعر للشخص: ${each.toLocaleString('en-US')} ${total.dataset.currency}`);
  };
  form.addEventListener('input', update);
  const button = form.querySelector('button');
  form.addEventListener('submit', () => { button.disabled = true; button.textContent = 'جارٍ الإرسال…'; });
  addEventListener('pageshow', () => { button.disabled = false; button.textContent = 'أرسل الطلب'; update(); });
  form.querySelector('[aria-invalid]')?.focus();
}

for (const f of document.querySelectorAll('form[data-confirm]')) {
  f.addEventListener('submit', (e) => { if (!confirm(f.dataset.confirm)) e.preventDefault(); });
}

const editor = document.getElementById('program-form');
if (editor) {
  const stages = document.getElementById('stages');
  const add = document.getElementById('add-stage');
  const blank = stages.lastElementChild.cloneNode(true);
  blank.querySelector('[data-remove]').hidden = false;
  if (stages.children.length > 1) stages.lastElementChild.remove(); // the spare row is for browsers without JavaScript
  for (const b of stages.querySelectorAll('[data-remove]')) b.hidden = false;
  add.hidden = false;
  let dirty = false;
  add.addEventListener('click', () => {
    stages.append(blank.cloneNode(true));
    stages.lastElementChild.querySelector('input').focus();
  });
  stages.addEventListener('click', (e) => {
    if (!e.target.closest('[data-remove]')) return;
    e.target.closest('li').remove();
    dirty = true;
    add.focus();
  });
  editor.addEventListener('input', () => { dirty = true; });
  editor.addEventListener('submit', () => { dirty = false; });
  addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
  editor.querySelector('[aria-invalid]')?.focus();
}
