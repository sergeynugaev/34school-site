// Плоские кнопки и карточки, liquid glass только на том, что лежит поверх контента. Вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const cs = (e, p) => getComputedStyle(e, p);
  const blur = s => /blur/.test(s.backdropFilter || s.webkitBackdropFilter || '');
  const rgba = x => (x.match(/[\d.]+/g) || []).map(Number);
  const hue = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m;
    if (!d) return 0; let h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return Math.round(h * 60 + 360) % 360; };
  const btn = document.querySelector('.hero .btn:not(.btn--ghost)'), s = cs(btn), bg = rgba(s.backgroundColor);
  ok('основная кнопка плоская: без стекла, теней, контура', !blur(s) && s.boxShadow === 'none' && cs(btn, '::after').content === 'none' && cs(btn, '::before').content === 'none');
  ok('основная — сплошной тёмно-синий ' + hue(bg) + '°', (bg[3] === undefined || bg[3] === 1) && hue(bg) >= 214 && hue(bg) <= 228 && s.color === 'rgb(255, 255, 255)');
  const g = document.querySelector('.hero .btn--ghost'), gs = cs(g);
  ok('вторая кнопка плоская', !blur(gs) && gs.boxShadow === 'none' && cs(g, '::after').content === 'none');
  for (const sel of ['.nav', '.menu-pop', '.person-info']) {
    const el = document.querySelector(sel);
    ok('liquid glass: ' + sel, el && blur(cs(el)) && /conic-gradient/.test(cs(el, '::after').backgroundImage));
  }
  for (const sel of ['.stat', '.tile', '.form', '.price', '.voice', '.clients']) {
    const el = document.querySelector(sel);
    ok('плоская карточка без стекла: ' + sel, el && !blur(cs(el)));
  }
  return r;
})()
