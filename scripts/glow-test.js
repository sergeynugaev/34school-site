// Засвет сверху: размытый круг в цветах чипа «Для подростков». Вставить в консоль наверху страницы. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  scrollTo(0, 0); await new Promise(x => setTimeout(x, 900));
  const hero = document.querySelector('.hero'), g = getComputedStyle(hero, '::before');
  ok('у первого экрана есть слой засвета', g.content !== 'none' && g.position === 'absolute' && g.pointerEvents === 'none');
  ok('цвета: медь и синий', /184, 115, 51/.test(g.backgroundImage) && /31, 79, 196|43, 95, 214/.test(g.backgroundImage) && !/59, 38, 18|87, 64, 15/.test(g.backgroundImage));
  ok('мягко и светло: прозрачность не больше 0.3, размытие от 100px', +g.opacity <= 0.3 && parseFloat(g.filter.match(/blur\(([\d.]+)/)[1]) >= (innerWidth > 720 ? 100 : 64));
  ok('это размытый круг', /blur/.test(g.filter) && parseFloat(g.borderTopLeftRadius) > 0);
  const hb = hero.getBoundingClientRect(), top = hb.top + parseFloat(g.top), h = parseFloat(g.height), w = parseFloat(g.width);
  const left = hb.left + parseFloat(g.left) + (g.transform.includes('matrix') ? new DOMMatrix(g.transform).m41 : 0);
  ok('круг по центру', Math.abs(left + w / 2 - innerWidth / 2) < 4);
  ok('центр круга выше края экрана, видна нижняя часть', top + h / 2 < 0 && top + h > 0);
  const lead = document.querySelector('.brand-lead').getBoundingClientRect();
  ok('свет доходит до WELCOME и ниже', top + h > lead.bottom);
  ok('круг поднят: нижний край не ниже 120px', top + h <= 120);
  ok('свет не перекрывает текст (под контентом)', +g.zIndex <= 0 || g.zIndex === 'auto' ? true : false);
  const t = document.querySelector('.hero .container'); ok('текст первого экрана над засветом', getComputedStyle(t).position !== 'static' && +getComputedStyle(t).zIndex >= 1);
  ok('страница не скроллится вбок', document.documentElement.scrollWidth <= innerWidth);
  return r;
})()
