// Первый экран целиком в окне: запускать на 1000×700, 1280×720, 1440×900. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); await document.fonts.ready; await new Promise(x => setTimeout(x, 400));
  const W = innerWidth, H = innerHeight, tag = W + '×' + H;
  const cta = document.querySelector('.hero-cta').getBoundingClientRect();
  ok(tag + ': кнопки видны без прокрутки (низ ' + Math.round(cta.bottom) + ')', cta.bottom <= H - 12);
  const lh = parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight);
  const h1b = document.querySelector('h1').getBoundingClientRect();
  const lb = document.querySelector('.hero .leads, .hero .lead').getBoundingClientRect();
  ok(tag + ': воздух над колонками ≥ 32 (' + Math.round(lb.top - h1b.bottom) + ')', W < 900 || lb.top - h1b.bottom >= 32);
  ok(tag + ': воздух под колонками ≥ 44 (' + Math.round(cta.top - lb.bottom) + ')', W < 900 || cta.top - lb.bottom >= 44);
  const bg = document.querySelector('.burger');
  ok(tag + ': бургер только на телефоне', W < 861 ? bg.offsetWidth > 0 : getComputedStyle(bg).display === 'none');
  return r;
})()
