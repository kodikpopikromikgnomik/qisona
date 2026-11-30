// Адрес приёма заказов (https://…), например веб-приложение Google Apps Script (Deploy → Web app → URL).
// Пусто: сайт ничего не отправляет — заказ превращается в текст, который гость сам отправляет менеджеру в Telegram.
// Перед тем как вписать адрес: заполните оператора в privacy.html. Хосты Google Apps Script уже разрешены в CSP;
// другой хост добавьте в connect-src (server/server.js → SITE_CSP и tools/build-site.js).
window.GRATUITO_CONFIG = {
  endpoint: ''
};
