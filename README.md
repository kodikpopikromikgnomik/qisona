# QISONA ATLAS · City in Motion

Рабочая ветка `refinement/qisona-art-direction` создана от `redesign/qisona-city-in-motion` на коммите `0244947`. Чтобы сравнить с предыдущей версией в локальном репозитории, выполните `git worktree add --detach ../city-original 0244947`. Публикация изменений не выполнялась.

## Запуск

В корне распакованного проекта выполните `python3 tools/preview.py`. Сервер разработки слушает порт 3000 на всех интерфейсах и обслуживает сайт по адресу [localhost:3000/qisona/](http://localhost:3000/qisona/?lang=ru). Он имитирует страницу ошибки GitHub Pages на неизвестных путях. Для просмотра только на локальном компьютере из родительской папки каталога с именем qisona можно выполнить `python3 -m http.server 3000 --bind 127.0.0.1`. Такой сервер покажет собственный ответ 404. Сборка не требуется. Для модулей Three.js и загрузки GLB нужен HTTP.

## Изменения

- Источник главной страницы находится в index.html. Для текстов используйте edition/lang.js, assets/js/messages.js и четыре набора данных в assets/js/data*.js. После изменения исходных страниц index, web, crm, telegram или метаданных выполните `node tools/locales.cjs`. Файлы с языковыми суффиксами генерируются.
- Обложка собрана в Blender 4.3 по скрипту tools/portal.py. Команда `blender -b -P tools/portal.py -- 1920` создаёт /tmp/portal.png. Из него экспортированы прозрачные edition/q.webp и edition/q-sm.webp в 1920 и 960 px. На сайте используется статичный рендер знака. Коллаж и переход выполняются в браузере. Трёхмерный квартал работает в реальном времени.
- Для камеры и сцены см. [DISTRICT.md](DISTRICT.md). Для интерфейсов, локальных упражнений и внешнего калькулятора см. [CASES.md](CASES.md). Инструкция по подключению фильма и устройство карты находятся в [WORLD.md](WORLD.md).
- Сведения о шрифтах, сетке и движении собраны в [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). Локальная библиотека GSAP 3.13 используется по [стандартной лицензии](https://gsap.com/standard-license/). Лицензии остальных зависимостей лежат в assets/scene, assets/fonts, edition и work/vendor. Оригинальные демо сохраняют собственный дизайн и языки.
- Исходные решения и ограничения перечислены в [аудите](AUDIT.md), [журнале](PROGRESS.md) и [материалах исследования](REFERENCE_BOARD.md). Прежние этюды лежат в atlas/.

## Проверки

Для тестов нужны Python с пакетом playwright и Chromium по пути /usr/bin/chromium. При работающем сервере из корня выполните

```sh
python3 tests/exhibition.py
python3 tests/stability.py
python3 tests/motion.py
python3 tests/district.py
python3 tests/cases.py
python3 tests/world.py
python3 tests/routes.py
python3 tests/timing.py
```

Переменная BASE задаёт другой URL с завершающим слешем. Для сохранения кадров exhibition, stability, motion, district и routes укажите EVIDENCE. Тесты night, international и frames относятся к предыдущей редакции. Исходные изображения и модульные скрипты должны находиться рядом со страницами при копировании проекта.
