// Шрифты, шапка, фон и кнопки. Вставить в консоль на открытом сайте (вверху страницы). Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  await document.fonts.ready; scrollTo(0, 0); await new Promise(x => setTimeout(x, 900));
  const cs = s => getComputedStyle(document.querySelector(s));
  ok('антиква — New Century', /^"?New Century/.test(cs('h1').fontFamily) && document.fonts.check('400 40px "New Century"', 'Мя'));
  ok('нет курсива нигде', [...document.querySelectorAll('body *')].every(e => getComputedStyle(e).fontStyle === 'normal'));
  const lead = document.querySelector('.brand-lead'), name = document.querySelector('.nav .brand-name');
  ok('WELCOME TO THE капсом', getComputedStyle(lead).textTransform === 'uppercase' || lead.textContent.trim() === 'WELCOME TO THE');
  ok('WELCOME TO THE — Helvetica Neue', /^"?Helvetica Neue/.test(getComputedStyle(lead).fontFamily));
  ok('надпись целиком, не обрезана', lead.scrollWidth <= lead.clientWidth + 1);
  ok('3/4 School — Journey Now', name.textContent === '3/4 School' && /^"?Journey Now/.test(getComputedStyle(name).fontFamily) && document.fonts.check('40px "Journey Now"', '3/4 School'));
  ok('нет цветных пятен', !document.querySelector('.aurora, .grain, .glow'));
  const b = cs('.hero .btn:not(.btn--ghost)');
  ok('кнопка металлическая (градиент)', /gradient/.test(b.backgroundImage));
  ok('у кнопки перелив', getComputedStyle(document.querySelector('.hero .btn:not(.btn--ghost)'), '::before').animationName !== 'none');
  ok('нет Source Serif и Bricolage', ![...document.styleSheets[0].cssRules].some(x => /Source Serif|Bricolage/.test(x.cssText)));
  return r;
})()
