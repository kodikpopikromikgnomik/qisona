(() => {
  'use strict';
  // Loaded before i18n so these messages participate in the same locale switch.
  const messages = {
    west: ['Повернуть на запад','Rotate west','დასავლეთისკენ მოტრიალება','Batıya döndür'],
    east: ['Повернуть на восток','Rotate east','აღმოსავლეთისკენ მოტრიალება','Doğuya döndür'],
    flat: ['На карте','Map view','რუკაზე','Haritada göster'],
    sphere: ['На глобусе','Globe view','გლობუსზე','Kürede göster'],
    cover: ['Обложка будущего фильма о студии','Cover for our upcoming studio film','სტუდიის მომავალი ფილმის გარეკანი','Stüdyo filmimizin kapak tasarımı'],
    emailDraft: ['Открыть в почте','Open in email','ელფოსტით გახსნა','E-postada aç'],
    romanRole: ['Разработка и запуск','Development & launch','პროგრამირება და გაშვება','Geliştirme ve yayın'],
    saidRole: ['Визуальная стилистика','Visual style','ვიზუალური სტილი','Görsel stil'],
    petreRole: ['Развитие бизнеса','Business development','ბიზნესის განვითარება','İş geliştirme']
  };
  Object.assign(window.QS_MESSAGES, messages);
  const el = id => document.getElementById(id);
  const globe = el('globe'), svg = el('earth').ownerSVGElement;
  const orbit = document.querySelector('.orbit'), toggle = el('overview');
  const locations = { msk:[37.62,55.75], tbs:[44.80,41.72], kut:[42.70,42.27] };
  const labels = ['Москва','Тбилиси','Кутаиси'];
  const {sin,cos,PI}=Math, rad=PI/180;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let selected='msk', lon=12, lat=28, frame, drag, context;
  const dots = [];
  let active=false, ready=false, flat=false;

  // Sample the repository's public-domain Natural Earth coastline once.
  // Latitude-dependent spacing keeps the grain even near the poles.
  function sample(image) {
    const source = document.createElement('canvas');
    source.width=1440;
    source.height=720;
    const c=source.getContext('2d');
    c.drawImage(image,0,0,1440,720);
    const land=c.getImageData(0,0,1440,720).data;
    for(let y=-89;y<90;y+=1.02) {
      const cy=cos(y*rad);
      for(let x=-180;x<180;x+=1.02/cy) {
        const i=Math.floor((90-y)*4)*1440+Math.floor((180+x)*4);
        if(land[i*4+3]>100) dots.push([cy*sin(x*rad),sin(y*rad),cy*cos(x*rad)]);
      }
    }
  }

  function paint() {
    if(!ready || !active || flat) return;
    const n=Math.min(1800,Math.round(globe.clientWidth*Math.min(devicePixelRatio,2.5)));
    if(!n) return;
    if(globe.width!==n) globe.width=globe.height=n;
    const c=context;
    c.setTransform(n/600,0,0,n/600,n/2,n/2);
    c.clearRect(-300,-300,600,600);
    const r=245, sl=sin(lon*rad),cl=cos(lon*rad),sb=sin(lat*rad),cb=cos(lat*rad);
    function project(a,b) {
      const l=(a-lon)*rad, y=sin(b*rad), z=cos(b*rad)*cos(l);
      return [r*cos(b*rad)*sin(l),r*(sb*z-cb*y),sb*y+cb*z];
    }
    const circle=(x,y,radius)=>{
      c.beginPath();c.arc(x,y,radius,0,2*PI);
    };
    c.strokeStyle='#71849A80';
    c.lineWidth=.8;
    for(let i=0;i<180;i++) {
      const x=cos(i*2*rad), y=sin(i*2*rad), radius=i%15 ? 259 : 266;
      c.beginPath();c.moveTo(256*x,256*y);c.lineTo(radius*x,radius*y);c.stroke();
    }
    const ocean=c.createRadialGradient(-130,-140,0,-94,-120,380);
    ocean.addColorStop(0,'#2f455f');ocean.addColorStop(1,'#0a1424');
    circle(0,0,r);c.fillStyle=ocean;c.fill();c.stroke();
    c.strokeStyle='#c5ced838';
    for(let j=0;j<36;j++) {
      c.beginPath();
      for(let k=-180;k<=180;k++) {
        const [x,y,z]=j<24 ? project(j*15,k/2) : project(k,j*15-450);
        if(z>=0)c.lineTo(x,y);else c.moveTo(x,y);
      }
      c.stroke();
    }
    const foil=c.createLinearGradient(-160,-205,185,170);
    foil.addColorStop(0,'#f3f1eb');foil.addColorStop(.5,'#c5ced8');foil.addColorStop(1,'#506782');
    c.fillStyle=foil;
    for(const [x,y,z] of dots) {
      const depth=x*sl+z*cl, view=sb*y+cb*depth;
      if(view<0)continue;
      const size=1+1.6*view;
      c.fillRect(r*(x*cl-z*sl)-size/2,r*(sb*depth-cb*y)-size/2,size,size);
    }
    const [x,y,depth]=project(...locations[selected]);
    if(depth<0) return;
    const side=x>32 ? -1 : 1;
    c.strokeStyle='#101A2D'; c.lineWidth=3;
    c.fillStyle='#D4EC54';circle(x,y,7);c.fill();c.stroke();
    c.strokeStyle='#D4EC54';c.lineWidth=1.6;
    const lineY=y>0 ? y-45 : y+45;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+side*45,lineY);c.lineTo(x+side*60,lineY);c.stroke();
    c.font='500 20px '+getComputedStyle(document.body).fontFamily;
    const label=window.t(labels[Object.keys(locations).indexOf(selected)]);
    const width=c.measureText(label).width+26;
    const left=x+side*60-(side<0 ? width : 0);
    c.fillRect(left,lineY-19,width,38);
    c.fillStyle='#101A2D';c.textBaseline='middle';c.fillText(label,left+13,lineY+1);
  }

  function rotate(x,y) {
    cancelAnimationFrame(frame);
    const dx=((x-lon)%360+540)%360-180, dy=y-lat, a=lon,b=lat;
    if(reduced.matches||!ready||!active||flat) {lon=x;lat=y;paint();return;}
    const start=performance.now();
    function step(now) {
      const t=1-(1-Math.max(0,Math.min(1,(now-start)/650)))**3;
      lon=a+dx*t;lat=b+dy*t;paint();
      if(t<1)frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }

  function focusCity(id) {
    selected=id;
    const [x,y]=locations[id];
    document.querySelector('.coordinates').textContent=y.toFixed(2)+'° N  /  '+x.toFixed(2)+'° E';
    svg.querySelectorAll('circle').forEach((el,i)=>el.classList.toggle('chosen',Object.keys(locations)[i]===id));
    rotate(x-22,y-18);
  }
  window.worldMap={focusCity};
  function show() {
    toggle.hidden=!ready;
    toggle.dataset.msg=flat?'sphere':'flat';
    toggle.textContent=window.t(messages[toggle.dataset.msg][0]);
    globe.hidden=orbit.hidden=flat||!ready;
    svg.style.display=globe.hidden?'block':'none';
    paint();
  }
  toggle.onclick=()=>{flat=!flat;show();focusCity(selected);};
  el('east').onclick=()=>rotate(lon+35,lat);
  el('west').onclick=()=>rotate(lon-35,lat);
  globe.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0)return;
    cancelAnimationFrame(frame);
    drag={x:e.clientX,lon};
    globe.setPointerCapture(e.pointerId);
  };
  globe.onpointermove=e=>{
    if(!e.isPrimary || !drag) return;
    lon=drag.lon+(drag.x-e.clientX)*180/globe.clientWidth;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(paint);
  };
  globe.onlostpointercapture=()=>{drag=null;};

  window.addEventListener('qs-language',()=>{
    document.querySelectorAll('.orbit button').forEach(b=>b.ariaLabel=window.t(messages[b.dataset.title][0]));
    show();
  });
  const visibility=new IntersectionObserver(entries=>{
    const entry=entries.at(-1);
    active=entry.isIntersecting;
    if(!active)return;
    if(ready){paint();return;}
    const image=new Image();
    image.onload=()=>{
      try {
        context=globe.getContext('2d');
        if(!context)return;
        sample(image);
        ready=true;
        show();
        new ResizeObserver(paint).observe(globe);
      } catch { /* The SVG remains usable without pixel readback. */ }
    };
    image.src='edition/earth.svg';
  },{rootMargin:'180px'});
  visibility.observe(el('meet'));

  // A poster is the only public surface until a film is configured and readable.
  const video=document.querySelector('#showreel video');
  if(video.dataset.src) {
    const poster=document.querySelector('#showreel figure');
    video.onloadedmetadata=()=>{poster.hidden=true;video.hidden=false;};
    video.onerror=()=>{poster.hidden=false;video.hidden=true;};
    new IntersectionObserver((entries,observer)=>{
      const entry=entries.at(-1);
      if(!entry.isIntersecting)return;
      observer.disconnect();
      video.preload='metadata';
      video.src=video.dataset.src;
    }).observe(video);
  }
})();
