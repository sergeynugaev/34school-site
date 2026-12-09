// Весь текст — Helvetica Neue, подзаголовки — Lack Line, логотип — SVG. Вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  await document.fonts.ready;
  const helv = e => /^"?Helvetica Neue/.test(getComputedStyle(e).fontFamily);
  const SUB = '.price-value';
  const bad = [...document.querySelectorAll('body *')].filter(e => !e.closest('.ital') && !e.closest(SUB) && e.childNodes.length &&
    [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !helv(e));
  ok('весь текст в Helvetica Neue' + (bad.length ? ': ' + bad.slice(0, 4).map(e => e.tagName + '.' + e.className + ' ' + getComputedStyle(e).fontFamily).join(' | ') : ''), bad.length === 0);
  const subs = [...document.querySelectorAll(SUB)];
  ok('подзаголовки в Lack Line (' + subs.length + ')', subs.length === 1 && subs.every(e => /^"?Lack Line/.test(getComputedStyle(e).fontFamily)) && document.fonts.check('40px "Lack Line"', '12 мест'));
  const rest = [...document.querySelectorAll('#how .big, .h3, .person h3')];
  ok('остальные подзаголовки — плотная Helvetica (' + rest.length + ')', rest.length > 5 && rest.every(e => { const s = getComputedStyle(e); return /^"?Helvetica Neue/.test(s.fontFamily) && +s.fontWeight >= 500 && parseFloat(s.letterSpacing) < -0.5; }));
  ok('заголовок Helvetica Neue', helv(document.querySelector('h1')));
  ok('логотип — SVG, Journey Now больше не грузим', document.querySelectorAll('svg.logo').length === 2 && !performance.getEntriesByType('resource').some(e => /JourneyNow/.test(e.name)));
  const css = [...document.styleSheets[0].cssRules].map(x => x.cssText).join('\n');
  ok('Source Serif только для курсивных слов, Inter нет', !/'Inter'|"Inter"|\bInter,/.test(css) && [...document.querySelectorAll('body *')].filter(e => /Source Serif/.test(getComputedStyle(e).fontFamily)).every(e => e.classList.contains('ital')));
  ok('из Source Serif грузим только курсив, Inter нет', !performance.getEntriesByType('resource').some(e => /SourceSerif4-normal|Inter-/.test(e.name)));
  return r;
})()
