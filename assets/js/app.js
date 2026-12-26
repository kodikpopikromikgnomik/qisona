(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const t = window.t;
  let auto, byId, cases, title;
  const featured = ['autoservice', 'travion', 'salamuri'];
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
  const menu = $('#hamb');
  function toggleMenu(show) {
    $('#nav').classList.toggle('expanded', show);
    menu.setAttribute('aria-expanded', show);
    menu.setAttribute('aria-label', show ? t('Закрыть меню') : t('Меню'));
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

  function gallery(items) {
    return items
      .map(
        ([file, label, mode]) => `<figure>
    <button class="zoom" data-shot="${img(file)}" aria-label="${t('Увеличить')} · ${esc(label)}"><img loading="lazy" src="${img(file)}" alt="${esc(label)}"></button>
    <figcaption>${esc(label)}${mode && mode.length > 1 ? ' · ' + esc(mode) : ''}</figcaption></figure>`,
      )
      .join('');
  }
  function facts(list) {
    return `<div class="facts">${list.map(([n, s]) => `<div><b>${esc(n)}</b><p>${esc(s)}</p></div>`).join('')}</div>`;
  }
  let observer;
  function catalogue() {
    title = document.title;
    const D = JSON.parse(JSON.stringify(window.QS_DATA));
    const copy = window['QS_DATA_' + window.QS_LANG.toUpperCase()];
    if (copy) {
      D.cases.forEach(c => Object.assign(c,copy.cases[c.id]));
      Object.assign(D.arena,copy.arena);
      D.lab = copy.lab;
      D.more = copy.more;
    }
    D.cases.push(window.qsFreight(t));
    auto = {
      id: 'autoservice',
      n: 'AutoService OS',
      tag: t('Запись и CRM для автосервиса'),
      status: t('Собственный продукт · Локальная версия с демоданными'),
      lead: t('Клиент выбирает время в Telegram. Администратор видит запись в CRM и распределяет машины по боксам. Мастер находит историю визитов в карточке автомобиля.'),
      problem: t('Проследить путь одной машины от записи до завершения работ и сохранить историю обслуживания для следующего визита.'),
      role: t('Разработка продукта и интерфейса CRM'),
      arch: [
        [
          t('Заказ-наряды'),
          t('На одном экране видны статус заказа, мастер и сумма.'),
        ],
        [
          t('Аналитика'),
          t('Заказы, выручку и средний чек можно сравнить по мастерам.'),
        ],
        [
          t('Финансы'),
          t('В отчёте собраны поступления, задолженность и выручка по дням.'),
        ],
      ],
      demo: { type: 'local' },
      gallery: [
        ['os/orders', t('Заказ-наряды')],
        ['os/analytics', t('Аналитика')],
        ['os/mobile', t('Аналитика на телефоне'), 'm'],
        ['os/finance', t('Финансы')],
      ],
    };
    byId = new Map([...D.cases, auto].map((c) => [c.id, c]));
    cases = [...new Set([...featured, ...byId.keys()])].map((id) => byId.get(id));
    auto.status = t('Собственный продукт · локальное демо');
    byId.get('travion').status = t('Демонстрационный проект');
    byId.get('salamuri').status = t('Клиентская работа');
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
    $$('.proof').forEach(el => el.remove());
    const proofs = [
      ['salamuri', 'Как гость выбирает блюдо?'],
      ['autoservice', 'Как распределить записи?'],
      ['chuburu', 'Как принять заказ в Telegram?'],
    ];
    $$('#business .row').forEach((a, i) => {
      const [id, ru] = proofs[i];
      a.insertAdjacentHTML(
        'afterend',
        `<a class="proof more" href="#case-${id}">${t(ru)} · ${byId.get(id).n} ${icon('arrow')}</a>`,
      );
    });
    const previews = $$('#exhibit img,#rows img');
    if ('IntersectionObserver' in window) {
      observer?.disconnect();
      observer = new IntersectionObserver(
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
  }
  catalogue();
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
  const place = $('#place'), format = $('#format');
  const cities = {msk:'Москва', tbs:'Тбилиси', kut:'Кутаиси'};
  let selectedCity = 'msk';
  function selectCity(id) {
    selectedCity = id;
    const moscow = id === 'msk';
    $$('.atlas button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.place===id));
    $('.visit small').textContent = t(moscow?'Россия':'Грузия');
    $('.visit h3').textContent = t(cities[id]);
    $('.visit p').textContent = t(moscow ?
      'Встретимся в Москве или в пределах 15–20 км от МКАД. Место и время согласуем заранее.' :
      'Встречу может провести местный представитель QISONA. Место и время согласуем заранее.');
    if (!reduced.matches) $('.visit div').animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:230});
  }
  function team() {
    $$('.portrait').forEach(el=>{
      if (el.querySelector('img')) return;
      const name = el.nextElementSibling.textContent.split(' ');
      el.textContent = name[0][0]+name.at(-1)[0];
    });
  }
  team();
  selectCity(selectedCity);
  $$('.atlas button').forEach(b=>b.onclick=()=>selectCity(b.dataset.place));
  $('.visit a').onclick=()=>{
    format.value='local';
    place.value=selectedCity;
    updateFormat();
    requestAnimationFrame(()=>format.focus({preventScroll:true}));
  };
  function updateFormat() {
    const local=format.value==='local';
    $('#place option[value=other]').disabled=local;
    if(local && place.value==='other') place.value=selectedCity;
    if(place.value!=='other') selectCity(place.value);
    bupd();
  }
  place.onchange=format.onchange=updateFormat;
  function btext() {
    const nm=$('#nm').value.trim(), local=format.value==='local';
    return [
      t('Здравствуйте!'), nm,
      t('Тип бизнеса')+': '+t(bs.biz),
      t('Нужно')+': '+([...bs.need].map(t).join(', ') || t('пока не знаю, нужна консультация')),
      t('Формат')+': '+t(local?'Лично':'Онлайн'),
      place.value!=='other' && t('Город')+': '+t(cities[place.value]),
      local && t('Хочу согласовать время встречи.'),
      t('Подскажите сроки и стоимость.')
    ].filter(Boolean).join('\n');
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
          t('Заказ из каталога попадает к менеджеру. После оплаты CRM списывает товар со склада.'),
          src,
        ]);
      case 'vardis':
        return ['ru', 'ka', 'en'].flatMap((lang) =>
          ['home', 'admin'].map((key) => [
            lang.toUpperCase() + ' · ' + (key === 'admin' ? 'CRM' : t('Сайт')),
            key === 'admin' ? 'v-admin' : lang === 'ka' ? 'v-ka' : 'v-ru',
            t('Язык и раздел применяются при запуске демо.'),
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
  let bayStep;
  function workshop(panel) {
    const bay = t('Бокс');
    const car = 'Škoda Octavia · А 247 МК';
    const service = t('Замена масла');
    panel.setAttribute('aria-live', 'polite');
    let selected = state.bay;
    function draw(step) {
      bayStep=step;
      const names = [t('Запись'), bay, t('Карточка авто')];
      panel.innerHTML = `<small>${t('Учебные данные · всё вымышлено')}</small>
        <h3>${step === 1 ? t('Распределение записи') : names[step]}</h3>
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
        `<div class="schedule">${['01', '03'].map((n) => `<div class="${selected === n ? 'booked' : ''}">${bay} ${n}<br>11:00 · ${selected === n ? 'Škoda' : t('Свободно')}</div>`).join('')}</div>`,
      );
      if (!step) button(t('К расписанию'), () => draw(1));
      if (step === 1) {
        $('p', panel).after(t('Выберите свободный бокс'));
        for (const n of ['01', '03'])
          button(bay + ' ' + n, () => {
            selected = n;
            save('bay', n);
            draw(2);
          });
      }
      if (step === 2)
        $('p', panel).after(bay + ' ' + selected + ' · ' + t('Запланировано'));
      if (step) {
        button(
          step === 1 ? t('Детали записи') : t('Изменить бокс'),
          () => draw(step - 1),
          false,
        );
        button(
          t('Сбросить'),
          () => {
            selected = null;
            save('bay', null);
            draw(1);
          },
          false,
        );
      }
    }
    draw(bayStep ?? (selected ? 2 : 1));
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
    const names = cities.map(t);
    panel.innerHTML = `<div class="map"><small>${t('Схема маршрута')}</small><svg viewBox="0 0 300 70" preserveAspectRatio="none"><path fill="none" stroke="#ff542f" stroke-width="3"/><circle cx="15" cy="36" r="6"/><circle r="6"/></svg><strong></strong></div><div class="route"><small>${t('Откуда')}</small><strong>${t('Москва')}</strong>
      <label>${t('Куда')}<select id="city">${names.map((n, i) => `<option value="${cities[i]}">${n}</option>`).join('')}</select></label></div>
      <label>${t('Грузоподъёмность · тентованный кузов')}<select id="tons">${[1.5, 3, 5, 10, 20].map((n) => `<option value="${n}">${n} ${t('т')}</option>`).join('')}</select></label>
      <button class="btn primary">${t('Подтвердить маршрут')}</button><p role="status"></p><a class="more" target="_blank" rel="noopener">${t('Рассчитать в новой вкладке')} ${icon('outward')}</a>
      <p>${t('Расчёт демонстрационный. Заявка останется черновиком на устройстве. Ничего не отправлено.')}</p>`;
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
        t('Москва') + ' → ' + names[i] + ' · ' + $('#tons').value + t(' т');
      status.textContent =
        state.route?.to === cities[i] && state.route.tons === $('#tons').value
          ? t('Направление выбрано')
          : '';
      $('button', panel).onclick = () => {
        save('route', { to: cities[i], tons: $('#tons').value });
        status.textContent = t('Направление выбрано. На улице фура отъедет от рампы.');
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
    frame.title = t('Гостевое меню');
    frame.src = c.demo.a.src + '?lang=' + (window.QS_LANG === 'ru' ? 'ru' : 'en');
    panel.innerHTML = `<button class="more">${t('Панель владельца')} ${icon('outward')}</button><p role="status">${t('Загружаю меню…')}</p>`;
    panel.insertAdjacentHTML(
      'beforeend',
      `<a class="more" href="${frame.src}" target="_blank" rel="noopener">${t('Меню в новой вкладке')} ${icon('outward')}</a><button class="sample more" data-shot="${img(c.demo.a.poster)}">${t('Пример меню')}</button>`,
    );
    const timer = setTimeout(() => {
      if (panel.isConnected) panel.dataset.timeout = 'true';
      if (panel.isConnected)
        $('p', panel).textContent = t('Меню не ответило. Откройте пример или прямую ссылку.');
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
    frame.onload = () => {
      const language = window.QS_LANG === 'ru' ? 'ru' : 'en';
      frame.contentDocument?.querySelector('[data-lang="'+language+'"]')?.click();
    };
    panel.append(frame);
    $('button', panel).onclick = () => {
      const admin = document.createElement('iframe');
      admin.title = t('Панель владельца');
      admin.src = c.demo.b.src;
      showDialog(admin, 'desktop');
    };
  }
  const demos = { autoservice: workshop, travion: freight, salamuri: restaurant };
  function showCase(c, initial = 0, keepMenu = false) {
    const demo = demos[c.id],
      items = demo ? [] : steps(c);
    const next = cases[(cases.indexOf(c) + 1) % cases.length];
    const target = keepMenu ? document.createElement('main') : view;
    target.innerHTML = `
    <a class="more" id="return" href="#${demo ? 'door-' + c.id : 'row-' + c.id}">${icon('arrow', 'back')}${demo ? t('Вернуться на улицу') : t('Назад')}</a>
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
    <p class="role">${t('Демо и снимки экранов представлены на языках исходного проекта.')}</p>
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
      <p class="role">${c === auto ? t('Снимки локальной версии · Демоданные') : t('Снимки настоящих страниц проекта.')}</p>
      <div class="gallery">${gallery(c.gallery)}</div>
    </section>
    <div class="case-end"><a id="next-case" href="#case-${next.id}" class="more">${t('Следующий проект')} · ${esc(next.n)} ${icon('outward')}</a>
    <a class="btn primary" href="https://t.me/QisonaRRL" target="_blank" rel="noopener">${icon('send')}${t('Написать в Telegram')}</a></div>`;
    if (keepMenu) {
      $('#return').replaceWith($('#return',target));
      $('.try>div').replaceWith($('.try>div',target));
      $$('#case > :not(.try):not(#return)').forEach(el=>el.remove());
      view.append(...[...target.children].filter(el=>!el.matches('.try')));
      const frame=$('.console iframe');
      const code=window.QS_LANG==='ru'?'ru':'en';
      frame.title=t('Гостевое меню');
      frame.contentDocument?.querySelector('[data-lang="'+code+'"]')?.click();
      $('.console button').innerHTML=t('Панель владельца')+icon('outward');
      $('.console .sample').textContent=t('Пример меню');
      $('.console a').href=c.demo.a.src+'?lang='+code;
      $('.console a').innerHTML=t('Меню в новой вкладке')+icon('outward');
      $('.console p').textContent=t($('.console').dataset.timeout ? 'Меню не ответило. Откройте пример или прямую ссылку.' : 'Загружаю меню…');
    }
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
    if (keepMenu) return;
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
      stage.innerHTML = `<button class="${mobile ? 'phone' : 'wide'}" data-shot="${img(poster)}" aria-label="${t('Увеличить')} · ${esc(label)}"><img src="${img(poster)}" alt="${esc(label)}"></button>`;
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
    pause.append(state.paused ? t('Включить 3D') : t('Стоп-кадр'));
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
      bayStep=undefined;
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
    if (!menu.contains(e.target) && !e.target.closest('.language')) toggleMenu(false);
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
  window.addEventListener('qs-language',()=>{
    const opened=$$('#lab details').map(d=>d.open);
    const active=$$('.tabs button').findIndex(b=>b.getAttribute('aria-pressed')==='true');
    const route=[$('#city')?.value,$('#tons')?.value];
    const section=$$('#case section').findIndex(el=>el.getBoundingClientRect().bottom>0);
    const offset=$$('#case section')[section]?.getBoundingClientRect().top;
    catalogue();
    $$('#lab details').forEach((d,i)=>d.open=opened[i]);
    team();
    selectCity(selectedCity);
    brender();
    toggleMenu($('#nav').classList.contains('expanded'));
    syncMotion();
    const c=current();
    if (c) {
      document.title=c.n+' · QISONA';
      showCase(c,Math.max(0,active),c.id==='salamuri');
      if(route[0]){
        $('#city').value=route[0];
        $('#tons').value=route[1];
        $('.console').onchange();
      }
      if(section>=0) scrollBy({top:$$('#case section')[section].getBoundingClientRect().top-offset,behavior:'instant'});
    }
  });
  render(history.state);
})();

