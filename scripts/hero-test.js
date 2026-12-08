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
  const rgba = x => (x.match(/[\d.]+/g) || []).map(Number);
  const hue = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m;
    if (!d) return 0; let h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(h * 60 + 360) % 360; };
  const bg = rgba(s.backgroundColor);
  ok('синий, а не фиолетовый: оттенок ' + hue(bg) + '°', hue(bg) >= 205 && hue(bg) <= 220);
  ok('акцент тоже синий: ' + hue(rgba(getComputedStyle(document.querySelector('.rot-item')).color)) + '°', (h => h >= 205 && h <= 220)(hue(rgba(getComputedStyle(document.querySelector('.rot-item')).color))));
  ok('основная — стекло, сквозь неё видно (alpha ' + bg[3] + ')', glass(s) && bg[3] <= 0.88);
  const rim = getComputedStyle(btn, '::after');
  ok('световая грань по краю', rim.content !== 'none' && /gradient/.test(rim.backgroundImage));
  ok('без перелива', s.animationName === 'none');
  const gEl = document.querySelector('.hero .btn--ghost'), g = getComputedStyle(gEl), gb = rgba(g.backgroundColor);
  ok('вторая — прозрачное стекло (alpha ' + gb[3] + ')', glass(g) && gb[3] <= 0.4 && getComputedStyle(gEl, '::after').content !== 'none');
  // контраст белого текста на синем стекле поверх фона страницы
  const page = [250, 250, 248], al = bg[3], mix = bg.slice(0, 3).map((c, k) => c * al + page[k] * (1 - al));
  const L = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const lum = mix.map(L), Y = .2126 * lum[0] + .7152 * lum[1] + .0722 * lum[2], cr = 1.05 / (Y + .05);
  ok('белый текст читается: контраст ' + cr.toFixed(2), cr >= 4.5);
  return r;
})()
