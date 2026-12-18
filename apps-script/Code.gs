/**
 * Приёмник заявок с 34school.com → Google-таблица + уведомление в Telegram.
 * Как развернуть — apps-script/README.md.
 *
 * Токен бота и чат хранятся в свойствах скрипта (Настройки проекта → Свойства скрипта),
 * а не в коде: TELEGRAM_TOKEN и TELEGRAM_CHAT_ID.
 */

var SHEETS = {
  apply: { name: 'Заявки 13–17', tg: '🟢 Новая заявка 13–17', fields: ['parent', 'teen', 'age', 'contact', 'country', 'idea'],
           titles: ['Имя родителя', 'Имя подростка', 'Возраст', 'Email или Telegram', 'Страна и город', 'Что хочется сделать'] },
  older: { name: 'Заявки 18–23', tg: '🔵 Новая заявка 18–23', fields: ['name', 'age', 'contact', 'interest'],
           titles: ['Имя', 'Возраст', 'Email или Telegram', 'Что интересно'] },
  digest: { name: 'Подписка на дайджест', tg: '✉️ Подписка на дайджест', fields: ['email'],
           titles: ['Email'] }
};

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.botcheck) return json({ ok: true });          // ловушка для ботов
  var cfg = SHEETS[p.form];
  if (!cfg) return json({ ok: false, error: 'unknown form' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) { console.error('lock timeout', JSON.stringify(p)); return json({ ok: false, error: 'busy' }); }
  var sheet, rowNum;
  try {
    sheet = getSheet(cfg);
    var row = [new Date()].concat(cfg.fields.map(function (f) { return clean(p[f]); }),
                                  [p.consent ? 'да' : 'нет', clean(p.page)]);
    sheet.appendRow(row);
    rowNum = sheet.getLastRow();
  } finally {
    lock.releaseLock();
  }
  // Заявка уже в таблице: если Telegram недоступен, форма всё равно отвечает «ок».
  try { notifyTelegram(cfg, p, sheet, rowNum); } catch (err) { console.error('telegram', err); }
  return json({ ok: true });
}

// ---------- Telegram ----------

function notifyTelegram(cfg, p, sheet, rowNum) {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('TELEGRAM_TOKEN');
  var chats = String(props.getProperty('TELEGRAM_CHAT_ID') || '').split(',')
                .map(function (c) { return c.trim(); }).filter(String);
  if (!token || !chats.length || !cfg.tg) return;

  var lines = ['<b>' + esc(cfg.tg) + '</b>', ''];
  cfg.fields.forEach(function (f, i) {
    var v = String(p[f] == null ? '' : p[f]).trim().slice(0, 1000);
    if (v) lines.push('<b>' + esc(cfg.titles[i]) + ':</b> ' + esc(v));
  });
  var url = sheet.getParent().getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + rowNum;
  lines.push('', '<a href="' + url + '">Открыть в таблице</a>');

  chats.forEach(function (chat) {
    UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'post',
      contentType: 'application/json',
      muteHttpExceptions: true,
      payload: JSON.stringify({ chat_id: chat, text: lines.join('\n'), parse_mode: 'HTML',
                                disable_web_page_preview: true })
    });
  });
}

// Шаг настройки: напишите боту что-нибудь (или добавьте его в группу и напишите там),
// затем запустите эту функцию — в журнале выполнения появятся chat_id всех чатов, где боту писали.
function showTelegramChats() {
  var token = PropertiesService.getScriptProperties().getProperty('TELEGRAM_TOKEN');
  if (!token) throw new Error('Сначала добавьте свойство скрипта TELEGRAM_TOKEN');
  var api = 'https://api.telegram.org/bot' + token;
  var me = JSON.parse(UrlFetchApp.fetch(api + '/getMe', { muteHttpExceptions: true }).getContentText());
  console.log('Бот: ' + (me.ok ? '@' + me.result.username : 'ошибка ' + me.description));
  var wh = JSON.parse(UrlFetchApp.fetch(api + '/getWebhookInfo', { muteHttpExceptions: true }).getContentText());
  if (wh.ok && wh.result.url) console.log('У бота включён вебхук, getUpdates не работает: ' + wh.result.url);
  var res = JSON.parse(UrlFetchApp.fetch(api + '/getUpdates', { muteHttpExceptions: true }).getContentText());
  if (!res.ok) console.log('getUpdates: ' + res.description);
  else console.log('Обновлений: ' + res.result.length);
  var seen = {};
  (res.result || []).forEach(function (u) {
    var m = u.message || u.channel_post || u.my_chat_member || {};
    var c = m.chat;
    if (c && !seen[c.id]) { seen[c.id] = 1; console.log(c.id + '  ←  ' + (c.title || [c.first_name, c.last_name].join(' ').trim()) + ' (' + c.type + ')'); }
  });
  if (!Object.keys(seen).length) console.log('Пусто: напишите боту сообщение и запустите ещё раз.');
}

// Проверка: отправляет тестовое уведомление в чат, ничего не пишет в таблицу.
function testTelegram() {
  var cfg = SHEETS.apply;
  var sheet = getSheet(cfg);
  notifyTelegram({ tg: '🧪 Тест бота', fields: cfg.fields, titles: cfg.titles },
                 { parent: 'Тестовый родитель', teen: 'Тест', age: '15', contact: '@test', country: 'Москва', idea: 'Проверка уведомлений' },
                 sheet, 1);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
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
