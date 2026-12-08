// Проверка первого экрана и анимаций: открыть сайт локально, вставить в консоль. Ожидается: все строки PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const wait = ms => new Promise(x => setTimeout(x, ms));
  const h1 = document.querySelector('h1');
  ok('h1 = короткий заголовок', h1 && h1.querySelector('.sr-only').textContent.trim() === 'Месяц проектной работы, чтобы понять, куда двигаться, как AI меняет мир и профессии и в чём моя сила');
  const w = document.querySelector('.nav .brand');
  ok('Welcome to the 3/4 school в шапке', w && /Welcome to the\s*3\/4 school/.test(w.textContent.replace(/\s+/g, ' ')));
  ok('3/4 School шрифтом Journey Now', w && /Journey Now/.test(getComputedStyle(w.querySelector('.brand-name')).fontFamily));
  const lead = document.querySelector('.hero .lead');
  const faces = lead && lead.querySelectorAll('.facepile a[href="#team"]');
  ok('3 аватарки в лиде ведут к команде', faces && faces.length === 3);
  ok('аватарки стоят после «Мы втроём»', lead && /Мы втроём\s*$/.test(lead.innerHTML.split('<span class="facepile')[0].replace(/<[^>]+>/g, '')));
  ok('у аватарок есть подписи', faces && [...faces].every(a => a.getAttribute('aria-label')));
  const blur = document.querySelector('.scroll-blur');
  ok('полоса размытия сверху', blur && getComputedStyle(blur).position === 'fixed');
  // Валюта: бегунок едет к нажатой кнопке
  const thumb = document.querySelector('.cur-thumb');
  ok('бегунок валют есть', !!thumb);
  if (thumb) {
    const eur = document.querySelector('[data-cur=eur]');
    eur.click(); await wait(450);
    const a = thumb.getBoundingClientRect(), b = eur.getBoundingClientRect();
    ok('бегунок под EUR', Math.abs(a.left - b.left) < 2 && Math.abs(a.width - b.width) < 2);
    ok('цена €550', document.getElementById('price-value').textContent.trim() === '€550');
    document.querySelector('[data-cur=rub]').click(); await wait(450);
  }
  // FAQ: плавное раскрытие (высота меняется постепенно)
  const d = document.querySelector('.faq details');
  d.querySelector('summary').click(); await wait(60);
  const mid = d.getBoundingClientRect().height; await wait(500);
  const end = d.getBoundingClientRect().height;
  ok('FAQ открывается', d.open);
  ok('FAQ раскрывается плавно', mid < end - 4);
  d.querySelector('summary').click(); await wait(500);
  ok('FAQ закрывается', !d.open);
  return r;
})()
