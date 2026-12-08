// Весь текст — Helvetica Neue (кроме логотипа в Journey Now). Вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  await document.fonts.ready;
  const helv = e => /^"?Helvetica Neue/.test(getComputedStyle(e).fontFamily);
  const bad = [...document.querySelectorAll('body *')].filter(e => !e.closest('.brand-name') && e.childNodes.length &&
    [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && !helv(e));
  ok('весь текст в Helvetica Neue' + (bad.length ? ': ' + bad.slice(0, 4).map(e => e.tagName + '.' + e.className + ' ' + getComputedStyle(e).fontFamily).join(' | ') : ''), bad.length === 0);
  ok('заголовок Helvetica Neue', helv(document.querySelector('h1')));
  ok('логотип остаётся Journey Now', /Journey Now/.test(getComputedStyle(document.querySelector('.nav .brand-name')).fontFamily));
  const css = [...document.styleSheets[0].cssRules].map(x => x.cssText).join('\n');
  ok('нет Source Serif и Inter в стилях', !/Source Serif|'Inter'|"Inter"|\bInter,/.test(css));
  ok('не грузим файлы Source Serif и Inter', !performance.getEntriesByType('resource').some(e => /SourceSerif|Inter-/.test(e.name)));
  return r;
})()
