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
  const featured = ['autoservice', 'travion', 'salamuri'];
  const byId = new Map([...D.cases, auto].map((c) => [c.id, c]));
  const cases = [...new Set([...featured, ...byId.keys()])].map((id) => byId.get(id));
  auto.status = tr('Собственный продукт · локальное демо', 'Own product · local demo');
  byId.get('travion').status = tr('Демонстрационный проект', 'Demo project');
  byId.get('salamuri').status = tr('Клиентская работа', 'Client work');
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
      (c) => `<a class="row" id="row-${c.id}" href="#case-${c.id}">
  <img loading="lazy" alt="" data-src="${c === auto ? img('os/orders') : 'assets/img/cover/' + c.id + '-s.jpg'}">
  <h3>${esc(c.n)}</h3><span>${esc(c.tag)}<small>${esc(c.status)}</small></span>${icon('outward')}</a>`,
    )
    .join('');
  $('#exhibit').innerHTML = ['gratuito', 'myata', 'chuburu']
    .map((id) => byId.get(id))
    .map(
      (c) =>
        `<a href="#case-${c.id}"><img loading="lazy" data-src="${img(c.gallery[0][0])}" alt=""><h3>${esc(c.n)} ${icon('outward')}</h3>${esc(c.tag)}</a>`,
    )
    .join('');
  const proofs = [
    ['salamuri', 'Как гость выбирает блюдо?', 'How do guests choose a dish?'],
    ['autoservice', 'Как распределить записи?', 'How are bookings assigned?'],
    ['chuburu', 'Как принять заказ в Telegram?', 'How do orders work in Telegram?'],
  ];
  $$('#business .row').forEach((a, i) => {
    const [id, ru, eng] = proofs[i];
    a.insertAdjacentHTML(
      'afterend',
      `<a class="proof more" href="#case-${id}">${tr(ru, eng)} · ${byId.get(id).n} ${icon('arrow')}</a>`,
    );
  });
  const previews = $$('#exhibit img,#rows img');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src;
            observer.unobserve(img);
          }
      },
      { rootMargin: '160px' },
    );
    previews.forEach((img) => observer.observe(img));
  } else previews.forEach((img) => (img.src = img.dataset.src));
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
          [
            t('Приложение кассира'),
            d.poster,
            t('Операции сохраняются только в вашем браузере.'),
            d.src,
          ],
        ];
    }
  }

  let state = {};
  try {
    state = JSON.parse(sessionStorage.getItem('night') || '{}');
  } catch {}
  function save(k, v) {
    state[k] = v;
    try {
      sessionStorage.setItem('night', JSON.stringify(state));
    } catch {}
    $('#above').hidden = !(state.bay && state.route && state.menu);
  }
  function workshop(panel) {
    const bay = tr('Бокс', 'Bay');
    const car = 'Škoda Octavia · А 247 МК';
    const service = tr('Замена масла', 'Oil change');
    panel.setAttribute('aria-live', 'polite');
    let selected = state.bay;
    function draw(step) {
      const names = [tr('Запись', 'Booking'), bay, tr('Карточка авто', 'Vehicle record')];
      panel.innerHTML = `<small>${tr('Учебные данные · всё вымышлено', 'Practice data · fictional booking')}</small>
        <h3>${step === 1 ? tr('Распределение записи', 'Assign a booking') : names[step]}</h3>
        <strong>${car}</strong><p>11:00 – 11:45　·　${service}</p>
        <div class="actions"></div>`;
      function button(label, fn, primary = true) {
        const b = document.createElement('button');
        b.className = primary ? 'btn primary' : 'btn';
        b.textContent = label;
        b.onclick = () => {
          fn();
          $('button', panel).focus({ preventScroll: true });
        };
        $('.actions', panel).append(b);
      }
      panel.insertAdjacentHTML(
        'afterbegin',
        `<div class="schedule">${['01', '03'].map((n) => `<div class="${selected === n ? 'booked' : ''}">${bay} ${n}<br>11:00 · ${selected === n ? 'Škoda' : tr('Свободно', 'Free')}</div>`).join('')}</div>`,
      );
      if (!step) button(tr('К расписанию', 'View schedule'), () => draw(1));
      if (step === 1) {
        $('p', panel).after(tr('Выберите свободный бокс', 'Choose a free bay'));
        for (const n of ['01', '03'])
          button(bay + ' ' + n, () => {
            selected = n;
            save('bay', n);
            draw(2);
          });
      }
      if (step === 2)
        $('p', panel).after(bay + ' ' + selected + ' · ' + tr('Запланировано', 'Scheduled'));
      if (step) {
        button(
          step === 1 ? tr('Детали записи', 'Booking details') : tr('Изменить бокс', 'Change bay'),
          () => draw(step - 1),
          false,
        );
        button(
          tr('Сбросить', 'Reset'),
          () => {
            selected = null;
            save('bay', null);
            draw(1);
          },
          false,
        );
      }
    }
    draw(selected ? 2 : 1);
  }

  function freight(panel, c) {
    const cities = [
      'Санкт-Петербург',
      'Казань',
      'Краснодар',
      'Екатеринбург',
      'Новосибирск',
      'Ростов-на-Дону',
    ];
    const names = en
      ? ['St Petersburg', 'Kazan', 'Krasnodar', 'Yekaterinburg', 'Novosibirsk', 'Rostov-on-Don']
      : cities;
    panel.innerHTML = `<div class="map"><small>${tr('Схема маршрута', 'Route diagram')}</small><svg viewBox="0 0 300 70" preserveAspectRatio="none"><path fill="none" stroke="#ff542f" stroke-width="3"/><circle cx="15" cy="36" r="6"/><circle r="6"/></svg><strong></strong></div><div class="route"><small>${tr('Откуда', 'From')}</small><strong>${tr('Москва', 'Moscow')}</strong>
      <label>${tr('Куда', 'To')}<select id="city">${names.map((n, i) => `<option value="${cities[i]}">${n}</option>`).join('')}</select></label></div>
      <label>${tr('Грузоподъёмность · тентованный кузов', 'Payload · curtain-side truck')}<select id="tons">${[1.5, 3, 5, 10, 20].map((n) => `<option value="${n}">${n} ${tr('т', 't')}</option>`).join('')}</select></label>
      <button class="btn primary">${tr('Подтвердить маршрут', 'Confirm route')}</button><p role="status"></p><a class="more" target="_blank" rel="noopener">${tr('Рассчитать в новой вкладке', 'Calculate in new tab')} ${icon('outward')}</a>
      <p>${tr('Расчёт демонстрационный. Заявка останется черновиком на устройстве. Ничего не отправлено.', 'Demo quote in Russian. The request stays on your device as a draft. Nothing has been sent.')}</p>`;
    if (state.route) {
      $('#city').value = state.route.to;
      $('#tons').value = state.route.tons;
    }
    const status = $('[role=status]', panel);
    panel.onchange = () => {
      const i = $('#city').selectedIndex,
        x = 280 - i * 13,
        y = [9, 31, 61, 24, 14, 54][i];
      $('.map path').setAttribute('d', `M15 36 Q80 ${70 - y} 123 34 T${x} ${y}`);
      $('.map circle:last-child').setAttribute('cx', x);
      $('.map circle:last-child').setAttribute('cy', y);
      $('.map strong').textContent =
        tr('Москва', 'Moscow') + ' → ' + names[i] + ' · ' + $('#tons').value + tr(' т', ' t');
      status.textContent =
        state.route?.to === cities[i] && state.route.tons === $('#tons').value
          ? tr('Направление выбрано', 'Route confirmed')
          : '';
      $('button', panel).onclick = () => {
        save('route', { to: cities[i], tons: $('#tons').value });
        status.textContent = tr(
          'Направление выбрано. На улице фура отъедет от рампы.',
          'Route saved. The truck will leave the dock when you return.',
        );
      };
      const url = new URL(c.demo.src);
      url.search = new URLSearchParams({
        tons: $('#tons').value,
        body: 'Тентованный',
        from: 'Москва',
        to: $('#city').value,
      });
      $('a', panel).href = url;
    };
    panel.onchange();
  }

  let menuCleanup = () => {};
  function restaurant(panel, c) {
    panel.classList.add('menu');
    const frame = document.createElement('iframe');
    frame.title = tr('Гостевое меню', 'Guest menu');
    frame.src = c.demo.a.src + '?lang=' + LANG;
    panel.innerHTML = `<button class="more">${tr('Панель владельца', 'Owner dashboard')} ${icon('outward')}</button><p role="status">${tr('Загружаю меню…', 'Loading menu…')}</p>`;
    panel.insertAdjacentHTML(
      'beforeend',
      `<a class="more" href="${frame.src}" target="_blank" rel="noopener">${tr('Меню в новой вкладке', 'Menu in new tab')} ${icon('outward')}</a><button class="sample more" data-shot="${img(c.demo.a.poster)}">${tr('Пример меню', 'Sample menu')}</button>`,
    );
    const timer = setTimeout(() => {
      if (panel.isConnected)
        $('p', panel).textContent = tr(
          'Меню не ответило. Откройте пример или прямую ссылку.',
          'Menu unavailable. Try the sample or direct link.',
        );
    }, 9000);
    const ready = (e) => {
      if (
        !panel.isConnected ||
        e.source !== frame.contentWindow ||
        e.origin !== location.origin ||
        e.data !== 'qs-menu-ready'
      )
        return;
      clearTimeout(timer);
      $('p', panel).hidden = true;
      save('menu', true);
    };
    window.addEventListener('message', ready);
    menuCleanup = () => {
      clearTimeout(timer);
      window.removeEventListener('message', ready);
      menuCleanup = () => {};
    };
    panel.append(frame);
    $('button', panel).onclick = () => {
      const admin = document.createElement('iframe');
      admin.title = tr('Панель владельца', 'Owner dashboard');
      admin.src = c.demo.b.src;
      showDialog(admin, 'desktop');
    };
  }
  const demos = { autoservice: workshop, travion: freight, salamuri: restaurant };
  function showCase(c, initial = 0) {
    const demo = demos[c.id],
      items = demo ? [] : steps(c);
    const next = cases[(cases.indexOf(c) + 1) % cases.length];
    view.innerHTML = `
    <a class="more" id="return" href="#${demo ? 'door-' + c.id : 'row-' + c.id}">${icon('arrow', 'back')}${demo ? tr('Вернуться на улицу', 'Back to the street') : tr('Назад', 'Back')}</a>
    ${
      demo
        ? `<section class="try"><div><small>${esc(c.status)}</small><h1>${esc(c.n)}</h1></div>
    <div class="console"></div></section>`
        : `<section class="grid showcase">
      <div>
        <small>${esc(c.status)}</small><h1>${esc(c.n)}</h1><p>${esc(c.lead)}</p>
        <div class="tabs" role="group" aria-label="${t('Экраны')}">${items.length === 1 ? '' : items.map(([label]) => `<button>${esc(label)}</button>`).join('')}</div>
        <p id="caption" aria-live="polite"></p>
        <div id="launch"></div>
      </div>
      <div id="stage" class="${c.id}"></div>
    </section>`
    }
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
    <div class="case-end"><a id="next-case" href="#case-${next.id}" class="more">${t('Следующий проект')} · ${esc(next.n)} ${icon('outward')}</a>
    <a class="btn primary" href="https://t.me/QisonaRRL" target="_blank" rel="noopener">${icon('send')}${t('Написать в Telegram')}</a></div>`;
    if (demo) {
      const i = featured.indexOf(c.id),
        nextId = featured[(i + 1) % 3];
      $('.try>div').insertAdjacentHTML(
        'beforeend',
        `<a class="more onward" href="#case-${nextId}">${linksText(nextId)} ${icon('arrow')}</a>`,
      );
      function linksText(id) {
        return $('#door-' + id + ' span span').textContent;
      }
    }
    if (demo) save('seen_' + c.id, true);
    if (demo) return demo($('.console'), c);
    const tabs = $$('.tabs button'),
      stage = $('#stage'),
      launch = $('#launch');
    function choose(i) {
      const [label, poster, desc, src] = items[i];
      tabs.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      $('#caption').textContent = desc;
      const mobile = ['s-menu', 's-admin', 'c-home', 'ves-m', 'ves-m2'].includes(poster);
      stage.innerHTML = `<button class="${mobile ? 'phone' : 'wide'}" data-shot="${img(poster)}" aria-label="${tr('Увеличить', 'Enlarge')} · ${esc(label)}"><img src="${img(poster)}" alt="${esc(label)}"></button>`;
      if (!reduced.matches && stage.animate)
        stage.firstElementChild.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 170 });
      const action = t('Запустить живое демо');
      if (src) {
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
      photo.alt = $('img', shot)?.alt || shot.textContent;
      showDialog(photo, 'picture');
    }
  });

  history.scrollRestoration = 'manual';
  const entrances = $$('.door');
  const current = () => byId.get(location.hash.slice(6));
  let previous,
    street,
    loading = false,
    unavailable = false;
  const block = $('#street'),
    set = $('#set'),
    pause = $('#motion');
  set.addEventListener('click', (e) => {
    if (e.target.matches('canvas') || block.classList.contains('final')) return;
    const r = set.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    if (y > 0.43 && y < 0.82) entrances[x < 0.34 ? 0 : x > 0.66 ? 2 : 1].click();
  });

  function syncMotion() {
    block.style.setProperty('--bay', state.bay === '03' ? '23%' : state.bay === '01' ? '8%' : '-100%');
    block.style.setProperty('--lamp', state.menu ? '79%' : '-100%');
    pause.setAttribute('aria-pressed', !!state.paused);
    pause.lastChild?.nodeType === 3 && pause.lastChild.remove();
    pause.append(state.paused ? tr('Включить 3D', 'Enable 3D') : tr('Стоп-кадр', 'Pause'));
    pause.hidden = unavailable || reduced.matches || !window.WebGL2RenderingContext;
    if (
      !loading &&
      !unavailable &&
      !state.paused &&
      !reduced.matches &&
      !street &&
      !home.hidden &&
      window.WebGL2RenderingContext
    ) {
      loading = true;
      requestAnimationFrame(async () => {
        try {
          const context = document.createElement('canvas').getContext('webgl2', { antialias: true });
          if (!context) {
            unavailable = true;
            pause.hidden = true;
            return;
          }
          const { create } = await import('../scene/world.js');
          street = create(set, entrances, state, context);
          street.sync();
        } catch (error) {
          console.warn(error);
          unavailable = true;
          pause.hidden = true;
        } finally {
          loading = false;
        }
      });
    }
    street?.sync();
  }
  pause.onclick = () => {
    save('paused', !state.paused);
    syncMotion();
  };
  reduced.onchange = syncMotion;
  function enter(link) {
    return link.matches('.door') ? street?.prepare(link.hash.slice(6)) : null;
  }
  function render(state, transition) {
    if (block.classList.contains('final')) finish(false);
    const interrupted = street?.cancel();
    menuCleanup();
    home.classList.remove('moving');
    if (dialog.open) dialog.close();
    const c = location.hash.startsWith('#case-') && current();
    home.hidden = !!c;
    view.hidden = !c;
    document.title = c ? c.n + ' · QISONA' : title;
    if (c) {
      previous = c.id;
      showCase(c, state?.step || 0);
      view.querySelector('h1').tabIndex = -1;
      scrollTo(0, state?.y || 0);
      (document.getElementById(state?.trigger) || $('#return')).focus({ preventScroll: true });
      transition?.();
    } else {
      view.replaceChildren();
      syncMotion();
      const target = document.getElementById(location.hash.slice(1)) || document.body;
      if (target.tagName === 'DETAILS') target.open = true;
      if (state?.y != null) scrollTo(0, state.y);
      else target.scrollIntoView();
      const trigger = state?.trigger ? document.getElementById(state.trigger) : target;
      if (trigger?.matches('a,button')) trigger.focus({ preventScroll: true });
      if (previous && (trigger?.matches('.door') || target.matches('.door'))) {
        scrollTo(0, 0);
        if (!interrupted) street?.back(previous);
      }
      entrances.forEach((a) => a.classList.toggle('visited', a.id === 'door-' + previous));
    }
  }
  function go(link, source = link) {
    if (
      link.id === 'return' &&
      history.state?.internal &&
      !history.state?.fromCase &&
      (!featured.includes(current()?.id) || history.state.fromDoor)
    )
      return history.back();
    if (link.id === 'return') {
      const dest = document.getElementById(link.hash.slice(1));
      history.replaceState({}, '', link.hash);
      render({});
      if (!dest?.matches('.door')) dest?.scrollIntoView({ block: 'center' });
      return;
    }
    const step = Math.max(
      0,
      $$('.tabs button').findIndex((b) => b.ariaPressed === 'true'),
    );
    history.replaceState({ ...history.state, y: scrollY, step, trigger: source.id }, '');
    const transition = source === link ? enter(link) : null;
    const state = {
      fromDoor: link.matches('.door'),
      fromCase: !!current(),
      internal: link.hash.startsWith('#case-'),
    };
    if (location.hash !== link.hash) history.pushState(state, '', link.hash);
    render(state, transition);
  }
  document.addEventListener('click', (e) => {
    if (!menu.contains(e.target)) toggleMenu(false);
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)
      return;
    e.preventDefault();
    if (a.matches('.door') && !view.hidden) return;
    go(a);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !dialog.open && !view.hidden && !menu.matches(':focus'))
      $('#return').click();
  });
  window.addEventListener('popstate', (e) => render(e.state));
  function finish(show) {
    scrollTo(0, 0);
    block.classList.toggle('final', show);
    $('#end').hidden = !show;
    $('#choices').inert = show;
    street?.finale(show);
    if (show) $('#end a').focus({ preventScroll: true });
    else $('#door-salamuri').focus({ preventScroll: true });
  }
  $('#above').onclick = $('#sky').onclick = () => finish(true);
  $('#end button').onclick = () => finish(false);
  $('#end a').onclick = () => finish(false);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#end').hidden) finish(false);
  });
  $('#above').hidden = !(state.bay && state.route && state.menu);
  render(history.state);
})();
