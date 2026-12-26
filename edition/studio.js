(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const t = window.t;
  let auto, byId, cases, title;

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
    cases = Object.keys(screens).map((id) => byId.get(id));
    auto.status = t('Собственный продукт · локальное демо');
    byId.get('travion').status = t('Демонстрационный проект');
    byId.get('salamuri').status = t('Клиентская работа');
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
  NEED.push('Автоматизация','Интеграции','Поддержка');
  const bs = { biz: '', need: new Set() };
  const chip = (v, on) =>
    `<button type="button" class="chip" aria-pressed="${on}" data-v="${esc(v)}">${esc(t(v))}</button>`;
  const place = $('#place'), format = $('#format');
  const cities = {msk:'Москва', tbs:'Тбилиси', kut:'Кутаиси'};
  let selectedCity = 'msk';
  function selectCity(id) {
    selectedCity = id;
    aimCity(id);
    const moscow = id === 'msk';
    $$('.atlas button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.place===id));
    $('.visit small').textContent = t(moscow?'Россия':'Грузия');
    $('.visit h3').textContent = t(cities[id]);
    $('.visit p').textContent = t(moscow ?
      'Встретимся в Москве или в пределах 15–20 км от МКАД. Место и время согласуем заранее.' :
      'Встречу может провести местный представитель QISONA. Место и время согласуем заранее.');
    if (!reduced.matches) $('.visit div').animate([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:230});
  }
  $$('.atlas button').forEach(b=>b.onclick=()=>selectCity(b.dataset.place));
  $('.visit a').onclick=()=>{
    $('#builder').open=true;$('#extras').open=true;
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
      $('#ref').value && byId.get($('#ref').value)?.n, $('#task').value.trim(),
      bs.biz && t('Тип бизнеса')+': '+t(bs.biz),
      bs.need.size && t('Нужно')+': '+[...bs.need].map(t).join(', '),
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
    $('#emailDraft').href='mailto:qisonaletodiani@gmail.com?body='+encodeURIComponent(t);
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
      $('#draft').open=true
      const r = document.createRange();
      r.selectNodeContents($('#out'));
      const s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
      $('#st').textContent = t('Текст выделен, нажмите Ctrl+C');
    }
  });
  brender();
  function aimCity(id){
    window.worldMap.focusCity(id);
    clock();
  }
  function clock(){
    $('.visit time').textContent=new Intl.DateTimeFormat(window.QS_LANG,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:selectedCity==='msk'?'Europe/Moscow':'Asia/Tbilisi'}).format(new Date())
  }
  setInterval(clock,15000)
  const L=k=>window.atlasCopy[k][['ru','en','ka','tr'].indexOf(window.QS_LANG)]
  const button=(label,attrs='')=>'<button type="button" '+attrs+'>'+label+'</button>'
  const link=(href,name)=>'<a target="_blank" rel="noopener" href="'+esc(href)+'">'+name+icon('outward')+'</a>'
  // One shared project order for the district, index, lab and next/previous navigation.
  const screens = {
    autoservice: ['os/orders', 'os/mobile'], travion: ['travion', '@travion'],
    salamuri: ['s-admin-d', 's-menu'], gratuito: ['g-site', 'g-mob'],
    myata: ['m-over', '@myata'], chuburu: ['@chuburu', 'c-home'],
    vardis: ['v-ru', '@vardis'], ves: ['ves-d', 'ves-m']
  }
  const labCopy = {
    stock: ['Заказ и склад','Order and stock','შეკვეთა და მარაგი','Sipariş ve stok'],
    orderState: ['Статус заказа','Order status','შეკვეთის სტატუსი','Sipariş durumu'],
    newOrder: ['Новый','New','ახალი','Yeni'],
    paid: ['Оплачен','Paid','გადახდილი','Ödendi'],
    cancelled: ['Отменён','Cancelled','გაუქმებული','İptal edildi'],
    available: ['Остаток на складе','In stock','მარაგში','Stokta'],
    jacket: ['Кашемировое пальто · S','Cashmere coat · S','ქაშმირის პალტო · S','Kaşmir palto · S'],
    crm: ['Изучить CRM','Explore the CRM','CRM-ის ნახვა',"CRM’i incele"],
    cashflow: ['Касса и отчёты','Cash and reports','სალარო და ანგარიშები','Kasa ve raporlar'],
    languages: ['Витрина и CRM','Storefront and CRM','ვიტრინა და CRM','Vitrin ve CRM'],
    viewer: ['Обзор экранов','Screen tour','ეკრანების მიმოხილვა','Ekran turu'],
    stills: ['Только оригинальные экраны. Выберите кадр и увеличьте детали.','Original screens only. Select an image and zoom in.','მხოლოდ ორიგინალი ეკრანები. აირჩიეთ და გაადიდეთ სურათი.','Yalnızca özgün ekranlar. Bir görsel seçin ve büyütün.'],
    inspect: ['Выберите экран для просмотра или откройте демо.','Select a screen or launch the demo.','აირჩიეთ ეკრანი ან გახსენით დემო.','Bir ekran seçin veya demoyu açın.'],
    fit: ['Вписать в экран','Fit to screen','ეკრანზე მორგება','Ekrana sığdır'],
    expand: ['На весь экран','Full screen','სრული ეკრანი','Tam ekran'],
    shrink: ['Выйти из полноэкранного режима','Exit full screen','სრული ეკრანიდან გამოსვლა','Tam ekrandan çık'],
  }
  const benefit = {
    autoservice: ['Мастер видит историю машины, когда клиент возвращается.', 'The mechanic can look up the car’s history when the customer returns.', 'მექანიკოსი კლიენტის დაბრუნებისას მანქანის ისტორიას ხედავს.', 'Müşteri döndüğünde usta aracın servis geçmişini görebilir.'],
    travion: ['Отправитель сравнивает машины без повторного ввода маршрута.', 'Shippers can compare trucks without entering the route again.', 'გამგზავნი მანქანებს მარშრუტის ხელახლა შეყვანის გარეშე ადარებს.', 'Gönderici rotayı yeniden girmeden araçları karşılaştırabilir.'],
    salamuri: ['Гость узнаёт цену и состав блюда до подхода к кассе.', 'Guests can check ingredients and prices before reaching the counter.', 'სტუმარი კერძის ფასსა და შემადგენლობას სალაროსთან მისვლამდე იგებს.', 'Misafirler kasaya gelmeden içeriği ve fiyatı görebilir.'],
    gratuito: ['Менеджер видит остаток после оплаты и отмены заказа.', 'Staff can check stock after a payment or cancellation.', 'მენეჯერი გადახდის ან გაუქმების შემდეგ მარაგის ნაშთს ხედავს.', 'Yönetici ödeme veya iptal sonrası kalan stoğu görebilir.'],
    myata: ['Администратор видит свободные окна у каждого мастера.', 'Reception can find open slots for each specialist.', 'ადმინისტრატორი თითოეული სპეციალისტის თავისუფალ დროს ხედავს.', 'Yönetici her uzmanın boş saatlerini görebilir.'],
    chuburu: ['Владелец сверяет наличные и поступления по карте по отдельности.', 'The owner can reconcile cash and card payments separately.', 'მფლობელი ნაღდი ფულისა და ბარათით გადახდებს ცალ-ცალკე ამოწმებს.', 'İşletme sahibi nakit ve kart gelirlerini ayrı ayrı kontrol edebilir.'],
    vardis: ['Владелец обновляет каталог на трёх языках из одной панели.', 'The owner updates all three languages from one dashboard.', 'მფლობელი კატალოგს სამ ენაზე ერთი პანელიდან აახლებს.', 'İşletme sahibi kataloğu tek panelden üç dilde güncelleyebilir.'],
    ves: ['Покупатель выбирает размер, а продавец получает готовый список вещей.', 'Buyers select a size and the seller receives an itemized list.', 'მყიდველი ზომას ირჩევს, გამყიდველი კი ნივთების სიას იღებს.', 'Müşteri beden seçer, satıcı ürün listesini alır.']
  }
  const translated = strings => strings[['ru','en','ka','tr'].indexOf(window.QS_LANG)]
  const words = key => labCopy[key] ? translated(labCopy[key]) : L(key)
  const labAction = {autoservice:'first',travion:'second',salamuri:'third',gratuito:'stock',myata:'crm',chuburu:'cashflow',vardis:'languages',ves:'viewer'}
  const imageURL=f=>f[0]==='@'?'edition/'+f.slice(1)+'.webp':img(f)
  const small=matchMedia('(max-width:760px)')
  let current=0,mode=Number(small.matches),forced=false,lab=0,city3d,loading=false,failed=false,paused=reduced.matches||!!navigator.connection?.saveData||navigator.deviceMemory<=2,progress=0,flightToken=0
  const car={car:0,slot:0,bay:0,step:0},cargo={to:0,weight:0,type:0,ready:false},basket=[0,0,0]
  let checkout=false
  const projectSettings={autoservice:[1,6],travion:[0,0],salamuri:[2,2],chuburu:[2,4],myata:[3,6],gratuito:[4,0],vardis:[4,0],ves:[4,7]}
  const project=()=>cases[current]
  function refer(id,service){
    let config=projectSettings[id]
    if(config)bs.biz=BIZ[config[0]]
    bs.need=new Set([NEED[service??config[1]]])
    $('#ref').value=id||'';$('#builder').open=true;$('#extras').open=true;brender()
  }
  $('#task').oninput=$('#ref').onchange=bupd
  function demoLinks(c) {
    const demos={
      autoservice:[],travion:[[c.demo.src,L('live')]],salamuri:[['work/salamuri-menu/index.html?lang='+(QS_LANG==='ru'?'ru':'en'),L('guest')],['work/salamuri-admin/index.html',L('owner')]],
      gratuito:[['work/gratuito-site/index.html',L('store')],['work/gratuito-crm/index.html','CRM']],
      myata:[['work/myata/index.html',L('live')]],chuburu:[['work/chuburu/index.html',L('live')]],
      vardis:['ru','ka','en'].flatMap(lang=>['home','admin'].map(k=>['work/vardis/index.html#'+lang+'-'+k,lang.toUpperCase()+' · '+(k==='admin'?'CRM':L('store'))])),ves:[]
    }[c.id]
    return demos.map(pair=>link(...pair)).join('')
  }
  function projectShots(c){
    const shotlist=[...c.gallery]
    if(c.id==='myata')for(const [,name,f] of c.demo.tabs)if(!shotlist.some(v=>v[0]===f))shotlist.push([f,name])
    return shotlist
  }
  function showcase(){
    const c=project(),[desk,mobile]=screens[c.id],i=current
    const pic=(f,n)=>`<button data-shot="${imageURL(f)}" class="device ${n?'phone':'browser'}" aria-label="${esc(t('Увеличить')+' · '+L(n?'mob':'desk'))}">
      <img loading="lazy" src="${imageURL(f)}" alt="${esc(c.n)} · ${L(n?'mob':'desk')}"></button>`
    // Secondary mobile screens provide a parallel view of another part of the same workflow.
    const extra = c.gallery.find(([f,,kind])=>kind==='m'&&f!==mobile)
    const companion = extra ? `<button class="companion" data-shot="${img(extra[0])}" aria-label="${esc(t('Увеличить')+' · '+extra[1])}"><img loading="lazy" src="${img(extra[0])}" alt="${esc(extra[1])}"></button>` : ''
    const shotlist=projectShots(c)
    $('#showcase').innerHTML=`
    <div class="projectHead"><div class="turn">${button(icon('arrow'),'id="prev" aria-label="'+L('prev')+'"')}<span>0${i+1} / 08</span>${button(icon('arrow'),'id="next" aria-label="'+L('next')+'"')}</div>
    <h2 tabindex="-1">${esc(c.n)}</h2>
    <div class="modes" role="group" aria-label="${L('format')}">${['desk','mob'].map((k,n)=>button(L(k),'data-device="'+n+'" aria-pressed="'+(mode===n)+'"')).join('')}</div></div>
    <div class="display" data-id="${c.id}" data-mode="${mode}">${pic(desk,0)+pic(mobile,1)+companion}</div>
    <div class="context"><div><small>${esc(c.status)}</small><h3>${esc(c.tag)}</h3><p>${esc(c.lead)}</p></div>
    <div><div class="actions"><a class="solid" href="#bench" data-lab="${i}">${words(labAction[c.id])} ${icon('arrow')}</a>
    ${demoLinks(c)}</div><small>${L('shot')}</small>
    <a class="proposal" href="#builder" data-proposal="${c.id}">${L('again')} ${icon('arrow')}</a></div></div>
    <details><summary>${L('story')}</summary><div class="story"><div><h3>${t('Задача')}</h3><p>${esc(c.problem)}</p><h3>${t('Роль')}</h3><p>${esc(c.role)}</p><h3>${translated(["Практическая польза","In use","პრაქტიკული სარგებელი","Pratik fayda"])}</h3><p>${translated(benefit[c.id])}</p></div>
    <div>${c.arch.map(([k,v])=>'<h3>'+esc(k)+'</h3><p>'+esc(v)+'</p>').join('')}</div>
    ${c.result?'<div><h3>'+t('Решения')+'</h3>'+c.decisions.map(s=>'<p>'+esc(s)+'</p>').join('')+'</div><div><h3>'+t('Результат')+'</h3><p>'+esc(c.result)+'</p>'+facts(c.facts)+'</div>':''}</div></details>
    <details id="moreShots"><summary>${L('full')}</summary><div class="gallery">${gallery(shotlist)}</div></details>
    <a class="caseNext" href="#case-${cases[(i+1)%cases.length].id}">${L('next')}<strong>${esc(cases[(i+1)%cases.length].n)}</strong>${icon('arrow')}</a>`
    $('#prev').onclick=()=>change(-1)
    $('#next').onclick=()=>change(1)
    $$('.modes button').forEach((el,n)=>el.onclick=()=>{
      forced=true;mode=n;$('.display').dataset.mode=n
      $$('.modes button').forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
      $$('.device').forEach((b,j)=>b.tabIndex=small.matches&&j!==n?-1:0)
    })
    $$('.device').forEach((b,j)=>b.tabIndex=small.matches&&j!==mode?-1:0)
    $$('.piece > a').forEach((a,j)=>a.setAttribute('aria-current',i===j))
  }
  function viewMode(kind){
    const detail=kind==='detail'
    $('#casePanel').hidden=!detail
    $('#catalog').hidden=$('#works .exTitle').hidden=detail
    $('#lab').hidden=kind==='wall'
    $('#labnav').hidden=detail
    $('#lab').classList.toggle('attached',detail)
    for(const node of $$('#lab .exTitle,#arena,#labs,#more'))node.hidden=detail
  }
  function select(index,scroll=true){
    viewMode('detail')
    current=index
    if(!forced)mode=Number(small.matches)
    lab=current;labUI()
    showcase()
    if(scroll){$('#works').scrollIntoView({behavior:'instant'});$('#showcase h2').focus({preventScroll:true})}
  }
  function change(step){
    const next=(current+step+cases.length)%cases.length
    history.replaceState(null,'','#case-'+cases[next].id)
    select(next,false);$(step<0?'#prev':'#next').focus({preventScroll:true})
  }
  small.addEventListener('change',()=>{forced=false;mode=Number(small.matches);showcase()})
  // The covers are framed excerpts. The viewer keeps the complete original screens.
  const plates={
    autoservice:['os/analytics','os/orders'],
    travion:['travion','travion-route'],
    salamuri:['s-menu2','s-menu','s-admin-d'],
    gratuito:['work/gratuito-site/photos/cargo-1.jpg','g-mob','g-site'],
    myata:['m-sched','m-an','@myata'],
    chuburu:['c-home','c-rep','@chuburu'],
    vardis:['v-ru','v-ka','v-admin'],
    ves:['ves-d','ves-m2']
  }
  function exhibit(c,i){
    const layers=plates[c.id].map(f=>`<img ${i>1?'loading="lazy"':''} decoding="async" src="${f.startsWith('work/')?f:imageURL(f)}" alt="">`).join('')
    return `<article class="piece">
      <a id="row-${c.id}" href="#case-${c.id}">
        <figure aria-hidden="true">${layers}</figure>
        <div class="caption"><strong>${esc(c.n)}</strong>${icon('outward')}</div>
        <div class="type">${esc(c.tag)}</div>
      </a>
      <p>${translated(benefit[c.id])}</p>
      <div class="credit"><small>${esc(c.status)}</small><a href="#case-${c.id}" data-trial="${i}">${words(labAction[c.id])} ${icon('arrow')}</a></div>
    </article>`
  }
  function indexUI(){
    $('#catalog').innerHTML=cases.map(exhibit).join('')
    cases.forEach((c,i)=>{
      let el=$$('#pins a')[i]
      if(!el){el=document.createElement('a');el.href='#case-'+c.id;el.textContent='0'+(i+1);$('#pins').append(el)}
      el.title=el.ariaLabel=c.n
    })
    $('#services').innerHTML=['build','crm','Telegram Mini Apps','auto','integ','support'].map((k,i)=>{
      const name=i===2?k:L(k),key=[0,6,1,9,10,11][i]
      return '<div><a href="'+(i<3?['web','crm','telegram'][i]+'-'+QS_LANG+'.html':'#builder')+'" '+(i>=3?'data-service="'+key+'"':'')+'>'+name+'</a><a href="#builder" data-service="'+key+'" aria-label="'+L('discuss')+' · '+name+'">'+icon('arrow')+'</a></div>'
    }).join('')
  }
  // Lab exercises keep state in memory only. Archived interfaces retain their original language.
  const inspected = new Map()
  let orderState = 0
  function screenTour(c){
    const shots=projectShots(c), index=inspected.get(c.id) ?? 0
    const [file,label]=shots[index]
    $('#bench').innerHTML=`<div><h3>${words(labAction[c.id])}</h3>
      <p>${words(c.demo.type==='shots'?'stills':'inspect')}</p>
      <div class="screenChoices">${shots.map(([,name],n)=>button(esc(name),'data-screen="'+n+'" aria-pressed="'+(index===n)+'"')).join('')}</div>
      <div class="actions">${demoLinks(c)}<a class="proposal" href="#builder" data-proposal="${c.id}">${L('discuss')}${icon('arrow')}</a></div>
      <small>${L('shot')}</small></div>
      <button class="labPreview" data-shot="${img(file)}" aria-label="${esc(t('Увеличить')+' · '+label)}">
        <img loading="lazy" src="${img(file)}" alt="${esc(label)}"></button>`
    $$('[data-screen]').forEach((el,n)=>el.onclick=()=>{
      inspected.set(c.id,n);screenTour(c)
      $('[data-screen][aria-pressed=true]').focus({preventScroll:true})
    })
  }
  function labUI(){
    const c=cases[lab]
    $('#labnav').innerHTML=cases.map((v,n)=>button(esc(v.n),'aria-pressed="'+(lab===n)+'" data-lab="'+n+'"')).join('')
    if(['myata','chuburu','vardis','ves'].includes(c.id))return screenTour(c)
    const selectBox=(id,label,arr,index,off=false)=>'<label>'+label+'<select id="'+id+'" '+(off?'disabled':'')+'>'+arr.map((v,i)=>'<option '+(i===index?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
    const cars=['Škoda Octavia','Kia Rio','Renault Duster'],times=['09:00','11:00','14:30'],bays=['01','03']
    const dest=['Санкт-Петербург','Казань','Краснодар','Екатеринбург','Новосибирск','Ростов-на-Дону'],weights=[1.5,3,5,10,20]
    const go=key=>button(L(key),'id="do" class="solid"')
    let controls='',result=''
    if(c.id==='autoservice'){
      controls=selectBox('car',L('vehicle'),cars,car.car,car.step)+selectBox('slot',L('time'),times,car.slot,car.step)+selectBox('bay',L('bay'),bays,car.bay,car.step)
      if(car.step<3)controls+=go(['save','start','done'][car.step])
      result='<strong>'+L(['pending','planned','busy','finished'][car.step])+'</strong><p>'+cars[car.car]+' · '+times[car.slot]+'</p>'+L('bay')+' '+bays[car.bay]
    }else if(c.id==='travion'){
      controls=selectBox('city',t('Куда'),dest.map(t),cargo.to)+selectBox('tons',L('tons'),weights,cargo.weight)+selectBox('bodyType',L('body'),[L('tent'),L('cold')],cargo.type)+go('prepare')
      const url=new URL(c.demo.src)
      url.search=new URLSearchParams({from:'Москва',to:dest[cargo.to],tons:weights[cargo.weight],body:['Тентованный','Рефрижератор'][cargo.type]})
      result='<strong>'+t('Москва')+' → '+t(dest[cargo.to])+'</strong><p>'+L('tons')+' · '+weights[cargo.weight]+' / '+L(cargo.type?'cold':'tent')+'</p>'+(cargo.ready?'<p>'+L('prepared')+'</p>'+link(url.href,L('calc')):'')
    }else if(c.id==='gratuito'){
      const states=['newOrder','paid','cancelled'].map(words)
      controls=selectBox('orderState',words('orderState'),states,orderState)
      result=`<strong>${states[orderState]}</strong><p>${words('jacket')} × 1</p>${words('available')} · ${orderState===1?0:1}`
    }else{
      const names=['dish1','dish2','dish3'].map(L)
      controls=names.map((name,i)=>`<div class="dish">${name}${[-1,1].map(n=>button(n<0?'−':'+','data-dish="'+i+'" data-step="'+n+'" aria-label="'+(n<0?'−':'+')+' '+name+'" '+(checkout||(!basket[i]&&n<0)||basket[i]+n>99?'disabled':''))).join('')}</div>`).join('')
      controls+=basket.some(Boolean)?go(checkout?'edit':'cash'):''
      result='<strong>'+L(checkout?'check':'order')+'</strong>'+names.map((v,n)=>basket[n]?'<p>'+v+' × '+basket[n]+'</p>':'').join('')
    }
    $('#bench').innerHTML=`<div><h3>${words(labAction[c.id])}</h3><small>${L('demo')}</small><div class="controls">${controls}</div><div class="actions">${demoLinks(c)}</div><small>${L("shot")}</small></div><div class="receipt"><div role="status">${result}</div><div class="actions">${button(L('reset'),'id="reset"')}<a href="#builder" data-proposal="${c.id}">${L('discuss')}${icon('arrow')}</a></div></div>`
    const redo=sel=>{labUI();const el=$(sel);(el&&!el.disabled?el:$('#reset')).focus({preventScroll:true})}
    for(const [id,obj,key] of [['car',car,'car'],['slot',car,'slot'],['bay',car,'bay'],['city',cargo,'to'],['tons',cargo,'weight'],['bodyType',cargo,'type']]){
      const el=$('#'+id);if(el)el.onchange=()=>{obj[key]=el.selectedIndex;if(obj===cargo)cargo.ready=false;redo('#'+id)}
    }
    if($('#orderState'))$('#orderState').onchange=e=>{orderState=e.target.selectedIndex;redo('#orderState')}
    if($('#do'))$('#do').onclick=()=>{if(c.id==='autoservice')car.step++;else if(c.id==='travion')cargo.ready=true;else checkout=!checkout;redo('#do')}
    $$('[data-dish]').forEach(el=>el.onclick=()=>{basket[el.dataset.dish]+=Number(el.dataset.step);redo('[data-dish="'+el.dataset.dish+'"][data-step="'+el.dataset.step+'"]')})
    $('#reset').onclick=()=>{if(c.id==="autoservice")Object.assign(car,{car:0,slot:0,bay:0,step:0});else if(c.id==="gratuito")orderState=0;else if(c.id==="travion")Object.assign(cargo,{type:0,weight:0,to:0,ready:false});else{basket.fill(0);checkout=false}redo('#reset')}
    city3d?.state(car.step?Number(bays[car.bay]):0,cargo.ready)
  }
  // Scrolling only reads the native position. No scroll locking or wheel listeners.
  const plate=$('.plate'),journey=$('#journey'),render=$('#render')
  function fallback(){
    failed=true;render.classList.remove('ready')
    $$('#pins a').forEach(el=>{el.style.left='';el.style.top=''})
    sync()
  }
  async function loadCity(){
    if(city3d||failed||loading||paused)return
    loading=true
    try{
      const {create,coupe}=await import('./city.js')
      const shell=await coupe()
      city3d=create(render,$$('#pins a'),fallback,shell)
      city3d.state(car.step&&car.bay?3:1,cargo.ready)
      sync()
    }catch(error){console.warn('Atlas 2D',error.message);fallback()}
    finally{loading=false}
  }
  let syncKey,manual=null,tween=0
  const head=document.querySelector('header')
  function sync(){
    const pos=plate.getBoundingClientRect()
    const visible=pos.bottom>head.offsetHeight && pos.top<innerHeight
    const natural=Math.min(1,Math.max(0,1-(pos.top-head.offsetHeight)/(innerHeight*.72)))
    if(!visible){manual=null;cancelAnimationFrame(tween)}
    progress=manual??natural
    const staticMode=paused||failed||!city3d
    plate.classList.toggle('evening',progress>.5)
    plate.classList.toggle('still',staticMode)
    const key=[progress>.5,staticMode,failed,paused,QS_LANG].join()
    if(key!==syncKey){
      syncKey=key
      $('#motion').hidden=failed
      $('#motion').setAttribute('aria-pressed',String(paused))
      $('#motion').ariaLabel=$('#motion').title=$('#motion').textContent=L(paused?'resume':'pause')
      $('#explore').hidden=staticMode
      $('#explore span').textContent=L(progress>.5?'plan':'district')
      $('.cityTitle p').textContent=L(staticMode?'stillCity':'visitCity')
    }
    city3d?.update(progress,visible&&!staticMode)
    if(pos.top<innerHeight*1.35&&pos.bottom>head.offsetHeight&&!failed&&!paused)loadCity()
  }
  let pending=false
  const queue=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;sync()})}}
  window.addEventListener('scroll',queue,{passive:true})
  window.addEventListener('resize',queue)
  new ResizeObserver(queue).observe($('#works'))
  $('#motion').onclick=()=>{paused=!paused;sync();if(!paused)loadCity()}
  reduced.onchange=()=>{paused=reduced.matches;sync()}
  function endOfScene(){return scrollY+plate.getBoundingClientRect().top-head.offsetHeight}
  $('#explore').onclick=()=>{
    cancelAnimationFrame(tween)
    const start=performance.now(),from=progress,to=progress>.5?0:1
    function step(time){
      const u=reduced.matches?1:Math.min(1,(time-start)/1100)
      manual=from+(to-from)*u*u*(3-2*u)
      sync()
      if(u<1)tween=requestAnimationFrame(step)
    }
    tween=requestAnimationFrame(step)
  }
  function fly(i){
    const token=++flightToken
    const open=()=>{history.pushState(null,'','#case-'+cases[i].id);select(i)}
    if(paused||failed||!city3d){open();return}
    if(progress<.7){
      manual=1;sync()
    }
    const start=performance.now(),y=scrollY
    plate.classList.add('flight')
    const finish=()=>{plate.classList.remove('flight');city3d.focus(-1,0)}
    function frame(now){
      if(token!==flightToken||paused||Math.abs(scrollY-y)>10){finish();return}
      const u=Math.min(1,(now-start)/650)
      city3d.focus(i,u*u*(3-2*u))
      if(u<1)requestAnimationFrame(frame)
      else{open();setTimeout(finish,550)}
    }
    requestAnimationFrame(frame)
  }
  const viewerFrame=document.createElement('div')
  viewerFrame.className='viewerFrame'
  viewerFrame.append(...dialog.children)
  dialog.append(viewerFrame)
  dialog.onclose=()=>{if(document.fullscreenElement===viewerFrame)document.exitFullscreen()}
  function zoom(src,alt){
    const im=new Image(), content=$('#content')
    im.src=src;im.alt=alt||t('Увеличить')
    const b=document.createElement('button')
    b.append(im)
    b.setAttribute('aria-label',t('Увеличить')+' · '+im.alt)
    b.onclick=e=>{
      const rect=im.getBoundingClientRect()
      const x=e.detail?(e.clientX-rect.x)/rect.width:.5
      const y=e.detail?(e.clientY-rect.y)/rect.height:.5
      const actual=b.classList.toggle('actual')
      b.setAttribute('aria-label',actual?words('fit'):t('Увеличить')+' · '+im.alt)
      content.scrollTo(actual?im.width*x-content.clientWidth/2:0,actual?im.height*y-content.clientHeight/2:0)
    }
    const form=$('form',dialog)
    if($('#fullscreen'))$('#fullscreen').textContent=words('expand')
    if(document.fullscreenEnabled&&!$('#fullscreen')){
      const full=document.createElement('button')
      full.id='fullscreen';full.type='button';full.textContent=words('expand')
      full.onclick=async()=>{
        try{if(document.fullscreenElement===viewerFrame)await document.exitFullscreen();else await content.parentElement.requestFullscreen()}
        catch{full.hidden=true}
      }
      document.addEventListener('fullscreenchange',()=>full.textContent=words(document.fullscreenElement===viewerFrame?'shrink':'expand'))
      form.prepend(full)
    }
    dialog.setAttribute('aria-label',im.alt)
    content.replaceChildren(b);dialog.showModal()
  }
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  function route(){
    const key=location.hash.slice(1),pos=cases.findIndex(c=>'case-'+c.id===key)
    if(pos>=0){select(pos);return}
    if(key==='bench'&&!$('#lab').hidden){$('#bench').scrollIntoView();return}
    if(['arena','lab','more','labs','bench'].includes(key)){
      viewMode('lab')
      if(key==='arena'||key==='more')$('#'+key).open=true
    }else if(key==='builder'){
      $('#builder').open=true
    }else if(key==='street'||key==='choices'){
      manual=1;scrollTo(0,endOfScene());sync();return
    }else if(['','works','catalog','top'].includes(key)){
      viewMode('wall')
    }
    const target=document.getElementById(key)
    if(target)target.scrollIntoView()
  }
  window.addEventListener('hashchange',route)
  window.addEventListener('keydown',e=>{if(e.key==='Escape')flightToken++})
  document.addEventListener('click',e=>{
    const a=e.target.closest('a,button')
    if(!menu.contains(e.target)&&!e.target.closest('.language'))toggleMenu(false)
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    if(!a.closest('#pins'))flightToken++
    if(a.hash==='#works'&&location.hash==='#works')viewMode('wall')
    if(a.dataset.shot)zoom(a.dataset.shot,a.querySelector('img')?.alt)
    if(a.dataset.proposal)refer(a.dataset.proposal)
    if(a.dataset.service)refer('',Number(a.dataset.service))
    if(a.dataset.lab!==undefined){
      lab=Number(a.dataset.lab);labUI()
      if(a.tagName==='BUTTON')$('#labnav [aria-pressed=true]').focus({preventScroll:true})
    }
    if(a.hash?.startsWith('#case-')){
      e.preventDefault()
      const i=cases.findIndex(c=>'#case-'+c.id===a.hash)
      if(i<0)return
      if(a.closest('#journey'))fly(i)
      else{
        history.pushState(null,'',a.hash)
        const trial=a.hasAttribute('data-trial')
        select(i,!trial)
        if(trial){$('#bench').scrollIntoView();$('#bench').focus({preventScroll:true})}
      }
    }
  })
  function localize(){
    const id=$('#ref').value
    catalogue()
    $$('[data-at]').forEach(el=>el.textContent=L(el.dataset.at))
    $('#ref').innerHTML='<option value="">'+L('none')+'</option>'+cases.map(c=>'<option value="'+c.id+'">'+esc(c.n)+'</option>').join('')
    $('#ref').value=id
    selectCity(selectedCity);brender();indexUI();showcase();labUI();syncKey=null;sync();toggleMenu(false)
  }
  window.addEventListener('qs-language',localize)
  localize()
  if(location.hash)requestAnimationFrame(route)
  // Wait for intent before allocating the renderer on the landing screen.
  for(const event of ['pointerenter','focus']){
    $('#explore').addEventListener(event,loadCity)
  }
})();
