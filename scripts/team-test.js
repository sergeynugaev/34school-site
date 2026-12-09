// Фото команды, порядок и шрифт интерфейса. Вставить в консоль на открытом сайте. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  await new Promise(x => setTimeout(x, 800));
  const names = [...document.querySelectorAll('#team .person h3')].map(h => h.textContent);
  ok('порядок в команде: ' + names, names.join() === 'Юрий Сапрыкин,Сергей Нугаев,Янис Прошкинас');
  const imgs = [...document.querySelectorAll('#team .person img')];
  ok('у всех троих фото загружено', imgs.length === 3 && imgs.every(i => i.complete && i.naturalWidth > 300 && i.alt));
  const faces = [...document.querySelectorAll('.facepile .face')];
  ok('аватарки в том же порядке', faces.map(f => f.getAttribute('aria-label')).join() === 'Юрий Сапрыкин,Сергей Нугаев,Янис Прошкинас');
  ok('у аватарок фото', faces.every(f => { const i = f.querySelector('img'); return i && i.complete && i.naturalWidth > 0; }));
  const roles = [...document.querySelectorAll('#team .person .role')].map(e => e.textContent.trim());
  ok('роли: ' + roles, roles.join() === 'Маркетинг,Продукт,Предпринимательство');
  const h3 = document.querySelector('#team .person h3'), rl = document.querySelector('#team .person .role'), rs = getComputedStyle(rl);
  ok('имя мельче: ' + getComputedStyle(h3).fontSize, parseFloat(getComputedStyle(h3).fontSize) <= 24);
  ok('роль — чип', rs.backgroundColor !== 'rgba(0, 0, 0, 0)' && parseFloat(rs.borderTopLeftRadius) >= 6 && parseFloat(rs.paddingLeft) >= 8);
  const team = document.querySelector('#team .team'), ps = [...team.querySelectorAll('.person')].map(p => p.getBoundingClientRect());
  const oneRow = ps.every(b => Math.abs(b.top - ps[0].top) < 2);
  if (innerWidth < 1000) {
    ok('телефон/планшет: преподы в одну строку', oneRow);
    ok('телефон/планшет: боковой скролл', getComputedStyle(team).overflowX === 'auto' && team.scrollWidth > team.clientWidth + 20 && getComputedStyle(team).scrollSnapType.includes('x'));
    ok('страница не скроллится вбок', document.documentElement.scrollWidth === innerWidth);
    ok('карточка крупная и видно краешек следующей', ps[0].width >= 280 && ps[0].width < innerWidth * 0.92);
  } else ok('десктоп: три в ряд без скролла', oneRow && team.scrollWidth <= team.clientWidth + 1);
  const ui = ['.nav-links a', '.menu-pop a:not(.btn)', '.btn', '.cur', '.form input', '.face'];
  ui.forEach(s => { const el = document.querySelector(s); ok('Helvetica Neue: ' + s, el && /^"?Helvetica Neue/.test(getComputedStyle(el).fontFamily)); });
  return r;
})()
