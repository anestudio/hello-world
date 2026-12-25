const form = document.getElementById('register-form');
if (form) {
  const total = document.getElementById('total');
  const { program, room, people } = form.elements;
  const update = () => {
    const prices = JSON.parse(program.selectedOptions[0]?.dataset.prices ?? '{}');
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
