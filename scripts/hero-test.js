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
  const glass = x => /blur/.test(x.backdropFilter || x.webkitBackdropFilter || '');
  const rgba = x => (x.backgroundColor.match(/[\d.]+/g) || []).map(Number);
  const [R, G, B, A] = rgba(s);
  ok('основная кнопка — стекло', glass(s) && A < 1);
  ok('основная кнопка синеватая', B > R + 60 && B > G + 40);
  ok('без перелива и градиента', s.animationName === 'none' && !/gradient/.test(s.backgroundImage));
  const g = getComputedStyle(document.querySelector('.hero .btn--ghost')), [r2, g2, b2, a2] = rgba(g);
  ok('вторая кнопка — прозрачное стекло', glass(g) && a2 < 1 && Math.abs(r2 - b2) < 20);
  return r;
})()
