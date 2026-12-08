// Фото команды, порядок и шрифт интерфейса. Вставить в консоль на открытом сайте. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  await new Promise(x => setTimeout(x, 800));
  const names = [...document.querySelectorAll('#team .person h3')].map(h => h.textContent);
  ok('порядок в команде: ' + names, names.join() === 'Юра,Серёжа,Янис');
  const imgs = [...document.querySelectorAll('#team .person img')];
  ok('у всех троих фото загружено', imgs.length === 3 && imgs.every(i => i.complete && i.naturalWidth > 300 && i.alt));
  const faces = [...document.querySelectorAll('.facepile .face')];
  ok('аватарки в том же порядке', faces.map(f => f.getAttribute('aria-label')).join() === 'Юра,Серёжа,Янис');
  ok('у аватарок фото', faces.every(f => { const i = f.querySelector('img'); return i && i.complete && i.naturalWidth > 0; }));
  const ui = ['.nav-links a', '.menu-pop a:not(.btn)', '.btn', '.cur', '.form input', '.face'];
  ui.forEach(s => { const el = document.querySelector(s); ok('Helvetica Neue: ' + s, el && /^"?Helvetica Neue/.test(getComputedStyle(el).fontFamily)); });
  return r;
})()
