// Проверка шапки: открыть сайт локально, вставить в консоль. Ожидается: все строки PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const wait = ms => new Promise(x => setTimeout(x, ms));
  const de = document.documentElement; de.style.scrollBehavior = 'auto';
  const nav = document.querySelector('.nav');
  const brand = nav.querySelector('.brand');
  const lead = brand && brand.querySelector('.brand-lead');
  const links = nav.querySelector('.nav-links');
  const op = el => +getComputedStyle(el).opacity;
  const center = el => { const b = el.getBoundingClientRect(); return b.left + b.width / 2; };
  ok('в шапке есть Welcome to the 3/4 school', brand && /Welcome to the\s*3\/4 school/.test(brand.textContent.replace(/\s+/g, ' ')));
  scrollTo(0, 0); await wait(700);
  const nb = nav.getBoundingClientRect();
  ok('наверху: надпись по центру шапки', brand && Math.abs(center(brand) - (nb.left + nb.width / 2)) < 6);
  ok('наверху: «Welcome to the» видно', lead && op(lead) > 0.9);
  ok('наверху: навигация скрыта', op(links) < 0.1 && getComputedStyle(links).pointerEvents === 'none');
  ok('в первом экране нет второго Welcome', !document.querySelector('.hero .welcome'));
  scrollTo(0, 400); await wait(800);
  ok('после скролла: «Welcome to the» схлопнулось', op(lead) < 0.1 && lead.getBoundingClientRect().width < 2);
  ok('после скролла: 3/4 school у левого края', brand.getBoundingClientRect().left - nav.getBoundingClientRect().left < 30);
  ok('после скролла: навигация видна (на широком экране)', innerWidth < 860 || (op(links) > 0.9 && getComputedStyle(links).pointerEvents !== 'none'));
  ok('ссылка-логотип ведёт наверх', brand.getAttribute('href') === '#top');
  scrollTo(0, 0); await wait(800);
  ok('вернулись наверх: снова по центру', Math.abs(center(brand) - (nb.left + nb.width / 2)) < 6 && op(lead) > 0.9);
  return r;
})()
