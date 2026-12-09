// Первый экран целиком в окне: запускать на 1000×700, 1280×720, 1440×900. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); await document.fonts.ready; await new Promise(x => setTimeout(x, 400));
  const W = innerWidth, H = innerHeight, tag = W + '×' + H;
  const cta = document.querySelector('.hero-cta').getBoundingClientRect();
  ok(tag + ': кнопки видны без прокрутки (низ ' + Math.round(cta.bottom) + ')', cta.bottom <= H - 12);
  const lh = parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight);
  const lead = document.querySelector('.hero .lead'), h1b = document.querySelector('h1').getBoundingClientRect();
  ok(tag + ': отступ заголовок → текст ≤ 20 (' + Math.round(lead.getBoundingClientRect().top - h1b.bottom) + ')', lead.getBoundingClientRect().top - h1b.bottom <= 20);
  return r;
})()
