// Программа: цветные полосы внахлёст, свёрнуты, раскрываются по клику. Вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const t = e => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const bands = [...document.querySelectorAll('#program .prog .band')];
  ok('7 полос: знакомство, 4 недели, демо-день, после него', bands.length === 7);
  ok('названия по порядку', bands.map(x => t(x.querySelector('.band-title'))).join('|') === 'Знакомство|Идея: зачем и для кого|Первая версия|Дизайн и упаковка|Рассказать о проекте|Демо-день с гостями|Личная сессия и стажировка');
  const ts = getComputedStyle(bands[0].querySelector('.band-title'));
  ok('заголовки Helvetica Neue, жирные, строчными', /Helvetica Neue/.test(ts.fontFamily) && +ts.fontWeight >= 700 && ts.textTransform === 'lowercase');
  ok('все свёрнуты', bands.every(x => !x.classList.contains('is-open') && x.querySelector('.band-fold').inert && x.querySelector('.band-fold').offsetHeight < 90));
  ok('в неделях: встреча 1, домашка, встреча 2', bands.slice(1, 5).every(x => [...x.querySelectorAll('.band-label')].map(t).join('|').startsWith('90 минут|Homework|')));
  ok('демо-день: презентация; после него: личная сессия и стажировка', t(bands[5].querySelector('.band-label')) === 'Презентация' && [...bands[6].querySelectorAll('.band-label')].map(t).join('|') === 'Личная сессия|Возможна стажировка');
  ok('у каждой полосы свой цвет', new Set(bands.map(x => getComputedStyle(x, '::before').backgroundColor)).size === 7);
  ok('полосы лежат внахлёст', bands.slice(1).every(x => parseFloat(getComputedStyle(x).marginTop) < 0));
  bands[1].querySelector('.band-title button').click();
  await new Promise(f => setTimeout(f, 900));
  ok('клик раскрывает полосу', bands[1].classList.contains('is-open') && bands[1].querySelector('.band-fold').offsetHeight > 120 && bands[1].querySelector('.band-title button').getAttribute('aria-expanded') === 'true');
  const d = bands[1];
  const tops = [...d.querySelectorAll('.band-cell')].map(e => e.getBoundingClientRect().top);
  const wide = innerWidth >= 900;
  ok(wide ? 'десктоп: три ячейки в одну строку' : 'телефон: ячейки в две колонки', wide ? tops.every(v => Math.abs(v - tops[0]) < 2) : Math.abs(tops[1] - tops[0]) < 2 && tops[2] > tops[0] + 10);
  ok('тема справа по-английски, в заголовке тегов нет', !document.querySelector('.band-tag') && bands.map(x => t(x.querySelector('.band-meta p[lang=en]'))).join('|') === '|Entrepreneurship|AI & vibe coding|Design|Marketing and communication|Pitch|1:1 session, internship');
  ok('английская тема стоит над второй колонкой', Math.abs(d.querySelector('.band-meta p[lang=en]').getBoundingClientRect().left - d.querySelectorAll('.band-cell')[1].getBoundingClientRect().left) < 1.5);
  ok('в каждой полосе картинка', bands.every(x => x.querySelector('.band-img')));
  d.click();
  ok('страница не скроллится вбок', document.documentElement.scrollWidth === innerWidth);
  ok('старой таблицы и дубля про стажировку нет', !document.querySelector('#program .sched') && !document.querySelector('#result .voice'));
  return r;
})()
