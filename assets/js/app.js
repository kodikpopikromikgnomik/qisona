(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const D = window.QS_DATA,
    LANG = window.QS_LANG,
    t = window.t;
  const en = LANG === 'en',
    tr = (ru, eng) => (en ? eng : ru);
  const esc = (v) =>
    String(v).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const icon = (id, cls = '') => `<svg aria-hidden="true" class="${cls}"><use href="#${id}"/></svg>`;
  const img = (key) =>
    key.startsWith('os/') ? 'assets/img/' + key + '.webp' : 'assets/img/shot/' + key + '.jpg';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const home = $('#index'),
    view = $('#case'),
    dialog = $('#viewer');
  const TG = 'QisonaRRL';
  const title = tr('QISONA — сайты и CRM для бизнеса', 'QISONA — Websites and CRM for business');
  window.QS_I18N.translateStatic();
  if (en) {
    const copy = window.QS_DATA_EN;
    D.cases.forEach((c) => Object.assign(c, copy.cases[c.id] || {}));
    Object.assign(D.arena, copy.arena);
    D.lab = copy.lab;
    D.more = copy.more;
    $$('[data-en]').forEach((el) => (el.textContent = el.dataset.en));
    $('meta[name=description]').content =
      'Websites, CRM and Telegram Mini Apps by Roman Letodiani. Explore live projects and interface examples.';
    $('#lang').innerHTML = 'RU / <strong>EN</strong>';
    $('#lang').setAttribute('aria-label', 'Русский');
  }
  $('#lang').onclick = () => window.QS_I18N.setLang(en ? 'ru' : 'en');
  const menu = $('#hamb');
  function toggleMenu(show) {
    $('#nav').classList.toggle('expanded', show);
    menu.setAttribute('aria-expanded', show);
    menu.setAttribute('aria-label', show ? tr('Закрыть меню', 'Close menu') : tr('Меню', 'Menu'));
    $('use', menu).setAttribute('href', show ? '#close' : '#menu');
  }
  menu.onclick = () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    toggleMenu(open);
    if (open) $('#nav a').focus({ preventScroll: true });
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#nav').classList.contains('expanded')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('focusin', (e) => {
    if (!e.target.closest('header')) toggleMenu(false);
  });
  toggleMenu(false);

  const auto = {
    id: 'autoservice',
    n: 'AutoService OS',
    tag: tr('Запись и CRM для автосервиса', 'Bookings and CRM for car workshops'),
    status: tr(
      'Собственный продукт · Локальная версия с демоданными',
      'Own product · Local version with sample data',
    ),
    lead: tr(
      'Клиент выбирает время в Telegram. Администратор видит запись в CRM и распределяет машины по боксам. Мастер находит историю визитов в карточке автомобиля.',
      'Customers book via Telegram. The administrator assigns a service bay in the CRM and technicians see the vehicle’s visit history.',
    ),
    problem: tr(
      'Проследить путь одной машины от записи до завершения работ и сохранить историю обслуживания для следующего визита.',
      'Track a car from booking to completion and retain its service history for the next visit.',
    ),
    role: tr('Разработка продукта и интерфейса CRM', 'Product and CRM interface development'),
    arch: [
      [
        tr('Заказ-наряды', 'Work orders'),
        tr(
          'На одном экране видны статус заказа, мастер и сумма.',
          'See status, technician and total together.',
        ),
      ],
      [
        tr('Аналитика', 'Analytics'),
        tr(
          'Заказы, выручку и средний чек можно сравнить по мастерам.',
          'Compare order counts, revenue and average tickets by technician.',
        ),
      ],
      [
        tr('Финансы', 'Finances'),
        tr(
          'В отчёте собраны поступления, задолженность и выручка по дням.',
          'Review payments, outstanding balances and daily revenue.',
        ),
      ],
    ],
    demo: { type: 'local' },
    gallery: [
      ['os/orders', tr('Заказ-наряды', 'Work orders')],
      ['os/analytics', tr('Аналитика', 'Analytics')],
      ['os/mobile', tr('Аналитика на телефоне', 'Mobile analytics'), 'm'],
      ['os/finance', tr('Финансы', 'Finances')],
    ],
  };
  const streetCases = D.cases;
  streetCases.forEach((c) => (c.win = 'assets/img/win/' + c.id + '.jpg'));
  const cases = [
    streetCases[0],
    auto,
    streetCases.find((c) => c.id === 'travion'),
    ...streetCases.slice(1, -1),
  ];
  cases[0].status = tr(
    'Клиентский проект · Хинкальная «Саламури»',
    'Client project · Salamuri khinkali bar',
  );
  function gallery(items) {
    return items
      .map(
        ([file, label, mode]) => `<figure>
    <button class="zoom" data-shot="${img(file)}" aria-label="${tr('Увеличить', 'Enlarge')} · ${esc(label)}"><img loading="lazy" src="${img(file)}" alt="${esc(label)}"></button>
    <figcaption>${esc(label)}${mode && mode.length > 1 ? ' · ' + esc(mode) : ''}</figcaption></figure>`,
      )
      .join('');
  }
  function facts(list) {
    return `<div class="facts">${list.map(([n, s]) => `<div><b>${esc(n)}</b><p>${esc(s)}</p></div>`).join('')}</div>`;
  }
  $('#rows').innerHTML = cases
    .map(
      (c) => `<a class="row" href="#case-${c.id}">
  <img loading="lazy" alt="" data-preview="${c === auto ? img('os/orders') : 'assets/img/cover/' + c.id + '-s.jpg'}">
  <h3>${esc(c.n)}</h3><span>${esc(c.tag)}</span>${icon('outward')}</a>`,
    )
    .join('');
  const A = D.arena;
  $('#arena-body').innerHTML = `<p>${esc(A.lead)}</p><p>${esc(A.status)}</p>${facts(A.facts)}
  ${A.modules.map(([, name, info]) => `<details><summary>${esc(name)}</summary><p>${esc(info)}</p></details>`).join('')}
  <p>${esc(A.note)}</p><div class="gallery">${gallery(A.shots)}</div>`;
  $('#labs').innerHTML = D.lab
    .map(
      ([name, status, info]) =>
        `<details><summary>${esc(name)}<small>${esc(status)}</small></summary><p>${esc(info)}</p></details>`,
    )
    .join('');
  $('#rail').innerHTML = gallery(D.more);
  const BIZ = [
      'Компания',
      'Автосервис',
      'Кафе или ресторан',
      'Салон или барбершоп',
      'Магазин или шоурум',
      'Другое',
    ],
    NEED = [
      'Сайт',
      'Telegram Mini App',
      'QR-меню',
      'QR-чаевые',
      'NFC-отзывы',
      'Онлайн-запись',
      'CRM',
      'Заказы в Telegram',
      'Яндекс Карты и 2ГИС',
    ];
  const bs = { biz: BIZ[0], need: new Set() };
  const chip = (v, on) =>
    `<button type="button" class="chip" aria-pressed="${on}" data-v="${esc(v)}">${esc(t(v))}</button>`;
  const lc = (x) => (
    (x = t(x)),
    /^(QR|NFC|CRM|Яндекс|Yandex|Telegram)/.test(x) ? x : x[0].toLowerCase() + x.slice(1)
  );
  function btext() {
    const nm = $('#nm').value.trim(),
      n = [...bs.need];
    if (LANG === 'en')
      return `Hello! ${nm ? nm + '. ' : ''}Business type: ${lc(bs.biz)}.\nWe need: ${n.length ? n.map(lc).join(', ') : t('пока не знаю, нужна консультация')}.\nWhat would the timeline and cost be?`;
    return `Здравствуйте! ${nm ? nm + '. ' : ''}Тип бизнеса: ${lc(bs.biz)}.\nНужно: ${n.length ? n.map(lc).join(', ') : 'пока не знаю, нужна консультация'}.\nПодскажите сроки и стоимость.`;
  }
  function brender() {
    $('#biz').innerHTML = BIZ.map((b) => chip(b, b === bs.biz)).join('');
    $('#need').innerHTML = NEED.map((n) => chip(n, bs.need.has(n))).join('');
    bupd();
  }
  function bupd() {
    $('#st').textContent = '';
    const t = btext();
    $('#out').textContent = t;
    if (TG) {
      const a = $('#tgl');
      a.hidden = false;
      a.href = 'https://t.me/' + TG + '?text=' + encodeURIComponent(t);
    }
  }
  $('#biz').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (b) {
      bs.biz = b.dataset.v;
      brender();
      $('#biz [aria-pressed=true]').focus({ preventScroll: true });
    }
  });
  $('#need').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    const v = b.dataset.v;
    bs.need.has(v) ? bs.need.delete(v) : bs.need.add(v);
    brender();
    $$('#need button')
      .find((el) => el.dataset.v === v)
      .focus({ preventScroll: true });
  });
  $('#nm').addEventListener('input', bupd);
  $('#brief').addEventListener('submit', (e) => e.preventDefault());
  $('#cp').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btext());
      $('#st').textContent = t('Скопировано');
    } catch (err) {
      const r = document.createRange();
      r.selectNodeContents($('#out'));
      const s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
      $('#st').textContent = t('Текст выделен, нажмите Ctrl+C');
    }
  });
  brender();
  function seedChuburu() {
    try {
      if (localStorage.getItem('chuburu.tx')) return;
      const tx = [],
        d0 = new Date();
      let s = 7;
      const r = (a, b) => {
        s = (s * 16807) % 2147483647;
        return a + (s % (b - a));
      };
      for (let i = 0; i < 18; i++) {
        const d = new Date(d0 - i * 864e5),
          iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        tx.push({
          id: 'di' + i,
          type: 'in',
          amount: r(38, 71) * 1000,
          cat: 'sales',
          pay: i % 3 ? 'card' : 'cash',
          date: iso,
          note: 'Выручка за смену (демо)',
          ts: d0 - i * 864e5,
        });
        if (i % 2 === 0)
          tx.push({
            id: 'do' + i,
            type: 'out',
            amount: r(8, 22) * 1000,
            cat: ['meat', 'bread', 'veg'][i % 3],
            pay: 'cash',
            date: iso,
            note: 'Закупка (демо)',
            ts: d0 - i * 864e5 - 1000,
          });
      }
      localStorage.setItem('chuburu.tx', JSON.stringify(tx));
    } catch (e) {}
  }

  // Each step holds its label, preview, caption and optional full demo URL.
  function steps(c) {
    const d = c.demo;
    switch (d.type) {
      case 'pair':
        return [
          [
            d.a.label,
            d.a.poster,
            tr(
              'Гость открывает меню по QR-коду, читает состав и выбирает блюдо. Заказ и оплата остаются на кассе.',
              'Guests scan a QR code and check ingredients. Ordering and payment stay at the counter.',
            ),
            d.a.src,
          ],
          [
            d.b.label,
            d.b.poster,
            tr(
              'Владелец меняет блюда и стоп-лист. В демо изменения не сохраняются.',
              'The owner updates dishes and availability. Changes are not saved in this demo.',
            ),
            d.b.src,
          ],
        ];
      case 'local':
        return [
          [
            tr('Запись', 'Booking'),
            null,
            tr(
              'Клиент выбирает услугу и свободное время в Telegram.',
              'The customer chooses a service and a time in Telegram.',
            ),
          ],
          [
            tr('Бокс', 'Bay'),
            null,
            tr(
              'Администратор видит новую запись и назначает свободный бокс.',
              'The administrator assigns the booking to a free bay.',
            ),
          ],
          [
            tr('Карточка авто', 'Vehicle record'),
            null,
            tr(
              'После обслуживания мастер видит выполненные работы в истории машины.',
              'After service the technician can find the work in the vehicle history.',
            ),
          ],
        ];
      case 'external':
        return [
          [
            tr('Маршрут', 'Route'),
            'travion-route',
            tr(
              'Отправитель задаёт города и проверяет расстояние на карте.',
              'The shipper enters two cities and checks the distance on the map.',
            ),
            d.src,
          ],
          [
            tr('Параметры груза', 'Cargo details'),
            'travion-cargo',
            tr(
              'Указывает вес, габариты, дату подачи и способ погрузки.',
              'They specify weight, dimensions, pickup date and loading method.',
            ),
            d.src,
          ],
          [
            tr('Заявка', 'Request'),
            'travion-form',
            tr(
              'Маршрут уже в заявке. Остаётся указать контакты для связи.',
              'The route is filled in. The shipper adds contact details.',
            ),
            d.src,
          ],
        ];
      case 'browser':
        return d.tabs.map(([key, label, poster]) => [label, poster, c.tag, d.src + '#' + key]);
      case 'switch':
        return d.items.map(([label, src, poster]) => [
          label,
          poster,
          tr(
            'Заказ из каталога попадает к менеджеру. После оплаты CRM списывает товар со склада.',
            'An order goes to the manager. Payment updates the stock in the CRM.',
          ),
          src,
        ]);
      case 'vardis':
        return ['ru', 'ka', 'en'].flatMap((lang) =>
          ['home', 'admin'].map((key) => [
            lang.toUpperCase() + ' · ' + (key === 'admin' ? 'CRM' : t('Сайт')),
            key === 'admin' ? 'v-admin' : lang === 'ka' ? 'v-ka' : 'v-ru',
            tr(
              'Язык и раздел применяются при запуске демо.',
              'Language and section are applied on launch.',
            ),
            d.src + '#' + lang + '-' + key,
          ]),
        );
      case 'shots':
        return d.items.map(([poster, desc], i) => [t('Экран') + ' ' + (i + 1), poster, desc]);
      default:
        return [
          [t('Приложение кассира'), d.poster, t('Операции сохраняются только в вашем браузере.'), d.src],
        ];
    }
  }

  function example(i) {
    const rows = [
      [
        [tr('Услуга', 'Service'), tr('Замена масла', 'Oil change')],
        [tr('Дата визита', 'Visit date'), tr('12 июня', '12 June')],
        [tr('Время', 'Time'), '11:00 – 11:45'],
      ],
      [
        ['01', tr('Занят до 12:00', 'Busy until 12:00')],
        ['02', 'BMW 320i · 11:00'],
        ['03', tr('Свободен', 'Free')],
      ],
      [
        [tr('Дата', 'Date'), tr('12 июня · Бокс 02', '12 June · Bay 02')],
        [tr('Работы', 'Work'), tr('Замена масла', 'Oil change')],
        [tr('Статус', 'Status'), tr('Выполнено', 'Completed')],
      ],
    ];
    return `<div class="example">
    <strong>AutoService OS</strong><small>${tr('Пример сценария · Демоданные', 'Illustrative flow · Sample data')}</small>
    <h3>${[tr('Новая запись', 'New booking'), tr('Боксы · 11:00', 'Bays · 11:00'), tr('История визитов', 'Visit history')][i]}</h3>
    <b>BMW 320i</b>
    <dl>${rows[i].map(([key, val]) => `<div><dt>${key}</dt><dd>${val}</dd></div>`).join('')}</dl>
    <small>0${i + 1} / 03</small></div>`;
  }
  function showCase(c, initial = 0) {
    const items = steps(c),
      next = cases[(cases.indexOf(c) + 1) % cases.length];
    const note = tr(
      'Ставка в демо условная. Фактическую цену подтверждает логист.',
      'The demo rate is illustrative. A logistics specialist confirms the actual price.',
    );
    view.innerHTML = `
    <a class="more" id="return" href="#works">${icon('arrow', 'back')}${tr('Назад', 'Back')}</a>
    <section class="grid showcase">
      <div>
        <small>${esc(c.status)}</small><h1>${esc(c.n)}</h1><p>${esc(c.lead)}</p>
        <div class="tabs" role="group" aria-label="${t('Экраны')}">${items.length === 1 ? '' : items.map(([label]) => `<button>${esc(label)}</button>`).join('')}</div>
        <p id="caption" aria-live="polite"></p>
        ${c.id === 'travion' ? `<p class="notice">${note}</p>` : ''}
        <div id="launch"></div>
      </div>
      <div id="stage" class="${c.id}"></div>
    </section>
    <section class="split grid">
      <div><h2>${t('Задача')}</h2><p>${esc(c.problem)}</p><h3>${t('Роль')}</h3><p>${esc(c.role)}</p>
        ${c.stack ? `<p class="role">${c.stack.map(esc).join(' · ')}</p>` : ''}</div>
      <div>${c.arch.map(([name, desc]) => `<h3>${esc(name)}</h3><p>${esc(desc)}</p>`).join('')}</div>
    </section>
    ${
      c.result
        ? `<section class="split grid"><div><h2>${t('Решения')}</h2>${c.decisions.map((s) => `<p>${esc(s)}</p>`).join('')}</div>
    <div><h2>${t('Результат')}</h2><p>${esc(c.result)}</p>${facts(c.facts)}</div></section>`
        : ''
    }
    <section><h2>${t('Экраны')}</h2>
      <p class="role">${c === auto ? tr('Снимки локальной версии · Демоданные', 'Local version screenshots · Sample data') : t('Снимки настоящих страниц проекта.')}</p>
      <div class="gallery">${gallery(c.gallery)}</div>
    </section>
    <div class="case-end"><a href="#case-${next.id}" class="more">${t('Следующий проект')} · ${esc(next.n)} ${icon('outward')}</a>
    <a class="btn primary" href="https://t.me/QisonaRRL" target="_blank" rel="noopener">${icon('send')}${t('Написать в Telegram')}</a></div>`;
    const tabs = $$('.tabs button'),
      stage = $('#stage'),
      launch = $('#launch');
    function choose(i) {
      const [label, poster, desc, src] = items[i];
      tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      $('#caption').textContent = desc;
      const mobile = ['s-menu', 's-admin', 'c-home', 'ves-m', 'ves-m2'].includes(poster);
      stage.innerHTML =
        c === auto
          ? example(i)
          : `<button class="${mobile ? 'phone' : 'wide'}" data-shot="${img(poster)}" aria-label="${tr('Увеличить', 'Enlarge')} · ${esc(label)}"><img src="${img(poster)}" alt="${esc(label)}"></button>`;
      if (!reduced.matches && stage.animate)
        stage.firstElementChild.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 170 });
      const action =
        c.id === 'salamuri'
          ? i
            ? tr('Открыть админку', 'Open admin panel')
            : tr('Открыть живое QR-меню', 'Open live QR menu')
          : t('Запустить живое демо');
      if (c === auto)
        launch.innerHTML = `<a class="btn primary" target="_blank" rel="noopener" href="https://t.me/QisonaRRL?text=AutoService%20OS%20%E2%80%94%20demo">${icon('send')}${tr('Запросить показ в Telegram', 'Request a demo in Telegram')}</a>`;
      else if (c.demo.type === 'external')
        launch.innerHTML = `<a class="btn primary" href="${src}" target="_blank" rel="noopener">${action} ${icon('outward')}</a>`;
      else if (src) {
        launch.innerHTML = `<button class="btn primary">${action} ${icon('arrow')}</button>`;
        $('button', launch).onclick = () => {
          if (c.demo.seed) seedChuburu();
          const frame = document.createElement('iframe');
          frame.title = c.n + ' · ' + label;
          frame.src = src;
          showDialog(frame, mobile ? 'handset' : 'desktop');
        };
      }
    }
    tabs.forEach((tab, i) => {
      tab.onclick = () => choose(i);
      tab.onkeydown = (e) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[j].focus();
        choose(j);
      };
    });
    choose(initial);
  }

  function showDialog(node, mode) {
    const wait = $('#waiting');
    wait.hidden = node.tagName !== 'IFRAME';
    dialog.className = mode;
    dialog.setAttribute('aria-label', node.title || node.alt);
    if (node.tagName === 'IFRAME')
      node.onload = () => {
        wait.hidden = true;
        try {
          node.contentDocument.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') dialog.close();
          });
        } catch {}
      };
    $('#content').replaceChildren(node);
    dialog.showModal();
  }
  dialog.onclose = () => $('#content').replaceChildren();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  document.addEventListener('click', (e) => {
    const shot = e.target.closest('[data-shot]');
    if (shot) {
      const photo = new Image();
      photo.src = shot.dataset.shot;
      photo.alt = $('img', shot).alt;
      showDialog(photo, 'picture');
    }
  });

  // A static street and ordinary anchors are available before WebGL starts.
  let street = null,
    selection = 0;
  function select(i) {
    selection = (i + streetCases.length) % streetCases.length;
    const c = streetCases[selection];
    $('#selected').innerHTML =
      `<b>${selection + 1} / ${streetCases.length} · ${esc(c.n)}</b><span>${esc(c.tag)}</span>`;
    $('#open').href = '#case-' + c.id;
  }
  function move(i) {
    if (street) street.select(i);
    else select(i);
  }
  select(0);
  $('#prev').onclick = () => move(selection - 1);
  $('#next').onclick = () => move(selection + 1);
  // Keep only the facade and guest screen on the critical path.
  const previews = $$('[data-preview]');
  function reveal(node) {
    node.src = node.dataset.preview;
    node.removeAttribute('data-preview');
  }
  if ('IntersectionObserver' in window) {
    const nearby = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            const target = entry.target;
            for (const img of $$('img[data-preview]', target)) reveal(img);
            nearby.unobserve(target);
          }
      },
      { rootMargin: '260px' },
    );
    for (const block of $$('.cover,#rows')) nearby.observe(block);
  } else previews.forEach(reveal);
  const still = $('#still');
  function loadStill() {
    if (!still.hasAttribute('src')) still.src = still.dataset.src;
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          loadStill();
          observer.disconnect();
        }
      },
      { rootMargin: '320px' },
    );
    observer.observe(still);
  } else loadStill();
  function script(src) {
    return new Promise((resolve, reject) => {
      const node = document.createElement('script');
      node.onload = resolve;
      node.onerror = reject;
      node.src = src;
      document.head.append(node);
    });
  }
  function fallback() {
    street = null;
    $('#start').hidden = true;
    $('#offline').hidden = false;
    loadStill();
    still.hidden = false;
    $('#cv canvas')?.remove();
  }
  $('#start').onclick = async function () {
    this.disabled = true;
    $('span', this).textContent = tr('Загрузка…', 'Loading…');
    try {
      if (!window.WebGLRenderingContext || !document.createElement('canvas').getContext('webgl'))
        return fallback();
      await Promise.all([
        script('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'),
        script('assets/js/street.js'),
      ]);
      street = window.QSStreet.init($('#cv'), streetCases, {
        onSelect: select,
        onOpen: () => go($('#open')),
        onHover: (i) => {
          const el = $('#cv canvas');
          if (el) el.style.cursor = i < 0 ? 'default' : 'pointer';
        },
      });
      if (!street) return fallback();
      $('#cv canvas').addEventListener('webglcontextlost', fallback, { once: true });
      street.select(selection, true);
      still.hidden = true;
      this.hidden = true;
      $('#prev').focus({ preventScroll: true });
    } catch {
      fallback();
    }
  };

  // The same menu screenshot travels from the lit window to the case and back.
  let lastTrigger = null,
    generation = 0;
  const canAnimate = () => !reduced.matches && typeof home.animate === 'function';
  const ease = 'cubic-bezier(.22,.75,.22,1)';
  async function approach() {
    const model = $('.model'),
      phone = $('.model .phone');
    const dx = model.clientWidth * -0.355,
      dy = -model.clientHeight * 0.035;
    await Promise.all([
      $('.facade').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.11)' }], {
        duration: 270,
        easing: ease,
        fill: 'forwards',
      }).finished,
      phone.animate(
        [{ transform: 'rotate(5deg)' }, { transform: `translate(${dx}px,${dy}px) rotate(0) scale(.8)` }],
        { duration: 270, easing: ease, fill: 'forwards' },
      ).finished,
    ]);
  }
  function clearApproach() {
    for (const node of $$('.model img,.model .phone')) node.getAnimations().forEach((a) => a.cancel());
  }
  function alignPhone(from, node, back = false) {
    if (!from || !node || from.bottom < 0 || from.top > innerHeight) return;
    const to = node.getBoundingClientRect();
    if (to.bottom < 0 || to.top > innerHeight || !to.width) return;
    const dx = from.x - to.x + (from.width - to.width) / 2,
      dy = from.y - to.y + (from.height - to.height) / 2;
    node.animate(
      [
        { transform: `translate(${dx}px,${dy}px) scale(${from.width / to.width})` },
        { transform: back ? 'rotate(5deg)' : 'none' },
      ],
      { duration: compact.matches ? 220 : back ? 420 : 470, easing: ease },
    );
  }
  history.scrollRestoration = 'manual';
  const currentCase = () => cases.find((c) => location.hash === '#case-' + c.id);
  function render(state = {}, restore = false, from = null) {
    if (dialog.open) dialog.close();
    const c = currentCase(),
      returning = !c && !view.hidden;
    const source =
      returning && state?.store && canAnimate() ? $('#stage .phone')?.getBoundingClientRect() : null;
    home.hidden = !!c;
    view.hidden = !c;
    document.title = c ? c.n + ' · QISONA' : title;
    if (c) {
      showCase(c, restore ? state?.step || 0 : 0);
      scrollTo(0, restore ? state?.y || 0 : 0);
      $('#return').focus({ preventScroll: true });
      if (from) alignPhone(from, $('#stage .phone'));
      else if (canAnimate())
        $('.showcase').animate(
          [
            { opacity: 0.7, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: compact.matches ? 190 : 300 },
        );
    } else {
      view.replaceChildren();
      const target = document.getElementById(location.hash.slice(1)) || document.body;
      if (target.tagName === 'DETAILS') target.open = true;
      if (restore && state?.y != null) {
        if (state.selection != null && selection !== state.selection) move(state.selection);
        scrollTo(0, state.y);
        if (returning && lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
      } else if (target === document.body) scrollTo(0, 0);
      else target.scrollIntoView();
      if (source) alignPhone(source, $('.model .phone'), true);
    }
  }
  async function go(a) {
    const hash = a.hash;
    const id = ++generation;
    if (a.id === 'return' && history.state?.internal) {
      history.back();
      return;
    }
    const store = a.id === 'store';
    if (!store) clearApproach();
    const step = Math.max(
      0,
      $$('.tabs button').findIndex((b) => b.getAttribute('aria-pressed') === 'true'),
    );
    history.replaceState({ ...history.state, y: scrollY, selection, store, step }, '');
    if (!home.hidden) lastTrigger = a;
    let from;
    if (store && canAnimate()) {
      if (!compact.matches) await approach().catch(() => {});
      if (id !== generation) return;
      from = $('.model .phone').getBoundingClientRect();
    }
    clearApproach();
    const state = { internal: hash.startsWith('#case-') };
    if (location.hash !== hash) history.pushState(state, '', hash);
    render(state, false, from);
  }
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) toggleMenu(false);
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0)
      return;
    e.preventDefault();
    if (a.id === 'open' && street) street.open(selection);
    else go(a);
  });
  window.addEventListener('popstate', (e) => {
    generation++;
    clearApproach();
    render(e.state, true);
  });
  render(history.state, true);
})();
