// Первый экран, полоса «От создателей», начало блока команды. Вставить в консоль (вверху страницы). Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const t = e => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  await document.fonts.ready; scrollTo(0, 0); await new Promise(x => setTimeout(x, 400));
  const h1 = document.querySelector('h1');
  ok('заголовок: Месяц, чтобы понять, куда двигаться', t(h1) === 'Месяц, чтобы понять, куда двигаться');
  ok('«куда двигаться» выделено синим', t(h1.querySelector('em')) === 'куда двигаться');
  ok('без сменяющихся фраз', !document.querySelector('.rot'));
  const lead = [...document.querySelectorAll('.hero .lead')].map(t);
  ok('первый абзац про AI и профессии', lead[0] === 'Месяц проектной работы, чтобы понять, как AI меняет мир и профессии. Участники собирают свой сайт, приложение, инструмент или игру и пробуют себя в разных ролях.');
  ok('второй абзац: Мы втроём', lead[1] === 'Мы втроём ведём каждую встречу, делимся перспективой и поддерживаем в том, что по-настоящему интересно.');
  ok('заголовок — Helvetica Neue', /^"?Helvetica Neue/.test(getComputedStyle(h1).fontFamily));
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
