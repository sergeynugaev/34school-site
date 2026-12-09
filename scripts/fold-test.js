// Первый экран целиком в окне: запускать на 1000×700, 1280×720, 1440×900. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); await document.fonts.ready; await new Promise(x => setTimeout(x, 400));
  const W = innerWidth, H = innerHeight, tag = W + '×' + H;
  const cta = document.querySelector('.hero-cta').getBoundingClientRect();
  ok(tag + ': кнопки видны без прокрутки (низ ' + Math.round(cta.bottom) + ')', cta.bottom <= H - 12);
  const h1 = document.querySelector('h1 [aria-hidden]'), lh = parseFloat(getComputedStyle(document.querySelector('h1')).lineHeight);
  const items = [...document.querySelectorAll('.rot-item')];
  ok(tag + ': на десктопе перенос после запятой, «чтобы понять» во второй строке', W < 900 || (() => { const l = document.querySelector('.h1-l1'), q = document.querySelector('.h1-l2'); return l && q && /работы,$/.test(l.textContent.trim()) && /^чтобы понять/.test(q.textContent.trim()) && q.getBoundingClientRect().top - l.getBoundingClientRect().top > lh * 0.6; })());
  ok(tag + ': самая длинная фраза в одну строку', W < 900 || items.every(i => i.getBoundingClientRect().height < lh * 1.5));
  const lead = document.querySelector('.hero .lead'), h1b = document.querySelector('h1').getBoundingClientRect();
  ok(tag + ': текст шире (' + Math.round(lead.getBoundingClientRect().width) + ')', W < 900 || lead.getBoundingClientRect().width >= 700);
  ok(tag + ': отступ заголовок → текст ≤ 20 (' + Math.round(lead.getBoundingClientRect().top - h1b.bottom) + ')', lead.getBoundingClientRect().top - h1b.bottom <= 20);
  return r;
})()
