// Проверка мобильной шапки, бургер-меню и фона. Открыть сайт на ширине 375, вставить в консоль. Ожидается: все PASS.
(async () => {
  const r = []; const ok = (n, c) => r.push((c ? 'PASS ' : 'FAIL ') + n);
  const wait = ms => new Promise(x => setTimeout(x, ms));
  document.documentElement.style.scrollBehavior = 'auto';
  const nav = document.querySelector('.nav'), brand = nav.querySelector('.brand'), lead = brand.querySelector('.brand-lead');
  const op = el => +getComputedStyle(el).opacity;
  scrollTo(0, 0); await wait(900);
  const nl = nav.getBoundingClientRect().left;
  ok('телефон наверху: надпись слева', brand.getBoundingClientRect().left - nl < 30);
  ok('телефон наверху: «Welcome to the» видно', op(lead) > 0.9);
  const burger = nav.querySelector('.burger');
  ok('бургер есть и виден', burger && burger.offsetWidth >= 44 && op(burger) > 0.9);
  ok('бургер правее кнопки заявки', burger && burger.getBoundingClientRect().left >= nav.querySelector('.nav-cta').getBoundingClientRect().right - 1);
  ok('ничего не наезжает: надпись левее бургера', burger && brand.getBoundingClientRect().right < burger.getBoundingClientRect().left);
  const menu = document.getElementById(burger && burger.getAttribute('aria-controls'));
  ok('меню связано с бургером, закрыто', menu && burger.getAttribute('aria-expanded') === 'false' && getComputedStyle(menu).visibility === 'hidden');
  burger.click(); await wait(450);
  ok('клик: меню открыто', burger.getAttribute('aria-expanded') === 'true' && getComputedStyle(menu).visibility === 'visible' && op(menu) > 0.9);
  ok('в меню все разделы', ['#team', '#how', '#program', '#price', '#faq', '#apply'].every(h => menu.querySelector(`a[href="${h}"]`)));
  ok('фокус ушёл в меню', menu.contains(document.activeElement));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(450);
  ok('Esc закрывает', burger.getAttribute('aria-expanded') === 'false' && getComputedStyle(menu).visibility === 'hidden');
  ok('фокус вернулся на бургер', document.activeElement === burger);
  burger.click(); await wait(400);
  menu.querySelector('a[href="#price"]').click(); await wait(900);
  ok('клик по пункту закрывает меню', burger.getAttribute('aria-expanded') === 'false');
  ok('и прокручивает к разделу', Math.abs(document.getElementById('price').getBoundingClientRect().top) < 140);
  await wait(400);
  ok('после скролла: «Welcome to the» схлопнулось', op(lead) < 0.1);
  scrollTo(0, 0); await wait(800);
  // Цвета у краёв экрана
  const W = innerWidth, blobs = [...document.querySelectorAll('.hero .aurora > i')];
  const cx = b => { const x = b.getBoundingClientRect(); return (x.left + x.right) / 2 / W; };
  ok('цветные пятна у краёв, центр чистый', blobs.length >= 3 && blobs.every(b => cx(b) < 0.2 || cx(b) > 0.8));
  ok('есть зернистость', !!document.querySelector('.hero .grain'));
  ok('нет горизонтальной прокрутки', document.documentElement.scrollWidth === W);
  return r;
})()
