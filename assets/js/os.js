(() => {
  const panel = document.querySelector('#auto .os-gallery');
  if (!panel) return;
  const en = window.QS_LANG === 'en';
  const screens = [
    ['analytics','Аналитика','Analytics','Выручка, число заказов и средний чек по каждому мастеру.','Revenue, order count and average ticket by technician.'],
    ['orders','Заказ-наряды','Work orders','От согласования до выдачи автомобиля. Видны статус заказа, мастер и сумма.','Track status, assigned technician and total from approval to pickup.'],
    ['finance','Финансы','Finances','Поступления, долги клиентов и выручка по дням в одном отчёте.','Payments, outstanding balances and daily revenue in one report.'],
    ['mobile','На телефоне','Mobile','На телефоне можно сравнить показатели мастеров за 7, 30 или 90 дней.','Compare technicians over 7, 30 or 90 days on your phone.']
  ];
  if(matchMedia('(max-width:640px)').matches) screens.unshift(screens.pop());
  const viewer = document.createElement('dialog');
  viewer.className = 'os-viewer';
  document.body.append(viewer);
  const close = en ? 'Close' : 'Закрыть';
  const large = en ? 'Enlarge' : 'Увеличить';
  const prev = en ? 'Previous screen' : 'Предыдущий экран';
  const next = en ? 'Next screen' : 'Следующий экран';
  viewer.setAttribute("aria-label",en?"AutoService OS screenshots":"Экраны AutoService OS");
  const controls = '<div class="os-controls"><button aria-label="'+prev+'">←</button><span aria-live="polite"></span><button aria-label="'+next+'">→</button></div>';
  panel.innerHTML = '<div class="os-tabs"></div><button class="os-preview"><img loading="lazy" alt=""><span>'+large+' ↗</span></button><div class="os-hint"></div>'+controls;
  viewer.innerHTML = '<button class="os-close" aria-label="'+close+'">×</button><div class="os-scroll"><img alt=""></div>'+controls;
  const tabs = panel.querySelector('.os-tabs');
  let active=0;
  screens.forEach(([file,ru,english],i)=>{
    const tab = document.createElement('button');
    tab.textContent = en ? english : ru;
    tab.onclick = () => show(i);
    tabs.append(tab);
  });
  const image = box => box.querySelector('img');
  function show(i) {
    active=(i+screens.length)%screens.length;
    const [key,ru,english,about,description] = screens[active];
    const file = 'assets/img/os/'+key+'.webp';
    panel.querySelector('.os-hint').textContent = en ? 'Demo data · '+description : 'Демоданные · '+about;
    viewer.classList.toggle('phone',key==='mobile');
    panel.classList.toggle('phone',key==='mobile');
    Array.from(tabs.children).forEach((tab,k)=>tab.setAttribute('aria-pressed',String(k===active)));
    for (const box of [panel,viewer]) {
      if(box===panel || viewer.open) image(box).src=file;
      image(box).alt='AutoService OS — '+(en?english:ru);
      box.querySelector('.os-controls span').textContent=(active+1)+' / '+screens.length+'   ·   '+(en?english:ru);
    }
    viewer.querySelector('.os-scroll').scrollLeft=0;
  }
  for(const box of [panel,viewer]) {
    const [p,n] = box.querySelectorAll('.os-controls button');
    p.onclick=()=>show(active-1);
    n.onclick=()=>show(active+1);
    box.onkeydown=e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
        e.preventDefault();show(active+(e.key==='ArrowRight'?1:-1));
      }
    };
  }
  panel.querySelector('.os-preview').onclick=()=>{image(viewer).src=image(panel).src;viewer.showModal();viewer.querySelector('.os-scroll').scrollLeft=0};
  viewer.querySelector('.os-close').onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  let start;
  const preview=panel.querySelector('.os-preview');
  preview.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  preview.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5){if(e.cancelable)e.preventDefault();show(active+(dx<0?1:-1))}
    start=null;
  },{passive:false});
  show(0);
})();
if ('IntersectionObserver' in window) {
  const panel = document.querySelector('.os-gallery');
  if (panel) new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('viewing-os',entry.isIntersecting);
  }).observe(panel);
}
