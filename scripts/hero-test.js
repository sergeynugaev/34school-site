// Заголовок со сменой фразы, плоские кнопки, антиква. Вставить в консоль (вверху страницы). Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  await document.fonts.ready; scrollTo(0, 0); await new Promise(x => setTimeout(x, 600));
  const h1 = document.querySelector('h1');
  ok('начало заголовка', /^Месяц проектной работы,\s*чтобы понять/.test(h1.innerText.trim()));
  const words = [...h1.querySelectorAll('.rot-item')].map(e => e.textContent.trim());
  ok('три фразы: ' + words.join(' | '), words.join('|') === 'куда двигаться|как AI меняет мир и профессии|в чём моя сила');
  const vis = () => [...h1.querySelectorAll('.rot-item')].findIndex(e => e.classList.contains('is-on'));
  const a = vis(); const H = h1.getBoundingClientRect().height;
  await new Promise(x => setTimeout(x, 5600));
  const b = vis();
  ok('фраза сменилась за ~5 с (' + a + '→' + b + ')', a >= 0 && b === (a + 1) % 3);
  ok('высота заголовка не прыгает', Math.abs(h1.getBoundingClientRect().height - H) < 1);
  ok('для скринридера полный текст', /куда двигаться/.test(h1.querySelector('.sr-only')?.textContent || ''));
  const lead = [...document.querySelectorAll('.hero .lead')].map(p => p.textContent.replace(/\s+/g, ' ').trim());
  ok('первый абзац', lead[0] === 'За 4 недели участники собирают свой сайт, приложение, инструмент или игру и пробуют себя в разных ролях вокруг построения продукта.');
  ok('второй абзац: делимся экспертизой', /^Мы втроём.*ведём каждую встречу, делимся экспертизой/.test(lead[1] || ''));
  ok('антиква — Source Serif', /^"?Source Serif 4/.test(getComputedStyle(h1).fontFamily));
  const btn = document.querySelector('.hero .btn:not(.btn--ghost)'), s = getComputedStyle(btn);
  ok('кнопка плоская: без теней и бликов', s.boxShadow === 'none' && s.textShadow === 'none');
  ok('перелив медь–титан анимирован', /gradient/.test(s.backgroundImage) && s.animationName !== 'none');
  const g = getComputedStyle(document.querySelector('.hero .btn--ghost'));
  ok('вторая кнопка плоская', g.boxShadow === 'none' && !/gradient/.test(g.backgroundImage));
  return r;
})()
