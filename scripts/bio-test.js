// Тексты о преподавателях. Вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const t = e => e.textContent.replace(/\s+/g, ' ').trim();
  const card = n => [...document.querySelectorAll('#team .person')].find(p => t(p.querySelector('h3')) === n);
  const bio = n => { const c = card(n); return c ? [...c.querySelectorAll('p.badge, p.bio')].map(t) : []; };
  ok('Сергей', bio('Сергей Нугаев').join('|') === 'Сооснователь «Кружка» и «Яндекс Практикума».|Работал с adidas, Miro, Тинькофф, читал лекции в HSE Art&Design School. Герой выпуска Юрия Дудя «Как просвещение меняет провинцию».|Сейчас делает стартап Journey Now, персонального помощника для обучения.|Forbes «30 до 30», 2021');
  ok('Янис', bio('Янис Прошкинас').join('|') === 'Сооснователь и CEO «Страдариума», платформы по гуманитарным наукам: с 2022 года там вышло больше 60 курсов, их прошли 50 000+ человек.|До этого руководил гуманитарным факультетом в Skillbox.|Запустил «Страдариум» в 30 лет, поэтому не успел в Forbes.');
  ok('Юрий', bio('Юрий Сапрыкин').join('|') === 'Сооснователь «Страдающего Средневековья». Паблик, который он запустил в 2014 году студентом истфака ВШЭ, вырос в медиа с аудиторией больше миллиона человек, книгами, подкастами и настольной игрой.|Был шеф-редактором The Question.|Forbes «30 до 30», 2020');
  ok('абзацы разделены отступом', [...document.querySelectorAll('#team p.bio + p.bio')].every(p => parseFloat(getComputedStyle(p).marginTop) >= 6));
  ok('текст не вылезает из карточек', [...document.querySelectorAll('#team .person-info')].every(i => i.scrollHeight <= i.clientHeight + 1));
  return r;
})()
