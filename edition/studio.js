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
  const bs = { biz: BIZ[0], need: new Set() };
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
      $('#ref').value && byId.get($('#ref').value)?.n, $('#task').value.trim(),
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
    $('.mail').href='mailto:qisonaletodiani@gmail.com?body='+encodeURIComponent(t);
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
  // Map uses equirectangular lon/lat on a 360 × 180 artboard.
  function aimCity(id){
    const map=$('#earth'), index=['msk','tbs','kut'].indexOf(id);
    const [x,y]=[[217.62,34.25],[224.8,48.28],[222.7,47.73]][index];
    map.style.transform='translate('+(180-x*6)+'px,'+(90-y*6)+'px) scale(6)';
    $$('#earth circle').forEach((el,i)=>el.classList.toggle('chosen',i===index));
    clock()
  }
  function clock(){
    $('.visit time').textContent=new Intl.DateTimeFormat(window.QS_LANG,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:selectedCity==='msk'?'Europe/Moscow':'Asia/Tbilisi'}).format(new Date())
  }
  setInterval(clock,15000)
  $('#overview').onclick=()=>$('#earth').style.transform='none'
  const L=k=>window.atlasCopy[k][['ru','en','ka','tr'].indexOf(window.QS_LANG)]
  const button=(label,attrs='')=>'<button type="button" '+attrs+'>'+label+'</button>'
  const link=(href,name)=>'<a target="_blank" rel="noopener" href="'+esc(href)+'">'+name+icon('outward')+'</a>'
  const screens={
    autoservice:['os/orders','os/mobile'],travion:['travion','@travion'],salamuri:['s-admin-d','s-menu'],
    gratuito:['g-site','g-mob'],ves:['ves-d','ves-m'],myata:['m-over','@myata'],chuburu:['@chuburu','c-home'],vardis:['v-ru','@vardis']
  }
  const imageURL=f=>f[0]==='@'?'edition/'+f.slice(1)+'.webp':img(f)
  const quick=['first','second','third']
  const small=matchMedia('(max-width:760px)')
  let current=0,mode=Number(small.matches),forced=false,lab=0,city3d,loading=false,failed=false,paused=reduced.matches||!!navigator.connection?.saveData,progress=0,flightToken=0
  const car={car:0,slot:0,bay:0,step:0},cargo={to:0,weight:0,type:0,ready:false},basket=[0,0,0]
  let checkout=false
  const projectSettings={autoservice:[1,6],travion:[0,0],salamuri:[2,2],chuburu:[2,4],myata:[3,6],gratuito:[4,0],vardis:[4,0],ves:[4,7]}
  const project=()=>cases[current]
  function refer(id,service){
    let config=projectSettings[id]
    if(config)bs.biz=BIZ[config[0]]
    bs.need=new Set([NEED[service??config[1]]])
    $('#ref').value=id||'';$('#builder').open=true;brender()
  }
  $('#task').oninput=$('#ref').onchange=bupd
  function showcase(){
    const c=project(),[desk,mobile]=screens[c.id],i=current,lead=i<3
    const pic=(f,n)=>'<button data-shot="'+imageURL(f)+'" class="device '+(n?'phone':'browser')+'" aria-label="'+esc(t('Увеличить')+' · '+L(n?'mob':'desk'))+'"><img loading="lazy" src="'+imageURL(f)+'" alt="'+esc(c.n)+' · '+L(n?'mob':'desk')+'"></button>'
    const demos={
      autoservice:[],travion:[[c.demo.src,L('live')]],salamuri:[['work/salamuri-menu/index.html?lang='+(QS_LANG==='ru'?'ru':'en'),L('guest')],['work/salamuri-admin/index.html',L('owner')]],
      gratuito:[['work/gratuito-site/index.html',L('store')],['work/gratuito-crm/index.html','CRM']],
      myata:[['work/myata/index.html',L('live')]],chuburu:[['work/chuburu/index.html',L('live')]],
      vardis:['ru','ka','en'].flatMap(lang=>['home','admin'].map(k=>['work/vardis/index.html#'+lang+'-'+k,lang.toUpperCase()+' · '+(k==='admin'?'CRM':L('store'))])),ves:[]
    }[c.id]
    const shotlist=[...c.gallery]
    if(c.id==='myata')for(const [key,name,f] of c.demo.tabs)if(!shotlist.some(v=>v[0]===f))shotlist.push([f,name])
    $('#showcase').innerHTML=`
    <div class="projectHead"><div class="turn">${button(icon('arrow'),'id="prev" aria-label="'+L('prev')+'"')}<span>0${i+1} / 08</span>${button(icon('arrow'),'id="next" aria-label="'+L('next')+'"')}</div>
    <h2 tabindex="-1">${esc(c.n)}</h2>
    <div class="modes" role="group" aria-label="${L('format')}">${['desk','mob'].map((k,n)=>button(L(k),'data-device="'+n+'" aria-pressed="'+(mode===n)+'"')).join('')}</div></div>
    <div class="display" data-id="${c.id}" data-mode="${mode}">${pic(desk,0)+pic(mobile,1)}</div>
    <div class="context"><div><small>${esc(c.status)}</small><h3>${esc(c.tag)}</h3><p>${esc(c.lead)}</p></div>
    <div><div class="actions">${lead?'<a class="solid" href="#lab" data-lab="'+i+'">'+L(quick[i])+icon('arrow')+'</a>':''}
    ${demos.map(pair=>link(...pair)).join('')}${c.id==='ves'?button(L('full'),'id="ves-gallery"'):''}</div><small>${L('shot')}</small>
    <a class="proposal" href="#builder" data-proposal="${c.id}">${L('again')} ${icon('arrow')}</a></div></div>
    <details><summary>${L('story')}</summary><div class="story"><div><h3>${t('Задача')}</h3><p>${esc(c.problem)}</p><h3>${t('Роль')}</h3><p>${esc(c.role)}</p></div>
    <div>${c.arch.map(([k,v])=>'<h3>'+esc(k)+'</h3><p>'+esc(v)+'</p>').join('')}</div>
    ${c.result?'<div><h3>'+t('Решения')+'</h3>'+c.decisions.map(s=>'<p>'+esc(s)+'</p>').join('')+'</div><div><h3>'+t('Результат')+'</h3><p>'+esc(c.result)+'</p>'+facts(c.facts)+'</div>':''}</div></details>
    <details id="moreShots"><summary>${L('full')}</summary><div class="gallery">${gallery(shotlist)}</div></details>`
    $('#prev').onclick=()=>change(-1)
    $('#next').onclick=()=>change(1)
    if($('#ves-gallery'))$('#ves-gallery').onclick=()=>{$('#moreShots').open=true;$('#moreShots').scrollIntoView()}
    $$('.modes button').forEach((el,n)=>el.onclick=()=>{
      forced=true;mode=n;$('.display').dataset.mode=n
      $$('.modes button').forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
      $$('.device').forEach((b,j)=>b.tabIndex=small.matches&&j!==n?-1:0)
    })
    $$('.device').forEach((b,j)=>b.tabIndex=small.matches&&j!==mode?-1:0)
    $$('#catalog a').forEach((a,j)=>a.setAttribute('aria-current',i===j))
  }
  function select(index,scroll=true){
    current=index
    if(!forced)mode=Number(small.matches)
    if(current<3){lab=current;labUI()}
    showcase()
    if(scroll){$('#works').scrollIntoView({behavior:paused?'instant':'smooth'});$('#showcase h2').focus({preventScroll:true})}
  }
  function change(step){
    const next=(current+step+cases.length)%cases.length
    history.replaceState(null,'','#case-'+cases[next].id)
    select(next,false);$(step<0?'#prev':'#next').focus({preventScroll:true})
  }
  small.addEventListener('change',()=>{forced=false;select(current,false)})
  function indexUI(){
    $('#catalog').innerHTML=cases.map((c,i)=>`<a href="#case-${c.id}" id="row-${c.id}"><span>0${i+1}</span><strong>${esc(c.n)}</strong><span>${esc(c.tag)}</span>${icon('outward')}</a>`).join('')
    const first=cases.slice(0,3)
    $('.entries').innerHTML=first.map((c,i)=>`<a id="door-${c.id}" href="#case-${c.id}"><span>0${i+1}</span><div>${esc(c.n)}<small>${L(quick[i])}</small></div>${icon('outward')}</a>`).join('')
    first.forEach((c,i)=>{
      let el=$$('#pins a')[i]
      if(!el){el=document.createElement('a');el.href='#case-'+c.id;el.textContent='0'+(i+1);$('#pins').append(el)}
      el.ariaLabel=c.n+' · '+L(quick[i])
    })
    $('#services').innerHTML=['build','crm','Telegram Mini Apps','auto','integ','support'].map((k,i)=>{
      const name=i===2?k:L(k),key=[0,6,1,9,10,11][i]
      return '<div><a href="'+(i<3?['web','crm','telegram'][i]+'-'+QS_LANG+'.html':'#builder')+'" '+(i>=3?'data-service="'+key+'"':'')+'>'+name+'</a><a href="#builder" data-service="'+key+'" aria-label="'+L('discuss')+' · '+name+'">'+icon('arrow')+'</a></div>'
    }).join('')
  }
  // Three reversible local exercises. No personal details or orders are sent.
  function labUI(){
    const c=cases[lab],actions=['first','second','third']
    $('#labnav').innerHTML=cases.slice(0,3).map((v,n)=>button(esc(v.n),'aria-pressed="'+(lab===n)+'" data-lab="'+n+'"')).join('')
    const selectBox=(id,label,arr,index,off=false)=>'<label>'+label+'<select id="'+id+'" '+(off?'disabled':'')+'>'+arr.map((v,i)=>'<option '+(i===index?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'
    const cars=['Škoda Octavia','Kia Rio','Renault Duster'],times=['09:00','11:00','14:30'],bays=['01','03']
    const dest=['Санкт-Петербург','Казань','Краснодар','Екатеринбург','Новосибирск','Ростов-на-Дону'],weights=[1.5,3,5,10,20]
    const go=key=>button(L(key),'id="do" class="solid"')
    let controls='',result=''
    if(lab===0){
      controls=selectBox('car',L('vehicle'),cars,car.car,car.step)+selectBox('slot',L('time'),times,car.slot,car.step)+selectBox('bay',L('bay'),bays,car.bay,car.step)
      if(car.step<3)controls+=go(['save','start','done'][car.step])
      result='<strong>'+L(['pending','planned','busy','finished'][car.step])+'</strong><p>'+cars[car.car]+' · '+times[car.slot]+'</p>'+L('bay')+' '+bays[car.bay]
    }else if(lab===1){
      controls=selectBox('city',t('Куда'),dest.map(t),cargo.to)+selectBox('tons',L('tons'),weights,cargo.weight)+selectBox('bodyType',L('body'),[L('tent'),L('cold')],cargo.type)+go('prepare')
      const url=new URL(c.demo.src)
      url.search=new URLSearchParams({from:'Москва',to:dest[cargo.to],tons:weights[cargo.weight],body:['Тентованный','Рефрижератор'][cargo.type]})
      result='<strong>'+t('Москва')+' → '+t(dest[cargo.to])+'</strong><p>'+L('tons')+' · '+weights[cargo.weight]+' / '+L(cargo.type?'cold':'tent')+'</p>'+(cargo.ready?'<p>'+L('prepared')+'</p>'+link(url.href,L('calc')):'')
    }else{
      const names=['dish1','dish2','dish3'].map(L)
      controls=names.map((name,i)=>`<div class="dish">${name}${[-1,1].map(n=>button(n<0?'−':'+','data-dish="'+i+'" data-step="'+n+'" aria-label="'+(n<0?'−':'+')+' '+name+'" '+(checkout||(!basket[i]&&n<0)||basket[i]+n>99?'disabled':''))).join('')}</div>`).join('')
      controls+=basket.some(Boolean)?go(checkout?'edit':'cash'):''
      result='<strong>'+L(checkout?'check':'order')+'</strong>'+names.map((v,n)=>basket[n]?'<p>'+v+' × '+basket[n]+'</p>':'').join('')
    }
    $('#bench').innerHTML=`<div><h3>${L(actions[lab])}</h3><small>${L('demo')}</small><div class="controls">${controls}</div></div><div class="receipt"><div role="status">${result}</div><div class="actions">${button(L('reset'),'id="reset"')}<a href="#builder" data-proposal="${c.id}">${L('discuss')}${icon('arrow')}</a></div></div>`
    const redo=sel=>{labUI();const el=$(sel);(el&&!el.disabled?el:$('#reset')).focus({preventScroll:true})}
    for(const [id,obj,key] of [['car',car,'car'],['slot',car,'slot'],['bay',car,'bay'],['city',cargo,'to'],['tons',cargo,'weight'],['bodyType',cargo,'type']]){
      const el=$('#'+id);if(el)el.onchange=()=>{obj[key]=el.selectedIndex;if(obj===cargo)cargo.ready=false;redo('#'+id)}
    }
    if($('#do'))$('#do').onclick=()=>{if(!lab)car.step++;else if(lab===1)cargo.ready=true;else checkout=!checkout;redo('#do')}
    $$('[data-dish]').forEach(el=>el.onclick=()=>{basket[el.dataset.dish]+=Number(el.dataset.step);redo('[data-dish="'+el.dataset.dish+'"][data-step="'+el.dataset.step+'"]')})
    $('#reset').onclick=()=>{if(!lab)Object.assign(car,{car:0,slot:0,bay:0,step:0});else if(lab===1)Object.assign(cargo,{type:0,weight:0,to:0,ready:false});else{basket.fill(0);checkout=false}redo('#reset')}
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
  let syncKey
  function sync(){
    const pos=journey.getBoundingClientRect()
    progress=Math.max(0,Math.min(1,scrollY/Math.max(1,journey.offsetHeight-plate.offsetHeight)))
    const night=progress>.51
    plate.classList.toggle('evening',night)
    const staticMode=paused||failed||!city3d
    plate.classList.toggle('still',staticMode)
    const key=[night,failed,paused,window.QS_LANG].join()
    if(key!==syncKey){
    syncKey=key
    $('#chapter').textContent=night?'/ District':'/ Blueprint'
    $('#motion').hidden=failed
    $('#motion').textContent=L(paused?'resume':'pause')
    $('#explore span').textContent=night?'Blueprint':L('explore')
    }
    if(progress>0&&pos.bottom>0&&!staticMode)city3d.update(progress,true)
    else city3d?.update(0,false)
    if(progress>0&&pos.bottom>0&&!failed&&!paused)loadCity()
  }
  let pending=false
  const queue=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;sync()})}}
  window.addEventListener('scroll',queue,{passive:true})
  window.addEventListener('resize',queue)
  $('#motion').onclick=()=>{paused=!paused;sync();if(!paused)loadCity()}
  reduced.onchange=()=>{paused=reduced.matches;sync()}
  function endOfScene(){return journey.offsetHeight-plate.offsetHeight}
  $('#district').onclick=()=>scrollTo({top:endOfScene(),behavior:paused?'instant':'smooth'})
  $('#explore').onclick=()=>{
    if(!paused)loadCity()
    scrollTo({top:progress>.5?0:endOfScene(),behavior:paused?'instant':'smooth'})
  }
  function fly(i){
    const token=++flightToken
    const open=()=>{history.pushState(null,'','#case-'+cases[i].id);select(i)}
    if(paused||failed||!city3d){open();return}
    if(progress<.7){
      scrollTo(0,endOfScene());sync()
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
  function zoom(src,alt){
    const im=new Image();im.src=src;im.alt=alt||t('Увеличить')
    const b=document.createElement('button');b.append(im);b.onclick=()=>b.classList.toggle('actual')
    $('#content').replaceChildren(b);dialog.showModal()
  }
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  function route(){
    const key=location.hash.slice(1),pos=cases.findIndex(c=>'case-'+c.id===key)
    if(pos>=0)select(pos)
    else if(key==='arena'){$('#arena').open=true;$('#arena').scrollIntoView()}
    else if(key==='builder')$('#builder').open=true
    else if(key==='street'||key==='choices')scrollTo(0,endOfScene())
  }
  window.addEventListener('hashchange',route)
  window.addEventListener('keydown',e=>{if(e.key==='Escape')flightToken++})
  document.addEventListener('click',e=>{
    const a=e.target.closest('a,button')
    if(!menu.contains(e.target)&&!e.target.closest('.language'))toggleMenu(false)
    if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    if(!a.closest('#pins,.entries'))flightToken++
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
      else{history.pushState(null,'',a.hash);select(i)}
    }
  })
  function localize(){
    const id=$('#ref').value
    catalogue()
    $$('[data-at]').forEach(el=>el.textContent=L(el.dataset.at))
    $('#ref').innerHTML='<option value="">'+L('none')+'</option>'+cases.map(c=>'<option value="'+c.id+'">'+esc(c.n)+'</option>').join('')
    $('#ref').value=id
    team();selectCity(selectedCity);brender();indexUI();showcase();labUI();sync();toggleMenu(false)
  }
  window.addEventListener('qs-language',localize)
  localize()
  if(location.hash)requestAnimationFrame(()=>{route();const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView()})
  window.addEventListener('load',()=>{
    if(!navigator.connection?.saveData&&!location.hash)setTimeout(()=>{if(journey.getBoundingClientRect().bottom>0)loadCity()},1500)
  })

})();