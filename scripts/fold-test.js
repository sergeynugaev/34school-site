// Первый экран целиком в окне: запускать на 1000×700, 1280×720, 1440×900. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); await document.fonts.ready; await new Promise(x => setTimeout(x, 400));
  const W = innerWidth, H = innerHeight, tag = W + '×' + H;
  const cta = document.querySelector('.hero-cta').getBoundingClientRect();
  ok(tag + ': кнопки видны без прокрутки (низ ' + Math.round(cta.bottom) + ')', cta.bottom <= H - 12);
  const h1 = document.querySelector('h1 [aria-hidden]'), lh = parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight);
  const items = [...document.querySelectorAll('.rot-item')];
  ok(tag + ': «Месяц проектной работы, чтобы понять» в одну строку', W < 900 || Math.round(document.querySelector('h1').getBoundingClientRect().height / lh) === 2);
  const p = document.querySelector('.h1-l2');
  ok(tag + ': «понять» во второй строке рядом с фразой', W < 900 || (p && (() => { const c = e => { const b = e.getBoundingClientRect(); return (b.top + b.bottom) / 2; }; return Math.abs(c(p) - c(document.querySelector('.rot-item.is-on'))) < lh / 2; })() && p.getBoundingClientRect().top - document.querySelector('h1').getBoundingClientRect().top > lh * 0.6));
  ok(tag + ': первая строка не шире 80% окна', W < 900 || document.querySelector('h1').getBoundingClientRect().width < W * 0.8 || (() => { const rg = document.createRange(); rg.selectNodeContents(document.querySelector('h1 [aria-hidden]')); return [...rg.getClientRects()].every(x => x.width < W * 0.8); })());
  ok(tag + ': самая длинная фраза в одну строку', W < 900 || items.every(i => i.getBoundingClientRect().height < lh * 1.5));
  const lead = document.querySelector('.hero .lead'), h1b = document.querySelector('h1').getBoundingClientRect();
  ok(tag + ': текст шире (' + Math.round(lead.getBoundingClientRect().width) + ')', W < 900 || lead.getBoundingClientRect().width >= 700);
  ok(tag + ': отступ заголовок → текст ≤ 20 (' + Math.round(lead.getBoundingClientRect().top - h1b.bottom) + ')', lead.getBoundingClientRect().top - h1b.bottom <= 20);
  return r;
})()
