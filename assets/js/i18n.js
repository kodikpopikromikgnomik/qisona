/* Язык: ?lang=en|ru → сохранённый выбор → язык браузера. Перевод статичных текстов и словарь для скриптов. */
(function () {
  let l = null;
  try { l = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  if (!l) { try { l = localStorage.getItem('qs-lang'); } catch (e) {} }
  if (!l) l = (navigator.language || 'ru').toLowerCase().startsWith('ru') ? 'ru' : 'en';
  const L = l === 'en' ? 'en' : 'ru';
  const EN = {
    'QISONA — работы': 'QISONA — work',
    'Сайты, CRM, QR-меню и Telegram-системы для кафе, шоурумов и салонов. Реальные проекты с живыми демо.': 'Websites, CRM, QR menus and Telegram systems for cafés, showrooms and salons. Real projects with live demos.',
    'Разделы': 'Sections', 'Работы': 'Work', 'Продукт': 'Product', 'Команда': 'Team', 'Лаборатория': 'Lab', 'Цены': 'Pricing', 'Контакты': 'Contacts',
    'Написать в Telegram': 'Message on Telegram', 'Улица проектов': 'Street of projects',
    'Сайты, CRM и QR-системы': 'Websites, CRM and QR systems', 'для небольших бизнесов': 'for small businesses',
    'Шесть витрин на этой улице — шесть наших проектов: хинкальная, шаурмичная, салоны, два шоурума и магазин. В окнах их настоящие интерфейсы.': 'The six shopfronts on this street are six of our projects: a khinkali bar, a shawarma spot, salons, two showrooms and a store. Their windows show the real interfaces.',
    'Предыдущая витрина': 'Previous shopfront', 'Следующая витрина': 'Next shopfront', 'Открыть кейс': 'Open case',
    'Каждый кейс открывается целиком: задача, архитектура, решения и живое демо, которое можно потрогать прямо здесь.': 'Every case opens in full: the problem, architecture, decisions and a live demo you can try right here.',
    'Сайты': 'Websites', 'CRM-системы': 'CRM systems', 'QR-меню': 'QR menu', 'NFC-отзывы': 'NFC reviews', 'Telegram-боты': 'Telegram bots', 'Онлайн-запись': 'Online booking', 'Учёт и отчёты': 'Bookkeeping and reports', '3D-визуал': '3D visuals',
    'Делаем сайты и цифровые системы для бизнеса с 2021 года. Работаем по договору, встречаемся лично или созваниваемся.': 'We have been building websites and digital systems for businesses since 2021. We work under contract and meet in person or by call.',
    'СИ': 'SI', 'Саид Измайлов': 'Said Izmailov', 'Стилист': 'Stylist', 'РЛ': 'RL', 'Роман Летодиани': 'Roman Letodiani', 'Программист': 'Developer',
    'занимаемся сайтами и системами для бизнеса': 'building websites and systems for businesses', 'Договор': 'Contract', 'фиксируем состав работ, сроки и стоимость': 'scope, timeline and price fixed in writing',
    'Демо': 'Demo', 'показываем рабочую версию до запуска, а не картинку': 'a working version before launch, not a picture',
    'Встретимся лично': 'Let’s meet in person',
    'Приедем в Москве и в Подмосковье — до 15–20 км от МКАДа. Покажем демо на месте, обсудим задачу и подпишем договор. Дальше можно работать удалённо.': 'We come to you in Moscow and the Moscow region, up to 15–20 km beyond the MKAD ring road. We show a demo on site, discuss the task and sign the contract. After that we can work remotely.',
    'Москва в пределах МКАД': 'Moscow inside the MKAD', 'Область до 15–20 км от МКАДа': 'Region up to 15–20 km beyond the MKAD',
    'Схема: зона личных встреч — Москва и область до 15–20 км от МКАДа': 'Map: in-person meeting zone, Moscow and the region up to 15–20 km beyond the MKAD',
    'Собственный продукт · Telegram Mini App': 'Own product · Telegram Mini App', 'Экзамен-Арена': 'Exam Arena',
    'Архитектура: нажмите на модуль': 'Architecture: tap a module', 'Экраны Экзамен-Арены': 'Exam Arena screens',
    'То, что делаем для себя: агенты, автоматизация и эксперименты, из которых потом вырастают клиентские решения.': 'What we build for ourselves: agents, automation and experiments that later grow into client solutions.',
    'Ещё сайты': 'More websites', 'Назад': 'Back', 'Вперёд': 'Forward', 'Галерея сайтов': 'Website gallery',
    'Из чего складывается цена': 'What the price is made of',
    'Пример настоящей сметы для кафе, без округлений. Каждая строка — отдельная услуга: её можно убрать или заказать отдельно.': 'A real estimate for a café, unrounded. Each line is a separate service: drop it or order it on its own.',
    'Разговор': 'Talk', 'Что продаёте, кому и что должно работать с первого дня.': 'What you sell, to whom, and what must work from day one.',
    'Показываем рабочее демо в вашем стиле, а не картинку.': 'We show a working demo in your style, not a picture.',
    'Сборка': 'Build', 'Сайт, админка, Telegram, карты, QR и NFC.': 'Website, admin panel, Telegram, maps, QR and NFC.',
    'Запуск': 'Launch', 'Домен, хостинг, обучение: дальше вы меняете контент сами.': 'Domain, hosting, training: after that you update the content yourself.',
    'Мы пишем код с помощью ИИ-инструментов: так быстрее. Архитектура, проверка в браузере и ответственность за запуск остаются на нас.': 'We write code with AI tools because it is faster. Architecture, testing in a real browser and responsibility for the launch stay with us.',
    'Расскажите о бизнесе': 'Tell us about your business',
    'Отметьте, что нужно, и отправьте заявку в Telegram одной кнопкой. Или напишите напрямую.': 'Pick what you need and send the request to Telegram in one tap. Or write to us directly.',
    'Телефон': 'Phone', 'Почта': 'Email', 'Ваш бизнес': 'Your business', 'Что нужно': 'What you need', 'Название и город': 'Name and city',
    'Например, кофейня «Зерно», Москва': 'For example, Zerno coffee shop, Moscow', 'Отправить в Telegram': 'Send to Telegram', 'Скопировать заявку': 'Copy request',
    'QISONA · сайты, CRM, Telegram и QR-системы': 'QISONA · websites, CRM, Telegram and QR systems',
    'С 2021 года · по договору · встречи в Москве и области': 'Since 2021 · under contract · meetings in Moscow and the region',
    // скрипты
    'Открыть': 'Open', 'Смотреть': 'View', 'Листать': 'Scroll', 'Тянуть': 'Drag', 'Дальше': 'Next', 'Написать': 'Write', 'Позвонить': 'Call',
    'Кафе или ресторан': 'Café or restaurant', 'Салон или барбершоп': 'Salon or barbershop', 'Магазин или шоурум': 'Store or showroom', 'Другое': 'Other',
    'Сайт': 'Website', 'QR-чаевые': 'QR tips', 'CRM': 'CRM', 'Заказы в Telegram': 'Telegram orders', 'Яндекс Карты и 2ГИС': 'Yandex Maps and 2GIS',
    'пока не знаю, нужна консультация': 'not sure yet, I need advice', 'Скопировано': 'Copied', 'Текст выделен, нажмите Ctrl+C': 'Text selected, press Ctrl+C',
    'Пример сметы': 'Sample estimate', 'кафе на фуд-корте, Москва · ноябрь 2026': 'food-court café, Moscow · November 2026', 'в подарок': 'free',
    'Итого разово': 'One-off total', 'Ежемесячно': 'Monthly', 'Каждую строку можно заказать отдельно, состав подбирается под заведение.': 'Each line can be ordered separately; the set is tailored to the venue.',
    'Все работы': 'All work', 'Статус': 'Status', 'Роль': 'Role', 'Инструменты': 'Tools', 'Задача': 'Problem', 'Архитектура': 'Architecture', 'Решения': 'Decisions', 'Результат': 'Result',
    'Экраны': 'Screens', 'Снимки настоящих страниц проекта.': 'Screenshots of the real project pages.', 'Следующий проект': 'Next project',
    'Один источник данных — два экрана': 'One data source, two screens',
    'Это настоящий проект, запущенный внутри страницы. Данные демонстрационные.': 'This is the real project running inside the page. The data is for demo purposes.',
    'Правки в админке демо не сохраняются.': 'Admin edits are not saved in the demo.', 'Приложение кассира': 'Cashier’s app',
    'Операции сохраняются только в вашем браузере.': 'Transactions are stored only in your browser.',
    'Метка у кассы: гость касается её телефоном и сразу попадает на страницу отзыва': 'A tag at the counter: a guest taps it with a phone and lands straight on the review page',
    'Пройдитесь по CRM': 'Walk through the CRM', 'Путь заказа': 'Order flow', 'Сайт: выбор вещи': 'Site: pick an item', 'Сообщение менеджеру': 'Message to the manager',
    'CRM: «Новый»': 'CRM: “New”', '«Оплачен»': '“Paid”', 'Склад −1': 'Stock −1', 'Три языка, два режима': 'Three languages, two modes',
    'Переключатели управляют настоящим демо.': 'The switches control the real demo.', 'Экраны каталога': 'Catalogue screens',
    'Снимки сайта с фотографиями товаров продавца.': 'Screenshots of the site with the seller’s product photos.', 'Запустить живое демо': 'Launch live demo',
    'Живое демо проекта': 'Live project demo', 'Живое демо не открылось в этом окне. Показан снимок настоящего экрана.': 'The live demo did not open in this window. Showing a screenshot of the real screen.',
    'Снимок экрана': 'Screenshot', 'Экран': 'Screen', 'Москва': 'Moscow', 'МКАД': 'MKAD', '15 км': '15 km', '20 км': '20 km', 'Схема, расстояния примерные': 'Diagram, distances are approximate',
    'Сайт ': 'Website '
  };
  const t = s => (L === 'en' && EN[s] != null) ? EN[s] : s;
  function translateStatic() {
    document.documentElement.lang = L;
    if (L !== 'en') return;
    document.title = t(document.title);
    const md = document.querySelector('meta[name=description]'); if (md) md.content = t(md.content);
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.parentElement && /^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(n => { const raw = n.nodeValue, k = raw.replace(/\s+/g, ' ').trim(); if (k && EN[k] != null) n.nodeValue = raw.replace(raw.trim(), EN[k]); });
    document.querySelectorAll('[placeholder],[aria-label],[data-cur],[title]').forEach(el => ['placeholder', 'aria-label', 'data-cur', 'title'].forEach(a => { const v = el.getAttribute(a); if (v && EN[v] != null) el.setAttribute(a, EN[v]); }));
  }
  function setLang(next) {
    let ok = false;
    try { localStorage.setItem('qs-lang', next); ok = localStorage.getItem('qs-lang') === next; } catch (e) {}
    let hasParam = false; try { hasParam = new URLSearchParams(location.search).has('lang'); } catch (e) {}
    if (ok && !hasParam) { location.reload(); return; }
    try { const u = new URL(location.href); u.searchParams.set('lang', next); location.replace(u.toString()); } catch (e) { location.reload(); }
  }
  window.QS_LANG = L; window.t = t; window.QS_I18N = { translateStatic, setLang };
})();
