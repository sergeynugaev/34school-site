// 3/4 school — переключатель валют и формы.
(function () {
  'use strict';

  // Цены меняются здесь. Суммы в € и $ условные, пересчитать перед запуском продаж.
  var PRICES = { rub: '50 000 ₽', eur: '€550', usd: '$640' };
  var buttons = document.querySelectorAll('.cur');
  var price = document.getElementById('price-value');
  var thumb = document.querySelector('.cur-thumb');

  function moveThumb(b) {
    if (!thumb) return;
    thumb.style.setProperty('--x', b.offsetLeft + 'px');
    thumb.style.setProperty('--w', b.offsetWidth + 'px');
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      moveThumb(b);
      price.textContent = PRICES[b.getAttribute('data-cur')];
      price.classList.remove('swap');
      void price.offsetWidth; // перезапуск анимации
      price.classList.add('swap');
    });
  });

  function placeThumb() {
    var on = document.querySelector('.cur[aria-pressed="true"]');
    if (on) moveThumb(on);
  }
  placeThumb();
  window.addEventListener('resize', placeThumb);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeThumb);
})();

// Формы → Google-таблица через Apps Script. Адрес — в <meta name="forms-endpoint">.
(function () {
  'use strict';

  var MSG = {
    invalid: 'Заполните, пожалуйста, отмеченные поля и поставьте галочку согласия.',
    ageApply: 'Первый поток для подростков 13–17 лет. Если вам 18–22, оставьте заявку в блоке для студентов ниже.',
    ageOlder: 'Эта заявка для тех, кому 18–22. Если вам 13–17, заполните заявку на первый поток выше.',
    soon: 'Приём заявок скоро откроется. Спасибо за интерес!',
    fail: 'Не получилось отправить. Проверьте интернет и попробуйте ещё раз.',
    sending: 'Отправляем…'
  };
  var DONE = {
    apply: ['Спасибо, заявка у нас', 'Скоро напишем вам, ответим на вопросы и пришлём ссылку на оплату.'],
    older: ['Спасибо, вы в списке', 'Напишем, когда откроем поток для студентов.'],
    pdf: ['Спасибо!', 'Пришлём программу на почту, как только она будет готова.']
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

// Заголовок: фраза меняется раз в 5 секунд; на десктопе ширина места подстраивается под фразу.
(function () {
  'use strict';
  var rot = document.querySelector('.rot');
  var items = document.querySelectorAll('.rot-item');
  if (!rot || items.length < 2) return;
  var desk = window.matchMedia('(min-width: 900px)');
  var i = 0;
  function fit() { rot.style.width = desk.matches ? items[i].getBoundingClientRect().width + 'px' : ''; }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  setInterval(function () {
    if (document.hidden) return;
    var prev = items[i];
    i = (i + 1) % items.length;
    prev.classList.remove('is-on');
    prev.classList.add('is-out');
    items[i].classList.remove('is-out');
    items[i].classList.add('is-on');
    fit();
    setTimeout(function () { prev.classList.remove('is-out'); }, 900);
  }, 5000);
})();
