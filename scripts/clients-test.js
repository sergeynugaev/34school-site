// «От создателей» и список клиентов. Вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const t = e => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const cr = [...document.querySelectorAll('#creators .creator')];
  const pr = cr.find(x => t(x.querySelector('b')) === 'Яндекс Практикум');
  ok('в «От создателей» есть Яндекс Практикум', !!pr);
  ok('подпись Практикума про 20 000+ и IT-профессию', pr && /20 000\+ .*новую IT-профессию/.test(t(pr.querySelector('span'))));
  const imgs = cr.map(x => x.querySelector('img.creator-logo'));
  ok('у каждого проекта логотип', cr.length === 4 && imgs.every(i => i && i.complete && i.naturalWidth > 0 && i.alt === ''));
  ok('логотипы одной высоты и слева от текста', imgs.every(i => { if (!i) return false; const r = i.getBoundingClientRect(), b = i.parentElement.querySelector('b').getBoundingClientRect(), t = i.parentElement.querySelector('span').getBoundingClientRect(); return Math.abs(r.height - imgs[0].getBoundingClientRect().height) < 1 && r.right <= b.left && r.right <= t.left && r.top < t.bottom && r.bottom > b.top; }));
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
