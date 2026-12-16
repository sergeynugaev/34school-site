/**
 * Приёмник заявок с 34school.com → Google-таблица.
 * Как развернуть — apps-script/README.md.
 */

var SHEETS = {
  apply: { name: 'Заявки 13–17', fields: ['parent', 'teen', 'age', 'contact', 'country', 'idea'],
           titles: ['Имя родителя', 'Имя подростка', 'Возраст', 'Email или Telegram', 'Страна и город', 'Что хочется сделать'] },
  older: { name: 'Заявки 18–23', fields: ['name', 'age', 'contact', 'interest'],
           titles: ['Имя', 'Возраст', 'Email или Telegram', 'Что интересно'] },
  digest: { name: 'Подписка на дайджест', fields: ['email'],
           titles: ['Email'] }
};

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.botcheck) return json({ ok: true });          // ловушка для ботов
  var cfg = SHEETS[p.form];
  if (!cfg) return json({ ok: false, error: 'unknown form' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) { console.error('lock timeout', JSON.stringify(p)); return json({ ok: false, error: 'busy' }); }
  try {
    var sheet = getSheet(cfg);
    var row = [new Date()].concat(cfg.fields.map(function (f) { return clean(p[f]); }),
                                  [p.consent ? 'да' : 'нет', clean(p.page)]);
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

// Запустите один раз в редакторе (▶ setupSheets), чтобы листы появились сразу, а не с первой заявкой.
function setupSheets() {
  Object.keys(SHEETS).forEach(function (k) { getSheet(SHEETS[k]); });
}

function getSheet(cfg) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(cfg.name);
  if (!sheet) {
    sheet = ss.insertSheet(cfg.name);
    sheet.appendRow(['Дата'].concat(cfg.titles, ['Согласие', 'Страница']));
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, sheet.getLastColumn()).setFontWeight('bold');
  }
  return sheet;
}

// Защита от формул в ячейках (=, +, -, @ в начале строки) и слишком длинного текста.
function clean(v) {
  v = String(v == null ? '' : v).slice(0, 2000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
