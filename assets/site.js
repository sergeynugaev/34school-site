// 3/4 school — переключатель валют и формы.
(function () {
  'use strict';

  // Цены меняются здесь. Суммы в € и $ условные, пересчитать перед запуском продаж.
  var PRICES = { rub: '50 000 ₽', eur: '€550', usd: '$640' };
  var buttons = document.querySelectorAll('.cur');
  var price = document.getElementById('price-value');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      price.textContent = PRICES[b.getAttribute('data-cur')];
    });
  });
})();
