// «От создателей» и список клиентов. Вставить в консоль. Ожидается: все PASS.
(async () => {
  const cl_names = () => [...document.querySelectorAll('#team .clients-list .client')].map(e => e.textContent.trim());
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const t = e => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const cr = [...document.querySelectorAll('#creators .creator')];
  const nm = x => (x.querySelector('img.creator-logo') || {}).alt || '';
  const pr = cr.find(x => nm(x) === 'Яндекс Практикум');
  ok('в «От создателей» есть Яндекс Практикум', !!pr);
  ok('подпись Практикума про 20 000+ и IT-профессию', pr && /20 000\+ .*новую IT-профессию/.test(t(pr.querySelector('.creator-desc'))));
  const imgs = cr.map(x => x.querySelector('img.creator-logo'));
  ok('у каждого проекта логотип с названием в alt', cr.length === 4 && imgs.every(i => i && i.complete && i.naturalWidth > 0 && i.alt.length > 3));
  ok('отдельного заголовка нет', cr.every(x => !x.querySelector('b, h3, strong')));
  const mk = cr.map(x => x.querySelector('.creator-mark'));
  ok('логотипы в рамках одной высоты над описанием', mk.every(m => { if (!m) return false; const r = m.getBoundingClientRect(), i = m.querySelector('img').getBoundingClientRect(), d = m.parentElement.querySelector('.creator-desc').getBoundingClientRect(); return Math.abs(r.height - mk[0].getBoundingClientRect().height) < 1 && i.top >= r.top - 1 && i.bottom <= r.bottom + 1 && r.bottom <= d.top + 1; }));
  ok('Средневековье — горизонтальный логотип', /stradayushchee-h/.test(cr[2].querySelector('img').src) && cr[2].querySelector('img').naturalWidth > cr[2].querySelector('img').naturalHeight * 3);
  const urls = ['https://kruzhok.io/', 'https://stradarium.ru/', 'https://www.instagram.com/medieval_suffering/', 'https://practicum.yandex.ru/'];
  ok('каждый проект — ссылка в новой вкладке', cr.every((x, k) => { const a = x.querySelector('a.creator-link'); return a && a.href === urls[k] && a.target === '_blank' && /noopener/.test(a.rel); }));
  ok('Практикум — горизонтальный логотип', /practicum-h\.svg/.test(cr[3].querySelector('img').src) && cr[3].querySelector('img').naturalWidth > cr[3].querySelector('img').naturalHeight * 4);
  const ln = document.querySelector('#creators a.creator-link');
  const hov = [...document.styleSheets].flatMap(x => { try { return [...x.cssRules]; } catch (e) { return []; } }).filter(q => q.selectorText && /creator-link:hover::(before|after)/.test(q.selectorText));
  ok('ховер проектов — liquid glass: стеклянный ободок появляется при наведении', /conic-gradient/.test(getComputedStyle(ln, '::after').backgroundImage) && getComputedStyle(ln, '::after').opacity === '0' && hov.some(q => q.style.opacity === '1'));
  ok('в клиентах Harbour.Space Institute', cl_names().includes('Harbour.Space Institute') && !cl_names().includes('Harbour.Space University'));
  const lab = document.querySelector('#creators .creators-label');
  ok('заголовок по центру', getComputedStyle(lab).textAlign === 'center' && Math.abs((lab.getBoundingClientRect().left + lab.getBoundingClientRect().right) / 2 - innerWidth / 2) < 2);
  const bc = getComputedStyle(document.querySelector('#creators')).borderTopColor.match(/[\d.]+/g).map(Number);
  ok('обводка полосы серая и деликатная', !(bc[0] < 60 && bc[1] < 60 && bc[2] < 60 && (bc[3] ?? 1) > .6));
  const cl = [...document.querySelectorAll('#team .clients-list .client')];
  const names = cl.map(t);
  ok('в клиентах нет Практикума', !names.some(n => /Практикум/.test(n)));
  ok('в клиентах есть Strelka Institute и Учитель для России', names.includes('Strelka Institute') && names.includes('Учитель для России'));
  const cs = cl.map(e => getComputedStyle(e));
  ok('клиенты — чипы с обводкой и скруглением', cl.length >= 8 && cs.every(s => parseFloat(s.borderTopWidth) >= 1 && parseFloat(s.borderTopLeftRadius) >= 5 && s.backgroundColor === 'rgba(0, 0, 0, 0)'));
  ok('обводки разного цвета', new Set(cs.map(s => s.borderTopColor)).size >= 5);
  ok('страница не скроллится вбок', document.documentElement.scrollWidth === innerWidth);
  return r;
})()
