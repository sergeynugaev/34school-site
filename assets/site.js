// 3/4 school — переключатель валют и формы.
(function () {
  'use strict';

  // Цены меняются здесь. Суммы в € и $ условные, пересчитать перед запуском продаж.
  var PRICES = { rub: '50 000 ₽', eur: '€550', usd: '$640' };
  var group = document.querySelector('[data-pills="price"]');
  var price = document.getElementById('price-value');
  if (!group || !price) return;
  group.addEventListener('pills:change', function (e) {
    price.textContent = PRICES[e.detail.tab.getAttribute('data-cur')];
    price.classList.remove('swap');
    void price.offsetWidth; // перезапуск анимации
    price.classList.add('swap');
  });
})();

// Формы → Google-таблица через Apps Script. Адрес — в <meta name="forms-endpoint">.
(function () {
  'use strict';

  var MSG = {
    invalid: 'Заполните, пожалуйста, отмеченные поля и поставьте галочку согласия.',
    ageApply: 'Первый поток для подростков 13–17 лет. Если вам 18–23, оставьте заявку на поток для студентов.',
    ageOlder: 'Эта заявка для тех, кому 18–23. Если вам 13–17, заполните основную заявку.',
    soon: 'Приём заявок скоро откроется. Спасибо за интерес!',
    fail: 'Не получилось отправить. Проверьте интернет и попробуйте ещё раз.',
    sending: 'Отправляем…'
  };
  var DONE = {
    apply: ['Спасибо, заявка у нас', 'Скоро напишем вам, ответим на вопросы и пришлём ссылку на оплату.'],
    older: ['Спасибо, вы в списке', 'Напишем, когда откроем поток для студентов.'],
    pdf: ['Спасибо, вы подписаны', 'Будем присылать новости 3/4 school.']
  };

  function endpoint() {
    var m = document.querySelector('meta[name="forms-endpoint"]');
    return m ? m.content.trim() : '';
  }

  function say(form, text) {
    var n = form.querySelector('.form-note');
    n.textContent = text;
    n.hidden = false;
    n.classList.remove('show');
    void n.offsetWidth;
    n.classList.add('show');
  }

  function invalidFields(form) {
    var bad = [];
    form.querySelectorAll('[required]').forEach(function (el) {
      var empty = el.type === 'checkbox' ? !el.checked : !el.value.trim();
      var wrong = !empty && el.checkValidity && !el.checkValidity();
      el.setAttribute('aria-invalid', empty || wrong ? 'true' : 'false');
      if (empty || wrong) bad.push(el);
    });
    return bad;
  }

  function showDone(form) {
    var kind = form.getAttribute('data-form');
    var box = document.createElement('div');
    box.className = 'form-done glass';
    box.setAttribute('data-form-done', kind);
    if (form.id) box.id = form.id;
    box.setAttribute('role', 'status');
    var h = document.createElement('h3');
    h.textContent = DONE[kind][0];
    var p = document.createElement('p');
    p.className = 'muted';
    p.textContent = DONE[kind][1];
    box.appendChild(h);
    box.appendChild(p);
    form.replaceWith(box);
  }

  document.querySelectorAll('form[data-form]').forEach(function (form) {
    var busy = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;

      if (form.botcheck && form.botcheck.value) { showDone(form); return; } // ловушка для ботов

      var bad = invalidFields(form);
      if (bad.length) {
        var age = form.age;
        var ageOut = age && bad.indexOf(age) !== -1 && age.value.trim() && age.validity.rangeOverflow + age.validity.rangeUnderflow;
        say(form, ageOut && bad.length === 1 ? (form.getAttribute('data-form') === 'older' ? MSG.ageOlder : MSG.ageApply) : MSG.invalid);
        bad[0].focus();
        return;
      }

      var url = endpoint();
      if (!url) { say(form, MSG.soon); return; }

      var data = new URLSearchParams(new FormData(form));
      data.set('form', form.getAttribute('data-form'));
      data.set('page', location.href);
      data.delete('botcheck');

      var btn = form.querySelector('button[type="submit"]');
      busy = true;
      btn.disabled = true;
      say(form, MSG.sending);

      // no-cors: ответ Apps Script прочитать нельзя, но запрос доходит; ошибка сети всё равно отклоняет промис.
      fetch(url, { method: 'POST', mode: 'no-cors', body: data })
        .then(function () { showDone(form); })
        .catch(function () { say(form, MSG.fail); })
        .then(function () { busy = false; btn.disabled = false; });
    });
  });
})();

// Плавное раскрытие FAQ и тень у шапки при прокрутке.
(function () {
  'use strict';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('.faq details').forEach(function (d) {
    var summary = d.querySelector('summary');
    var anim = null;
    summary.addEventListener('click', function (e) {
      if (calm || !d.animate) return; // браузер откроет сам, без анимации
      e.preventDefault();
      var from = d.offsetHeight;
      if (anim) anim.cancel();
      var opening = !d.open || d.classList.contains('closing');
      d.classList.toggle('closing', !opening);
      if (opening) d.open = true;
      var to = opening ? d.scrollHeight : summary.offsetHeight;
      anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
      anim.onfinish = function () {
        anim = null;
        if (!opening) { d.open = false; d.classList.remove('closing'); }
      };
    });
  });

  var wrap = document.querySelector('.nav-wrap');
  function onScroll() {
    var on = window.scrollY > 24;
    wrap.classList.toggle('scrolled', on);
    document.documentElement.classList.toggle('is-scrolled', on);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// Бургер-меню: открыть, закрыть по Esc, клику мимо и клику по пункту.
(function () {
  'use strict';
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('site-menu');
  if (!burger || !menu) return;

  function setOpen(open, returnFocus) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню сайта');
    menu.classList.toggle('open', open);
    if (open) {
      var first = menu.querySelector('a');
      setTimeout(function () { first.focus({ preventScroll: true }); }, 30);
    } else if (returnFocus) {
      burger.focus();
    }
  }
  function isOpen() { return burger.getAttribute('aria-expanded') === 'true'; }

  burger.addEventListener('click', function () { setOpen(!isOpen(), false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false, false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) setOpen(false, true); });
  document.addEventListener('click', function (e) {
    if (isOpen() && !menu.contains(e.target) && !burger.contains(e.target)) setOpen(false, false);
  });
})();

// Заголовок: третья строка меняется раз в 5 секунд.
(function () {
  'use strict';
  var items = document.querySelectorAll('.rot-item');
  if (items.length < 2) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i = 0;
  setInterval(function () {
    if (document.hidden) return;
    var prev = items[i];
    i = (i + 1) % items.length;
    prev.classList.remove('is-on');
    prev.classList.add('is-out');
    items[i].classList.remove('is-out');
    items[i].classList.add('is-on');
    setTimeout(function () { prev.classList.remove('is-out'); }, 900);
  }, 5000);
})();

// Программа: полосы свёрнуты, раскрываются по клику на любую часть полосы.
(function () {
  'use strict';
  document.querySelectorAll('.prog .band').forEach(function (band) {
    var btn = band.querySelector('.band-title button');
    var fold = band.querySelector('.band-fold');
    function set(open) {
      band.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      fold.inert = !open;
    }
    set(false);
    band.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      set(!band.classList.contains('is-open'));
    });
  });
})();

// Правила — плашки-ступеньки, как знаки форматов: на плашке начало фразы, продолжение появляется под знаком
// при наведении, фокусе или тапе. Плашки выстроены от коротких к длинным, поэтому знак расширяется книзу.
(function () {
  'use strict';
  var list = document.querySelector('.section--rules .rules');
  var note = document.querySelector('.section--rules .rules-note');
  if (!list || !note) return;
  var items = [].slice.call(list.children);
  items.sort(function (a, b) { return a.querySelector('b').textContent.length - b.querySelector('b').textContent.length; })
    .forEach(function (li) { list.appendChild(li); });
  list.classList.add('is-tiles');
  note.hidden = false;
  var cur = null;
  function show(li) {
    if (cur === li) return;
    if (cur) cur.classList.remove('is-on');
    cur = li; li.classList.add('is-on');
    var more = li.querySelector('.rule-more');
    note.innerHTML = '';
    var b = document.createElement('b'); b.textContent = li.querySelector('b').textContent;
    note.appendChild(b);
    if (more) note.appendChild(document.createTextNode(' ' + more.textContent));
  }
  items.forEach(function (li) {
    li.tabIndex = 0;
    li.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(li); });
    li.addEventListener('focus', function () { show(li); });
    li.addEventListener('click', function () { show(li); });
  });
  show(list.children[0]);
})();

// Переключатель-«пилюли»: .pills > .pill + .pills-ind. Панели (role=tabpanel из aria-controls) переключает сам,
// остальным сообщает событием pills:change с { index, tab }.
(function () {
  [].forEach.call(document.querySelectorAll('.pills'), function (group) {
    var tabs = [].slice.call(group.querySelectorAll('.pill'));
    var ind = group.querySelector('.pills-ind');
    if (!tabs.length || !ind) return;
    var panels = tabs.map(function (t) {
      var el = document.getElementById(t.getAttribute('aria-controls') || '');
      return el && el.getAttribute('role') === 'tabpanel' ? el : null;
    });
    var cur = Math.max(0, tabs.findIndex(function (t) { return t.classList.contains('is-on'); }));
    function place() {
      var t = tabs[cur];
      ind.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
      ind.style.width = t.offsetWidth + 'px';
      ind.style.height = t.offsetHeight + 'px';
    }
    function select(i, focus, silent) {
      cur = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) {
        var on = k === cur;
        t.classList.toggle('is-on', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (panels[k]) panels[k].classList.toggle('is-on', on);
      });
      place();
      if (focus) tabs[cur].focus();
      if (!silent) group.dispatchEvent(new CustomEvent('pills:change', { detail: { index: cur, tab: tabs[cur] } }));
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { if (k !== cur) select(k); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(cur + 1, true); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(cur - 1, true); }
        else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
        else if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
      });
    });
    group.classList.add('is-js');
    var holder = group.closest('.pick');
    if (holder) holder.classList.add('is-js'); // панели форматов прячутся только при живом JS
    ind.style.transition = 'none';
    select(cur, false, true);
    void ind.offsetWidth;
    ind.style.transition = '';
    window.addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  });
})();

// Вопросы и правила: большой переключатель над секцией
(function () {
  var section = document.querySelector('.section--rules');
  var seg = section && section.querySelector('.seg');
  if (!seg) return;
  var tabs = [].slice.call(seg.querySelectorAll('.seg-tab'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
  var ind = seg.querySelector('.seg-ind');
  var cur = 0;
  function place() {
    var t = tabs[cur];
    ind.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
    ind.style.width = t.offsetWidth + 'px';
    ind.style.height = t.offsetHeight + 'px';
  }
  function select(i, focus) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach(function (t, k) {
      var on = k === cur;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panels[k].classList.toggle('is-on', on);
    });
    place();
    if (focus) tabs[cur].focus();
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { select(k); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); select(cur + 1, true); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); select(cur - 1, true); }
    });
  });
  // Ссылки #faq и #rules ведут в одну секцию и включают нужную вкладку.
  function byHash(scroll) {
    var h = location.hash;
    if (h !== '#rules' && h !== '#faq') return;
    select(h === '#rules' ? 1 : 0);
    if (scroll) section.scrollIntoView({ block: 'start' });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#rules"],a[href="#faq"]');
    if (!a) return;
    select(a.getAttribute('href') === '#rules' ? 1 : 0);
    if (a.getAttribute('href') === '#rules') { e.preventDefault(); history.pushState(null, '', '#rules'); section.scrollIntoView({ block: 'start' }); }
  });
  window.addEventListener('hashchange', function () { byHash(true); });
  section.classList.add('is-tabs');
  ind.style.transition = 'none';
  select(0);
  byHash(location.hash === '#rules');
  void ind.offsetWidth;
  ind.style.transition = '';
  window.addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();

// Заявка для 18–23: форма открывается поверх основной и закрывается крестиком или Esc
(function () {
  'use strict';
  var wrap = document.querySelector('.apply-wrap');
  var pop = document.getElementById('older');
  if (!wrap || !pop) return;
  wrap.classList.add('is-js');
  var back = null;
  function open(e) {
    if (e) e.preventDefault();
    back = document.activeElement;
    wrap.classList.add('is-older');
    var top = wrap.getBoundingClientRect().top;
    if (top < 80 || top > innerHeight * 0.6) wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(function () { var f = pop.querySelector('input,select,textarea'); if (f) f.focus({ preventScroll: true }); }, 260);
  }
  function close() {
    if (!wrap.classList.contains('is-older')) return;
    wrap.classList.remove('is-older');
    if (back && back.focus) back.focus({ preventScroll: true });
  }
  document.querySelectorAll('a[href="#older"]').forEach(function (a) { a.addEventListener('click', open); });
  pop.querySelector('.older-close').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  if (location.hash === '#older') open();
})();

// Пресса: логотипы — вкладки. Клик выбирает издание, справа меняется превью статьи.
(function () {
  var box = document.querySelector('.press');
  if (!box) return;
  var tabs = [].slice.call(box.querySelectorAll('.press-logo'));
  var cur = 0;
  function pick(i, focus) {
    if (i === cur && !focus) return;
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-on', on);
    });
    cur = i;
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, k) {
    t.addEventListener('click', function () { pick(k); });
    t.addEventListener('keydown', function (e) {
      var n = tabs.length, d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) { e.preventDefault(); pick((k + d + n) % n, true); }
      else if (e.key === 'Home') { e.preventDefault(); pick(0, true); }
      else if (e.key === 'End') { e.preventDefault(); pick(n - 1, true); }
    });
  });
  box.classList.add('is-js');
  requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('is-ready'); }); });
})();

// Аватарки «Мы»: на сенсорных экранах касание только показывает имя (без перехода к секции ведущих).
(function () {
  var faces = [].slice.call(document.querySelectorAll('.facepile .face'));
  if (!faces.length) return;
  var touch = window.matchMedia('(hover: none)');
  function hide() { faces.forEach(function (f) { f.classList.remove('is-tip'); }); }
  faces.forEach(function (f) {
    f.addEventListener('click', function (e) {
      if (!touch.matches) return;
      e.preventDefault();
      var on = f.classList.contains('is-tip');
      hide();
      if (!on) f.classList.add('is-tip');
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.facepile')) hide(); });
  window.addEventListener('scroll', hide, { passive: true });
})();

// Клиенты: бегущая строка справа налево. Список повторён трижды, позиция переносится на ширину одной копии — лента бесконечная в обе стороны.
// Самодвижение идёт через transform (субпиксельно и плавно), а не через scrollLeft, который округляется до пикселя и дёргается.
// Когда трогают пальцем или колесом, сдвиг переносится в scrollLeft, и лента крутится нативно, с инерцией; потом снова едет сама.
(function () {
  var list = document.querySelector('.clients-list');
  if (!list) return;
  var box = document.createElement('div');
  box.className = 'clients-marquee';
  list.parentNode.insertBefore(box, list);
  box.appendChild(list);
  var items = [].slice.call(list.children);
  for (var c = 0; c < 2; c++) items.forEach(function (li) {
    var k = li.cloneNode(true); k.setAttribute('aria-hidden', 'true'); list.appendChild(k);
  });
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var speed = 36;            // px в секунду
  var set = 0, shift = 0, last = 0, user = false, touching = false, hold = 0;
  function measure() { set = list.children[items.length].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left; } // ширина копии вместе с промежутком
  function inRange(p) { if (!set) return p; while (p >= set * 2) p -= set; while (p < set) p += set; return p; }
  function draw() { list.style.transform = shift ? 'translate3d(' + (-shift) + 'px,0,0)' : ''; }
  function fold() {          // перенести сдвиг в нативный скролл перед ручной прокруткой
    if (shift) { box.scrollLeft = inRange(box.scrollLeft + shift); shift = 0; draw(); }
  }
  function grab(until) { fold(); user = true; hold = until; }
  measure(); box.scrollLeft = set;
  box.addEventListener('touchstart', function () { touching = true; grab(Infinity); }, { passive: true });
  function release() { touching = false; hold = performance.now() + 1200; }
  box.addEventListener('touchend', release, { passive: true });
  box.addEventListener('touchcancel', release, { passive: true });
  box.addEventListener('wheel', function () { grab(performance.now() + 1200); }, { passive: true });
  box.addEventListener('scroll', function () {
    if (user && !touching) hold = Math.max(hold, performance.now() + 900); // инерция ещё крутит
  }, { passive: true });
  function remeasure() {
    var f = set ? (box.scrollLeft + shift) / set : 1; measure(); shift = 0; draw(); box.scrollLeft = inRange(f * set);
  }
  window.addEventListener('resize', remeasure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure); // шрифт догрузился — ширины чипов поменялись
  // Едет только пока видна: постоянная анимация вне экрана заставляет Safari пересобирать слои, и соседние блоки (пилюли) дёргаются
  var seen = true, raf = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting;
    if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); }
  }).observe(box);
  function tick(t) {
    raf = 0;
    if (!seen) return;
    var dt = last ? Math.min(t - last, 50) / 1000 : 0; last = t;
    if (user && t > hold) {  // рука отпустила и инерция кончилась: вернуть позицию в середину ленты
      user = false; var s = box.scrollLeft, w = inRange(s); if (w !== s) box.scrollLeft = w;
    }
    if (!user && !still && !document.hidden) {
      shift += speed * dt;
      if (box.scrollLeft + shift >= set * 2) shift -= set;
      draw();
    }
    raf = requestAnimationFrame(tick);
  }
  raf = requestAnimationFrame(tick);
})();

// Стопки слов в «Что получится»: на телефоне каждая растягивается до краёв колонки (подгоняем размер шрифта, вся вёрстка стопки в em).
(function () {
  var stage = document.querySelector('.pick-stage');
  var stacks = [].slice.call(document.querySelectorAll('.stack'));
  if (!stage || !stacks.length) return;
  var mq = window.matchMedia('(max-width:640px)');
  function fit() {
    stacks.forEach(function (s) { s.style.fontSize = ''; });
    if (!mq.matches) return;
    var avail = stage.clientWidth;
    stacks.forEach(function (s) {
      var w = s.getBoundingClientRect().width, fs = parseFloat(getComputedStyle(s).fontSize);
      if (w) s.style.fontSize = Math.min(fs * avail / w, 22).toFixed(2) + 'px';
    });
  }
  fit();
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

// Шапка уходит вверх, когда логотип в футере доезжает до неё (иначе она закрывает небо с логотипом).
(function () {
  var nav = document.querySelector('.nav-wrap'), logo = document.querySelector('.footer .foot-logo');
  if (!nav || !logo) return;
  var ticking = false;
  function check() {
    ticking = false;
    var away = logo.getBoundingClientRect().top < nav.offsetHeight + 12;
    if (nav.contains(document.activeElement)) away = false; // не прячем, пока в шапке фокус
    nav.classList.toggle('is-away', away);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
  window.addEventListener('resize', check);
  check();
})();

