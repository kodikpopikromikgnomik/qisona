# QISONA ATLAS

Из корня проекта запустите `python3 tools/preview.py`. Откройте http://localhost:3000/qisona/index-ru.html или /qisona/index-en.html#case-travion. Для размещения в подпапке сохраняйте структуру корня. Ветка разработки не заменяет версию на GitHub Pages.

- Стартовые страницы index*.html используют studio.css, studio.js и lang.js вместе с данными, переводами и демо из assets и work. /atlas/ хранит ранние эскизы.
- Для 3D служат city.js, district.js, локальный Three.js и coupe.glb. Загрузчик рассчитан на конкретную бинарную раскладку кузова из исходного проекта. Для произвольных новых моделей нужен полноценный GLTFLoader. Заменяющие WebGL кадры лежат в edition/district.webp и edition/district-sm.webp.
- Контуры earth.svg получены из Natural Earth 1:110m Land, [public domain](https://www.naturalearthdata.com/about/terms-of-use/). Время вычисляется через Intl. География обозначает доступность встреч.
- Тексты лицензий шрифтов в этой папке и assets/fonts, Three.js в assets/scene/LICENSE. Снимки получены из материалов портфолио и интерфейсов демо.
- Lab хранит состояние в памяти. Заявка формирует текст для пользователя. Для отправки требуется действие в почте или Telegram. Лаборатория не создаёт записи в боевых системах.
