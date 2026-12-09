// Расписание: недели строками, встречи и домашка — в одну строку. Вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const t = e => (e ? e.textContent.replace(/\s+/g, ' ').trim() : '');
  const s = document.querySelector('#program .sched');
  ok('есть расписание', !!s);
  const rows = [...s.querySelectorAll('.sched-row')];
  ok('4 недели', rows.length === 4);
  ok('названия недель', rows.map(x => t(x.querySelector('.sched-week h3'))).join('|') === 'Идея: зачем и для кого|Первая версия|Дизайн и упаковка|Рассказать о проекте');
  ok('в каждой неделе: встреча 1, домашка, встреча 2', rows.every(x => [...x.querySelectorAll('.sched-cell .sched-label')].map(t).join('|').startsWith('Встреча 1') && x.querySelectorAll('.sched-cell').length === 3));
  ok('финал — демо-день выделен', /Демо-день/.test(t(rows[3].querySelector('.sched-cell--final'))));
  const bars = [...document.querySelectorAll('#program .sched-bar')].map(t);
  ok('до старта и после демо-дня — отдельные плашки', bars.length === 2 && /^До старта Знакомство/.test(bars[0]) && /^После демо-дня Личная сессия/.test(bars[1]));
  const wide = innerWidth >= 900;
  const oneLine = x => { const b = [x.querySelector('.sched-week'), ...x.querySelectorAll('.sched-cell')].map(e => e.getBoundingClientRect().top); return b.every(v => Math.abs(v - b[0]) < 2); };
  ok(wide ? 'десктоп: неделя и три ячейки в одну строку' : 'телефон: ячейки друг под другом', wide ? rows.every(oneLine) : rows.every(x => !oneLine(x)));
  ok('страница не скроллится вбок', document.documentElement.scrollWidth === innerWidth);
  ok('старой вертикальной ленты нет', !document.querySelector('#program .timeline'));
  return r;
})()
