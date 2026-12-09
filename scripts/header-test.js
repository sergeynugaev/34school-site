// Проверка шапки: открыть сайт локально, вставить в консоль. Ожидается: все строки PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const wait = ms => new Promise(x => setTimeout(x, ms));
  const de = document.documentElement; de.style.scrollBehavior = 'auto';
  const nav = document.querySelector('.nav');
  const brand = nav.querySelector('.brand');
  const links = nav.querySelector('.nav-links');
  const op = el => +getComputedStyle(el).opacity;
  const center = el => { const b = el.getBoundingClientRect(); return b.left + b.width / 2; };
  const lead = brand.querySelector('.brand-lead');
  const lw = () => lead ? lead.getBoundingClientRect().width : 0;
  const q = brand.querySelector(':scope > svg.logo');
  const bw0 = brand.offsetWidth;
  ok('в шапке рисованный логотип и рисованное Welcome to the', brand && brand.querySelector('svg.logo') && lead && lead.querySelector('svg') && brand.getAttribute('aria-label') === '3/4 School');
  scrollTo(0, 0); await wait(900);
  ok('наверху: Welcome to the видно', lw() > 80 && op(lead) > 0.9);
  const sch = brand.querySelector('.brand-school'); const sw = () => sch ? sch.getBoundingClientRect().width : 0;
  ok('наверху: SCHOOL скрыто', sch && op(sch) < 0.1);
  const nb = nav.getBoundingClientRect();
  ok('наверху: «Welcome to the 3/4» по центру шапки (на широком экране)', innerWidth <= 860 || Math.abs((lead.getBoundingClientRect().left + q.getBoundingClientRect().right) / 2 - (nb.left + nb.width / 2)) < 6);
  ok('наверху: навигация скрыта', op(links) < 0.1 && getComputedStyle(links).pointerEvents === 'none');
  ok('в первом экране нет второго приветствия', !document.querySelector('.hero .welcome'));
  scrollTo(0, 400); await wait(800);
  ok('после скролла: Welcome исчезло', op(lead) < 0.1);
  ok('блок не меняет ширину (без перестройки)', brand.offsetWidth === bw0);
  ok('после скролла: SCHOOL появилось вплотную к 3/4', sw() > 40 && op(sch) > 0.9 && sch.getBoundingClientRect().left - q.getBoundingClientRect().right < 2);
  ok('после скролла: 3/4 school у левого края', q.getBoundingClientRect().left - nav.getBoundingClientRect().left < 30);
  ok('после скролла: навигация видна (на широком экране)', innerWidth < 860 || (op(links) > 0.9 && getComputedStyle(links).pointerEvents !== 'none'));
  ok('ссылка-логотип ведёт наверх', brand.getAttribute('href') === '#top');
  scrollTo(0, 0); await wait(150);
  const nl = nav.getBoundingClientRect().left;
  ok('обратно: Welcome проявляется не сразу (пока за краем шапки)', op(lead) < 0.15 || lead.getBoundingClientRect().left >= nl);
  await wait(950);
  ok('вернулись наверх: Welcome снова видно', op(lead) > 0.9);
  ok('вернулись наверх: снова по центру (на широком экране)', innerWidth <= 860 || Math.abs((lead.getBoundingClientRect().left + q.getBoundingClientRect().right) / 2 - (nb.left + nb.width / 2)) < 6);
  return r;
})()
