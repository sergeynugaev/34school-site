// Проверка форм: открыть сайт локально, вставить этот код в консоль браузера. Ожидается: все строки PASS.
(async () => {
  const res = [];
  const ok = (name, cond) => res.push((cond ? 'PASS ' : 'FAIL ') + name);
  const meta = document.querySelector('meta[name="forms-endpoint"]');
  ok('meta forms-endpoint exists', !!meta);
  if (!meta) return res;
  const f = document.querySelector('form[data-form="apply"]');
  const fill = () => { f.parent.value='Анна'; f.teen.value='Миша'; f.age.value='15'; f.contact.value='@misha'; f.country.value='Рига'; f.consent.checked=true; };
  const note = () => f.querySelector('.form-note');
  // 1. Пустые поля → сообщение, без запроса
  let calls = 0; const realFetch = window.fetch;
  window.fetch = (u, o) => { calls++; return new Promise(r => setTimeout(() => r(new Response('')), 300)); };
  meta.content = 'https://example.test/exec';
  f.requestSubmit(); await new Promise(r=>setTimeout(r,50));
  ok('empty form: no request', calls === 0);
  ok('empty form: note shown', !note().hidden && note().textContent.length > 0);
  // 2. Пустой endpoint → «скоро откроется», поля на месте
  meta.content = ''; fill();
  f.requestSubmit(); await new Promise(r=>setTimeout(r,50));
  ok('no endpoint: no request', calls === 0);
  ok('no endpoint: says soon', /скоро/i.test(note().textContent));
  ok('no endpoint: fields kept', f.teen.value === 'Миша');
  // 3. Двойная отправка → один запрос, потом «спасибо»
  meta.content = 'https://example.test/exec';
  f.requestSubmit(); f.requestSubmit(); await new Promise(r=>setTimeout(r,500));
  ok('double submit: one request', calls === 1);
  const done = document.querySelector('[data-form-done="apply"]');
  ok('success: thank-you shown', !!done && /спасибо/i.test(done.textContent));
  // 4. Ловушка → без запроса, но «спасибо»
  const g = document.querySelector('form[data-form="older"]');
  g.name.value='Бот'; g.age.value='19'; g.contact.value='x'; g.consent.checked=true; g.botcheck.value='spam';
  g.requestSubmit(); await new Promise(r=>setTimeout(r,100));
  ok('honeypot: no request', calls === 1);
  // 5. Сеть упала → ошибка, поля на месте
  window.fetch = () => Promise.reject(new TypeError('offline'));
  const p = document.querySelector('form[data-form="digest"]');
  p.email.value='a@b.co'; p.consent.checked=true;
  p.requestSubmit(); await new Promise(r=>setTimeout(r,100));
  ok('offline: error note', /не получилось/i.test(p.querySelector('.form-note').textContent));
  ok('offline: email kept', p.email.value === 'a@b.co');
  ok('offline: button re-enabled', !p.querySelector('button[type=submit]').disabled);
  window.fetch = realFetch;
  return res;
})()
