// Первый экран, полоса «От создателей», начало блока команды. Вставить в консоль (вверху страницы). Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const t = e => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  await document.fonts.ready; scrollTo(0, 0); await new Promise(x => setTimeout(x, 400));
  const h1 = document.querySelector('h1');
  ok('заголовок: Месяц, чтобы понять, куда двигаться', t(h1) === 'Месяц, чтобы понять, куда двигаться');
  ok('весь заголовок чёрный, без выделения', !h1.querySelector('em') && [...h1.querySelectorAll('*')].every(e => getComputedStyle(e).color === getComputedStyle(h1).color));
  const lh = parseFloat(getComputedStyle(h1).lineHeight);
  ok('на десктопе «куда двигаться» во второй строке', innerWidth < 900 || Math.round(h1.getBoundingClientRect().height / lh) === 2 && /понять,$/.test(h1.innerText.split('\n')[0].trim()));
  const ls = [...document.querySelectorAll('.hero .lead')].map(p => p.getBoundingClientRect());
  ok('на десктопе подзаголовок в два столбца', innerWidth < 900 || (ls.length === 2 && Math.abs(ls[0].top - ls[1].top) < 2 && ls[1].left > ls[0].right));
  ok('на телефоне — один столбец', innerWidth >= 900 || ls[1].top > ls[0].bottom - 1);
  ok('без сменяющихся фраз', !document.querySelector('.rot'));
  const lead = [...document.querySelectorAll('.hero .lead')].map(t);
  ok('первый абзац про AI и профессии', lead[0] === 'Месяц проектной работы, чтобы понять, как AI меняет мир и профессии. Участники собирают свой сайт, приложение, инструмент или игру и пробуют себя в разных ролях.');
  ok('второй абзац: Мы втроём', lead[1] === 'Мы втроём ведём каждую встречу, делимся перспективой и поддерживаем в том, что по-настоящему интересно.');
  ok('заголовок — Helvetica Neue', /^"?Helvetica Neue/.test(getComputedStyle(h1).fontFamily));
  const rows = [...document.querySelectorAll('.hero .chips')].map(u => [...u.children].map(t).join('|'));
  ok('два ряда чипов', rows.join(' / ') === 'Онлайн-буткэмп|Для подростков 13–17 лет|Старт 1 февраля 2027 / 12 человек на поток|14 часов занятий|1:1 личная сессия');
  ok('плашек 12 мест / по 4 / 1:1 нет', !document.querySelector('.hero .stats, .hero .stat'));
  const hb = document.querySelector('.hero').getBoundingClientRect(), ib = document.querySelector('.hero-inner').getBoundingClientRect(), navb = document.querySelector('.nav').getBoundingClientRect().bottom;
  ok('первый экран на всю высоту окна (' + Math.round(hb.height) + ')', hb.height >= innerHeight - 1);
  const mid = (navb + innerHeight) / 2, cmid = (ib.top + ib.bottom) / 2;
  ok('текст по центру экрана (сдвиг ' + Math.round(cmid - mid) + ')', Math.abs(cmid - mid) < 40);
  const hero = document.querySelector('.hero'), band = hero.nextElementSibling;
  ok('сразу после первого экрана — «От создателей»', band && band.id === 'creators' && /^От создателей/i.test(t(band.querySelector('.creators-label'))));
  const items = band ? [...band.querySelectorAll('.creator')].map(e => t(e.querySelector('b')) + ' — ' + t(e.querySelector('span'))) : [];
  ok('три проекта: ' + items.length, items.join('|') === 'Кружок — Обучили 400+ подростков 13–17 лет|Страдариум — 50 000+ прошедших курсы|Страдающее Средневековье — Медиа-проект, 1 000 000+ подписчиков');
  const team = band && band.nextElementSibling;
  ok('дальше блок про нас', team && team.id === 'team');
  ok('он открывается текстом про программы', t(team && team.querySelector('h2')) === 'Делали образовательные программы для онлайн-платформ, школ, музеев и университетов');
  ok('цифры проектов не повторяются в блоке команды', !team.querySelector('.big'));
  return r;
})()
