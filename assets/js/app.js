{
const D = window.QS_DATA, G = window.gsap, ST = window.ScrollTrigger;
const LANG = window.QS_LANG || 'ru', t = window.t || (x => x), EN = LANG === 'en' ? window.QS_DATA_EN : null;
if (EN) { D.cases.forEach(c => Object.assign(c, EN.cases[c.id] || {})); Object.assign(D.arena, EN.arena); D.lab = EN.lab; D.more = EN.more; }
window.QS_I18N && window.QS_I18N.translateStatic();
{ const lb = document.getElementById('lang'); if (lb) { lb.textContent = LANG === 'en' ? 'RU' : 'EN'; lb.setAttribute('aria-label', LANG === 'en' ? 'Русская версия' : 'English version'); lb.onclick = () => window.QS_I18N.setLang(LANG === 'en' ? 'ru' : 'en'); } }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const TG = 'QisonaRRL';
const anim = !!G && !reduce;
if (G && ST) G.registerPlugin(ST);
D.cases.forEach(c => { c.win = `assets/img/win/${c.id}.jpg`; });
const img = n => `assets/img/shot/${n}.jpg`;

/* ---------- index content ---------- */
$('#rows').innerHTML = D.cases.map(c => `
  <a class="row" href="#case-${c.id}" data-case="${c.id}" data-cur="${t('Открыть')}" style="--c:${c.color};--cink:${c.id === 'gratuito' || c.id === 'myata' || c.id === 'chuburu' || c.id === 'vardis' || c.id === 'salamuri' ? '#fff' : '#0d1620'}">
    <h3>${esc(c.n)}</h3>
    <div class="meta"><b>${esc(c.tag)}</b><span>${esc(c.kind)}</span></div>
    <span class="st">${esc((t => t[0].toUpperCase() + t.slice(1))(c.status.split(' · ')[1] || c.status))}</span>
    <div class="thumb"><img src="assets/img/cover/${c.id}-s.jpg" alt="" loading="lazy" width="720" height="540"></div>
  </a>`).join('');

const A = D.arena;
$('#ar-lead').textContent = A.lead; $('#ar-st').textContent = A.status; $('#ar-note').textContent = A.note;
$('#ar-shots').innerHTML = A.shots.map(s => `<figure><div class="dev ph"><div class="scr"><img src="${img(s[0])}" alt="${esc(s[1])}" loading="lazy" width="780" height="1688"></div></div><figcaption>${esc(s[1])}</figcaption></figure>`).join('');
$('#ar-nums').innerHTML = A.facts.map(f => `<div><b data-count="${esc(f[0])}">${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('');

$('#labs').innerHTML = D.lab.map((l, i) => `
  <div class="lab-row"><button aria-expanded="false" aria-controls="lb${i}"><h3>${esc(l[0])}</h3><span class="tg">${esc(l[1])}</span><span class="pm" aria-hidden="true"></span></button>
  <div class="lab-body" id="lb${i}" role="region"><p>${esc(l[2])}</p></div></div>`).join('');

$('#rail').innerHTML = D.more.map(m => `<figure class="slide${m[0] === 'maxel' || m[0] === 'shugur' ? ' m' : ''}"><div class="fr"><img src="${img(m[0])}" alt="${t('Сайт ')}${esc(m[1])}" loading="lazy" draggable="false"></div><h4>${esc(m[1])}</h4><p>${esc(m[2])}</p></figure>`).join('');

/* ---------- brief ---------- */
const BIZ = ['Компания', 'Автосервис', 'Кафе или ресторан', 'Салон или барбершоп', 'Магазин или шоурум', 'Другое'], NEED = ['Сайт', 'Telegram Mini App', 'QR-меню', 'QR-чаевые', 'NFC-отзывы', 'Онлайн-запись', 'CRM', 'Заказы в Telegram', 'Яндекс Карты и 2ГИС'];
const bs = { biz: BIZ[0], need: new Set() };
const chip = (v, on) => `<button type="button" class="chip" aria-pressed="${on}" data-v="${esc(v)}">${esc(t(v))}</button>`;
const lc = x => (x = t(x), /^(QR|NFC|CRM|Яндекс|Yandex|Telegram)/.test(x) ? x : x[0].toLowerCase() + x.slice(1));
function btext() { const nm = $('#nm').value.trim(), n = [...bs.need]; if (LANG === 'en') return `Hello! ${nm ? nm + '. ' : ''}Business type: ${lc(bs.biz)}.\nWe need: ${n.length ? n.map(lc).join(', ') : t('пока не знаю, нужна консультация')}.\nWhat would the timeline and cost be?`;
  return `Здравствуйте! ${nm ? nm + '. ' : ''}Тип бизнеса: ${lc(bs.biz)}.\nНужно: ${n.length ? n.map(lc).join(', ') : 'пока не знаю, нужна консультация'}.\nПодскажите сроки и стоимость.`; }
function brender() { $('#biz').innerHTML = BIZ.map(b => chip(b, b === bs.biz)).join(''); $('#need').innerHTML = NEED.map(n => chip(n, bs.need.has(n))).join(''); bupd(); }
function bupd() { const t = btext(); $('#out').textContent = t; if (TG) { const a = $('#tgl'); a.hidden = false; a.href = 'https://t.me/' + TG + '?text=' + encodeURIComponent(t); } }
$('#biz').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { bs.biz = b.dataset.v; brender(); } });
$('#need').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const v = b.dataset.v; bs.need.has(v) ? bs.need.delete(v) : bs.need.add(v); brender(); });
$('#nm').addEventListener('input', bupd);
$('#brief').addEventListener('submit', e => e.preventDefault());
$('#cp').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(btext()); $('#st').textContent = t('Скопировано'); }
  catch (err) { const r = document.createRange(); r.selectNodeContents($('#out')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('#st').textContent = t('Текст выделен, нажмите Ctrl+C'); }
});
brender();

/* ---------- lab accordion ---------- */
$$('.lab-row button').forEach(b => b.addEventListener('click', () => {
  const row = b.parentElement, body = row.querySelector('.lab-body'), open = b.getAttribute('aria-expanded') !== 'true';
  b.setAttribute('aria-expanded', open); row.toggleAttribute('open-row', open);
  if (anim) {
    G.to(body, { height: open ? 'auto' : 0, duration: open ? 0.7 : 0.45, ease: open ? 'expo.out' : 'power3.inOut' });
    if (open) G.fromTo(body.querySelector('p'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.08 });
  } else body.style.height = open ? 'auto' : '0';
}));

/* ---------- rail ---------- */
const rail = $('#rail');
const step = () => (rail.querySelector('.slide')?.offsetWidth || 400) + 18;
$('#rprev').onclick = () => rail.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' });
$('#rnext').onclick = () => rail.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' });
rail.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); $('#rnext').click(); } if (e.key === 'ArrowLeft') { e.preventDefault(); $('#rprev').click(); } });
{ let down = false, sx = 0, sl = 0, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; rail.classList.add('drag'); } rail.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; rail.classList.remove('drag'); });
  rail.addEventListener('click', e => { if (moved) e.preventDefault(); }, true); }
rail.dataset.cur = t('Тянуть');

/* ---------- arena architecture map ---------- */
const map = $('#map');
const POS = { wide: { bot: [.2, .17], app: [.2, .52], eng: [.2, .86], srv: [.62, .34], db: [.62, .76], imp: [.82, .55] }, tall: { bot: [.28, .1], app: [.72, .1], srv: [.5, .38], eng: [.72, .62], db: [.28, .66], imp: [.5, .9] } };
let modSel = 'srv', pkts = [];
function drawMap() {
  const W = map.clientWidth, H = map.clientHeight; if (!W) return;
  const L = POS[W < 520 ? 'tall' : 'wide'];
  const pos = id => [L[id][0] * W, L[id][1] * H];
  let s = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="false">`;
  A.links.forEach(([a, b], k) => { const [x1, y1] = pos(a), [x2, y2] = pos(b); s += `<line class="link" data-a="${a}" data-b="${b}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; });
  A.links.forEach((l, k) => { s += `<circle class="pkt" r="4" data-k="${k}" cx="-10" cy="-10"/>`; });
  A.modules.forEach(m => { const [x, y] = pos(m[0]); const w = Math.max(112, m[1].length * 9.2 + 30); s += `<g class="node" tabindex="0" role="button" data-id="${m[0]}" aria-label="${esc(m[1])}" transform="translate(${x - w / 2},${y - 22})"><rect width="${w}" height="44" rx="12"/><text x="${w / 2}" y="28" text-anchor="middle">${esc(m[1])}</text></g>`; });
  map.innerHTML = s + '</svg>';
  $$('.node', map).forEach(n => { n.addEventListener('click', () => setMod(n.dataset.id)); n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMod(n.dataset.id); } }); n.dataset.cur = t('Смотреть'); });
  setMod(modSel, true); runPackets(pos);
}
function setMod(id, quiet) {
  modSel = id; const m = A.modules.find(x => x[0] === id);
  $$('.node', map).forEach(n => n.classList.toggle('on', n.dataset.id === id));
  $$('.link', map).forEach(l => l.classList.toggle('on', l.dataset.a === id || l.dataset.b === id));
  const box = $('#mod-info'); box.innerHTML = `<b>${esc(m[1])}</b><p>${esc(m[2])}</p>`;
  if (anim && !quiet) G.fromTo(box.children, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out' });
}
function runPackets(pos) {
  pkts.forEach(t => t.kill()); pkts = [];
  if (!anim) return;
  A.links.forEach(([a, b], k) => {
    const c = $(`.pkt[data-k="${k}"]`, map), [x1, y1] = pos(a), [x2, y2] = pos(b);
    pkts.push(G.fromTo(c, { attr: { cx: x1, cy: y1 }, opacity: 0 }, { attr: { cx: x2, cy: y2 }, opacity: 1, duration: 1.6 + k * 0.23, repeat: -1, ease: 'sine.inOut', delay: k * 0.4, yoyo: k % 2 === 1 }));
  });
}
new ResizeObserver(drawMap).observe(map);

/* ---------- cursor & magnetic ---------- */
const cur = $('#cur'), ring = $('#curr'), lab = ring.querySelector('em');
if (fine && G) {
  const qx = G.quickTo(cur, 'x', { duration: 0.08 }), qy = G.quickTo(cur, 'y', { duration: 0.08 });
  const rx = G.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = G.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; document.body.classList.add('cur-on'); qx(e.clientX); qy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
  document.addEventListener('pointerleave', () => document.body.classList.remove('cur-on'));
  document.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-cur],a,button,input,.chip');
    ring.classList.remove('lab', 'lnk');
    if (!t) return;
    if (t.dataset.cur) { lab.textContent = t.dataset.cur; ring.classList.add('lab'); } else ring.classList.add('lnk');
  });
  window.QSCursor = txt => { ring.classList.toggle('lab', !!txt); if (txt) lab.textContent = txt; };
} else { cur.remove(); ring.remove(); window.QSCursor = () => {}; }
function magnet(root) {
  if (!fine || !anim) return;
  $$('[data-mag]', root).forEach(el => {
    if (el._mag) return; el._mag = 1;
    const inner = el.querySelector('span');
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; G.to(el, { x: dx * 0.28, y: dy * 0.38, duration: 0.5, ease: 'power3.out' }); if (inner) G.to(inner, { x: dx * 0.12, y: dy * 0.12, duration: 0.5, ease: 'power3.out' }); });
    el.addEventListener('pointerleave', () => { G.to([el, inner].filter(Boolean), { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,0.35)' }); });
  });
}
magnet(document);

/* ---------- peek preview on rows ---------- */
const peek = $('#peek'), pimg = peek.querySelector('img');
if (fine && G) {
  const px = G.quickTo(peek, 'x', { duration: 0.7, ease: 'power3' }), py = G.quickTo(peek, 'y', { duration: 0.7, ease: 'power3' });
  let rot = 0;
  $('#rows').addEventListener('pointermove', e => { px(e.clientX); py(e.clientY); const r = e.movementX || 0; rot += (Math.max(-8, Math.min(8, r * 0.6)) - rot) * 0.2; G.to(peek, { rotate: rot, duration: 0.6 }); });
  let pk = null, mx = -1, my = -1;
  const show = r => { if (pk === r) return; pk = r; pimg.src = `assets/img/cover/${r.dataset.case}-s.jpg`; G.to(peek, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }); };
  const hide = () => { if (!pk) return; pk = null; G.to(peek, { opacity: 0, scale: 0.85, duration: 0.3, overwrite: 'auto' }); };
  window.QSPeekHide = hide;
  $$('.row').forEach(r => r.addEventListener('pointerenter', () => show(r)));
  $('#rows').addEventListener('pointerleave', hide);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (pk && !e.target.closest('.row')) hide(); }, { passive: true });
  // прокрутка двигает страницу под неподвижной мышью: проверяем, что под курсором
  addEventListener('scroll', () => { if (mx < 0) return; const el = document.elementFromPoint(mx, my), r = el && el.closest('.row'); if (r) { show(r); px(mx); py(my); } else hide(); }, { passive: true });
  document.addEventListener('mouseleave', hide); addEventListener('blur', hide);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hide(); });
}

/* ---------- street ---------- */
let street = null;
function card(i, quiet) {
  const c = D.cases[i];
  $('#card-n').textContent = LANG === 'en' ? `Shopfront ${i + 1} of ${D.cases.length}` : `Витрина ${i + 1} из ${D.cases.length}`;
  $('#card-t').textContent = c.n; $('#card-k').textContent = c.kind;
  $('#card-go').onclick = () => go(c.id);
  if (anim && !quiet) G.fromTo(['#card-t', '#card-k'], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out' });
}
card(0, true);
try {
  street = window.QSStreet && window.QSStreet.init($('#cv'), D.cases, {
    onHover: i => window.QSCursor(i >= 0 ? t('Открыть') : ''),
    onSelect: (i, quiet) => card(i, false),
    onOpen: i => go(D.cases[i].id)
  });
} catch (e) { console.warn(e); street = null; }
if (!street) {
  const cv = $('#cv');
  cv.querySelector('canvas')?.remove();
  cv.classList.add('still');
  cv.style.backgroundImage="url('assets/img/district-7.webp')";
  const centers=[.202,.292,.386,.489,.59,.703,.815];
  const pan=()=>{
    const overflow=Math.max(0,cv.clientHeight*2-cv.clientWidth);
    const shift=Math.min(overflow,Math.max(0,centers[street.sel]*(cv.clientWidth+overflow)-cv.clientWidth/2));
    cv.style.backgroundPosition=-shift+'px center';
  };
  new ResizeObserver(pan).observe(cv);
  street = {sel:0,select(i) {
    const n = D.cases.length;
    this.sel = (i+n)%n;
    pan();
    card(this.sel, true);
  }};
  street.select(0);
  cv.addEventListener('click', e => {
    if(e.target!==cv)return;
    const rect=cv.getBoundingClientRect();
    const width=Math.max(rect.width,rect.height*2);
    const x=(e.clientX-rect.left-parseFloat(getComputedStyle(cv).backgroundPositionX))/width;
    const i=centers.findIndex(v=>Math.abs(x-v)<.052);
    if(i>=0 && i<D.cases.length && e.clientY-rect.top>rect.height*.36)go(D.cases[i].id);
  });
}
$('#sprev').onclick = () => street && street.select(street.sel - 1);
$('#snext').onclick = () => street && street.select(street.sel + 1);

/* ---------- reveals ---------- */
function prepMask(el) {
  if (el._m) return; el._m = 1;
  el.innerHTML = `<span class="line"><span>${el.innerHTML}</span></span>`;
}
function reveals(root) {
  if (!anim || !ST) return;
  $$('[data-rv]', root).forEach((el, k) => {
    if (el._rv) return; el._rv = 1;
    const t = el.dataset.rv;
    if (t === 'mask') { prepMask(el); G.from(el.querySelector('.line>span'), { yPercent: 108, duration: 1.15, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } }); }
    else if (t === 'rise') G.from(el, { y: 140, rotate: -7, opacity: 0, duration: 1.4, ease: 'back.out(1.3)', scrollTrigger: { trigger: el, start: 'top 85%' } });
    else G.from(el, { y: 36, opacity: 0, duration: 0.9 + (k % 3) * 0.15, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
}
function rowsIn() {
  if (!anim || !ST) return;
  $$('.row', $('#rows')).forEach((r, i) => {
    const h = r.querySelector('h3'), m = r.querySelectorAll('.meta,.st');
    G.from(h, { yPercent: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 92%' } });
    G.from(m, { x: 30, opacity: 0, duration: 0.8, ease: 'power2.out', delay: 0.12, scrollTrigger: { trigger: r, start: 'top 92%' } });
  });
}
function counters(root) {
  if (!anim || !ST) return;
  $$('[data-count]', root).forEach(b => {
    const raw = b.dataset.count, m = raw.match(/^(\d[\d\s]*)(.*)$/); if (!m) return;
    const n = +m[1].replace(/\s/g, ''), tail = m[2]; if (n < 3) return;
    const o = { v: 0 };
    G.to(o, { v: n, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 92%' }, onUpdate: () => { b.textContent = Math.round(o.v).toLocaleString('ru-RU').replace(/ /g, ' ') + tail; } });
  });
}
function intro() {
  if (!anim) return;
  const tl = G.timeline({ defaults: { ease: 'expo.out' } });
  tl.from('.hero-t .line>span', { yPercent: 110, duration: 1.3, stagger: 0.09 })
    .from('.hero-t p', { y: 20, opacity: 0, duration: 1 }, '-=0.9')
    .from('#cv', { opacity: 0, duration: 1.6, ease: 'power2.out' }, 0)
    .from('#card', { x: 60, opacity: 0, duration: 1.1 }, '-=1.0')
    .from('#snav', { y: 20, opacity: 0, duration: 0.8 }, '-=0.8')
    .from('.bar > *', { y: -20, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.2);
}

/* ---------- top bar & progress ---------- */
let lastY = 0;
addEventListener('scroll', () => {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  $('#prog').style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  const bar = $('#bar'); bar.classList.toggle('solid', y > 40); bar.classList.toggle('hide', y > 500 && y > lastY + 4); if (y < lastY - 4) bar.classList.remove('hide');
  lastY = y;
  const mb = $('#mbar'); if (mb) mb.classList.toggle('on', y > innerHeight * 0.6);
}, { passive: true });

/* ---------- case pages ---------- */
const LAY = { salamuri: 'lay-a', chuburu: 'lay-c', myata: 'lay-b', gratuito: 'lay-b', vardis: 'lay-a', ves: 'lay-c' };
function shot(s) { return `<figure class="shot"><img src="${img(s[0])}" alt="${esc(s[1])}" loading="lazy"><figcaption>${esc(s[1])}</figcaption></figure>`; }
function devPh(label, poster, src, extra = '') { return `<div class="dev ph" ${extra}>${label ? `<div class="dev-l">${esc(label)}</div>` : ''}<div class="scr" data-src="${esc(src || '')}" data-poster="${esc(poster)}" data-w="390" data-h="844"><img src="${img(poster)}" alt="${esc(label || t('Экран'))}">${src ? `<button class="pill acc run" data-run data-mag><span>${t('Запустить живое демо')}</span></button>` : ''}</div></div>`; }
function devBr(poster, src) { return `<div class="dev br"><div class="scr" data-src="${esc(src || '')}" data-poster="${esc(poster)}" data-w="1440" data-h="900"><img src="${img(poster)}" alt="${t('Экран')}">${src ? `<button class="pill acc run" data-run data-mag><span>${t('Запустить живое демо')}</span></button>` : ''}</div></div>`; }
function demoHTML(c) {
  const d = c.demo, live = t('Это настоящий проект, запущенный внутри страницы. Данные демонстрационные.');
  if (d.type === 'pair') return `<div class="demo-h"><h3>${t('Один источник данных — два экрана')}</h3><p>${live} ${t('Правки в админке демо не сохраняются.')}</p></div><div class="stage tilt" id="tilt">${devPh(d.a.label, d.a.poster, d.a.src)}${devPh(d.b.label, d.b.poster, d.b.src)}</div>`;
  if (d.type === 'phone') return `<div class="demo-h"><h3>${t('Приложение кассира')}</h3><p>${live} ${t('Операции сохраняются только в вашем браузере.')}</p></div><div class="stage tilt" id="tilt">${devPh('', d.poster, d.src)}<div style="align-self:center;max-width:340px"><div class="c-facts" style="grid-template-columns:1fr;margin:0"><div><b>NFC</b><span>${t('Метка у кассы: гость касается её телефоном и сразу попадает на страницу отзыва')}</span></div></div></div></div>`;
  if (d.type === 'browser') return `<div class="demo-h"><h3>${t('Пройдитесь по CRM')}</h3><div class="seg" id="seg">${d.tabs.map((t, i) => `<button aria-pressed="${!i}" data-tab="${t[0]}" data-poster="${t[2]}">${esc(t[1])}</button>`).join('')}</div></div><p style="color:var(--mute);margin:-12px 0 24px;font-size:15px">${live}</p><div class="stage">${devBr(d.poster, d.src)}</div>`;
  if (d.type === 'switch') return `<div class="demo-h"><h3>${t('Путь заказа')}</h3><div class="seg" id="seg">${d.items.map((t, i) => `<button aria-pressed="${!i}" data-src="${t[1]}" data-poster="${t[2]}">${esc(t[0])}</button>`).join('')}</div></div><div class="pipe" id="pipe"><span>${t('Сайт: выбор вещи')}</span><i>→</i><span>${t('Сообщение менеджеру')}</span><i>→</i><span>${t('CRM: «Новый»')}</span><i>→</i><span>${t('«Оплачен»')}</span><i>→</i><span>${t('Склад −1')}</span></div><div class="stage">${devBr(d.items[0][2], d.items[0][1])}</div>`;
  if (d.type === 'vardis') return `<div class="demo-h"><h3>${t('Три языка, два режима')}</h3><div style="display:flex;flex-wrap:wrap;gap:10px"><div class="seg" id="seg-l"><button aria-pressed="false" data-l="ka">ქარ</button><button aria-pressed="true" data-l="ru">РУС</button><button aria-pressed="false" data-l="en">ENG</button></div><div class="seg" id="seg-m"><button aria-pressed="true" data-m="home">${t('Сайт')}</button><button aria-pressed="false" data-m="admin">CRM</button></div></div></div><p style="color:var(--mute);margin:-12px 0 24px;font-size:15px">${live} ${t('Переключатели управляют настоящим демо.')}</p><div class="stage">${devBr(d.poster, d.src)}</div>`;
  if (d.type === 'shots') return `<div class="demo-h"><h3>${t('Экраны каталога')}</h3><p>${t('Снимки сайта с фотографиями товаров продавца.')}</p></div><div class="stage tilt" id="tilt">${d.items.map(s => s[2] === 'm' ? devPh('', s[0], '') : `<div class="dev br" style="max-width:760px"><div class="scr"><img src="${img(s[0])}" alt="${esc(s[1])}"></div></div>`).join('')}</div>`;
  return '';
}
function caseHTML(c) {
  const i = D.cases.indexOf(c), next = D.cases[(i + 1) % D.cases.length], lay = LAY[c.id] || 'lay-b';
  const external = c.demo.type === 'external';
  const visit = external ? `<a class="pill acc" style="margin-top:24px;background:#ff642c;color:#101214" href="${esc(c.demo.src)}" target="_blank" rel="noopener noreferrer">${LANG === 'en' ? 'Open TRAVION' : 'Открыть TRAVION'} ↗︎</a>` : '';
  const cover = external ? `<a href="${esc(c.demo.src)}" target="_blank" rel="noopener noreferrer" class="c-cover" style="display:block;aspect-ratio:1.6;max-height:none"><img style="height:100%" src="${img(c.id)}" alt="TRAVION"></a>` : `<div class="c-cover"><img src="assets/img/cover/${c.id}.jpg" alt="${LANG === 'en' ? '3D cover of ' + esc(c.n) + ' with the real screens' : '3D-обложка проекта ' + esc(c.n) + ' с настоящими экранами'}" width="1600" height="1200"></div>`;
  return `<div class="wrap case-top ${lay}">
    <a class="back" href="#works" data-cur=""><i>←</i> ${t('Все работы')}</a>
    <div class="c-head"><div><div class="c-kind">${esc(c.kind)}</div><h1 class="c-title" id="ctitle">${esc(c.n)}</h1><p class="c-lead">${esc(c.lead)}</p>${visit}</div>${lay === 'lay-a' ? cover : ''}</div>
    ${lay !== 'lay-a' ? cover : ''}
    <div class="c-meta"><div><small>${t('Статус')}</small>${esc(c.status)}</div><div><small>${t('Роль')}</small>${esc(c.role)}</div><div><small>${t('Инструменты')}</small>${esc(c.stack.join(', '))}</div></div>
    <div class="c-facts">${c.facts.map(f => `<div><b data-count="${esc(f[0])}">${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('')}</div>
    <div class="c-two"><h3 data-rv="mask">${t('Задача')}</h3><div class="body" data-rv>${esc(c.problem)}</div></div>
    ${external ? '' : `<section class="demo">${demoHTML(c)}</section>`}
    <div class="c-two" style="display:block"><h3 data-rv="mask" style="margin-bottom:28px">${t('Архитектура')}</h3><div class="arch">${c.arch.map(a => `<div data-rv><b>${esc(a[0])}</b><p>${esc(a[1])}</p></div>`).join('')}</div></div>
    <div class="c-two"><h3 data-rv="mask">${t('Решения')}</h3><div class="dec">${c.decisions.map(d => `<p data-rv>${esc(d)}</p>`).join('')}</div></div>
    <div class="c-two"><h3 data-rv="mask">${t('Результат')}</h3><div class="body"><p data-rv>${esc(c.result)}</p><div class="stack" style="margin-top:26px">${c.stack.map(s => `<span>${esc(s)}</span>`).join('')}</div></div></div>
    <section class="demo"><div class="demo-h"><h3 data-rv="mask">${t('Экраны')}</h3><p>${t('Снимки настоящих страниц проекта.')}</p></div><div class="shots" data-cur="${t('Листать')}">${c.gallery.map(shot).join('')}</div></section>
    <a class="c-next" href="#case-${next.id}" data-cur="${t('Дальше')}"><small>${t('Следующий проект')}</small><b>${esc(next.n)}</b></a>
  </div>`;
}
function seedChuburu() {
  try {
    if (localStorage.getItem('chuburu.tx')) return;
    const tx = [], d0 = new Date(); let s = 7; const r = (a, b) => { s = s * 16807 % 2147483647; return a + (s % (b - a)); };
    for (let i = 0; i < 18; i++) {
      const d = new Date(d0 - i * 864e5), iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      tx.push({ id: 'di' + i, type: 'in', amount: r(38, 71) * 1000, cat: 'sales', pay: i % 3 ? 'card' : 'cash', date: iso, note: 'Выручка за смену (демо)', ts: d0 - i * 864e5 });
      if (i % 2 === 0) tx.push({ id: 'do' + i, type: 'out', amount: r(8, 22) * 1000, cat: ['meat', 'bread', 'veg'][i % 3], pay: 'cash', date: iso, note: 'Закупка (демо)', ts: d0 - i * 864e5 - 1000 });
    }
    localStorage.setItem('chuburu.tx', JSON.stringify(tx));
  } catch (e) {}
}
function fitFrame(scr) {
  const f = scr.querySelector('iframe'); if (!f) return;
  const w = +scr.dataset.w, h = +scr.dataset.h, k = scr.clientWidth / w;
  f.style.width = w + 'px'; f.style.height = (scr.clientHeight / k) + 'px'; f.style.transform = `scale(${k})`;
}
const frameRO = new ResizeObserver(es => es.forEach(e => fitFrame(e.target)));
function runLive(scr, src) {
  src = src || scr.dataset.src; if (!src) return null;
  if (src.includes('chuburu')) seedChuburu();
  let f = scr.querySelector('iframe');
  if (!f) {
    f = document.createElement('iframe'); f.title = t('Живое демо проекта'); f.loading = 'lazy';
    f.setAttribute('allow', 'clipboard-write');
    scr.appendChild(f); frameRO.observe(scr);
    const im = scr.querySelector('img'), b = scr.querySelector('.run');
    if (anim) G.to([im, b], { opacity: 0, duration: 0.5, onComplete: () => { im.remove(); b && b.remove(); } }); else { im.remove(); b && b.remove(); }
  }
  f.src = src; fitFrame(scr);
  clearTimeout(scr._chk);
  scr._chk = setTimeout(() => {
    let ok = false;
    try { const d = f.contentDocument; ok = !!(d && d.body && d.body.childElementCount > 0 && d.location.href !== 'about:blank'); } catch (e) { ok = false; }
    if (!ok) {
      f.remove(); frameRO.unobserve(scr);
      const im = document.createElement('img'); im.src = img(scr.dataset.poster || 'm-over'); im.alt = t('Снимок экрана');
      const n = document.createElement('p'); n.className = 'nolive'; n.textContent = t('Живое демо не открылось в этом окне. Показан снимок настоящего экрана.');
      scr.append(im, n);
    }
  }, 6000);
  return f;
}
function bindDemo(c, root) {
  $$('[data-run]', root).forEach(b => b.addEventListener('click', () => runLive(b.closest('.scr'))));
  const tilt = $('#tilt', root);
  if (tilt && fine && anim) {
    tilt.addEventListener('pointermove', e => { const r = tilt.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; $$('.dev', tilt).forEach((d, k) => G.to(d, { rotateY: x * 14 * (k ? -1 : 1) + (k ? -4 : 4), rotateX: -y * 8, duration: 0.8, ease: 'power3.out' })); });
    tilt.addEventListener('pointerleave', () => G.to($$('.dev', tilt), { rotateY: 0, rotateX: 0, duration: 1.2, ease: 'elastic.out(1,0.5)' }));
  }
  const d = c.demo, scr = $('.dev.br .scr', root);
  if (d.type === 'browser') $('#seg', root).addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = scr.querySelector('iframe');
    if (f) { try { f.contentWindow.location.hash = b.dataset.tab; } catch (err) { f.src = d.src + '#' + b.dataset.tab; } }
    else { scr.dataset.poster = b.dataset.poster; const im = scr.querySelector('img'); im.src = img(b.dataset.poster); if (anim) G.fromTo(im, { opacity: 0.4, scale: 1.02 }, { opacity: 1, scale: 1, duration: 0.6 }); }
  });
  if (d.type === 'switch') {
    $('#seg', root).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b));
      scr.dataset.src = b.dataset.src;
      if (scr.querySelector('iframe')) runLive(scr, b.dataset.src);
      else { scr.dataset.poster = b.dataset.poster; scr.querySelector('img').src = img(b.dataset.poster); }
    });
    const ps = $$('#pipe span', root);
    if (anim && ST) {
      const tl = G.timeline({ repeat: -1, paused: true });
      ps.forEach((p, k) => tl.call(() => ps.forEach((q, j) => q.classList.toggle('on', j === k)), null, k * 0.9));
      tl.call(() => {}, null, ps.length * 0.9 + 0.6);
      ST.create({ trigger: '#pipe', start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? tl.play() : tl.pause() });
    } else ps[ps.length - 1].classList.add('on');
  }
  if (d.type === 'vardis') {
    const st = { l: 'ru', m: 'home' };
    const apply = () => {
      const h = `${st.l}-${st.m}`, f = scr.querySelector('iframe');
      if (f) { try { f.contentWindow.location.hash = h; } catch (err) { f.src = d.src + '#' + h; } }
      else runLive(scr, d.src + '#' + h);
    };
    $('#seg-l', root).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b)); st.l = b.dataset.l; apply(); });
    $('#seg-m', root).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', x === b)); st.m = b.dataset.m; apply(); });
  }
}
let caseTriggers = [];
function caseAnim(root) {
  if (!anim || !ST) return;
  const t = $('#ctitle', root);
  t.innerHTML = t.textContent.split(' ').map(w => `<span style="display:inline-block;white-space:nowrap">${[...w].map(ch => `<span class="ch" style="display:inline-block">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  G.from($$('.ch', t), { yPercent: 105, opacity: 0, rotate: 6, duration: 1.1, stagger: 0.035, ease: 'expo.out', delay: 0.15 });
  G.from($$('.c-kind,.c-lead,.back', root), { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.35 });
  const cov = $('.c-cover', root);
  G.from(cov, { clipPath: 'inset(18% 10% 18% 10% round 28px)', duration: 1.5, ease: 'expo.inOut', delay: 0.2 });
  if (!cov.matches('a')) caseTriggers.push(G.to($('.c-cover img', root), { yPercent: -12, ease: 'none', scrollTrigger: { trigger: cov, start: 'top bottom', end: 'bottom top', scrub: true } }).scrollTrigger);
  reveals(root); counters(root);
  const sh = $$('.shots', root);
  sh.forEach(s => caseTriggers.push(G.fromTo(s, { x: 140 }, { x: -60, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }).scrollTrigger));
  const ar = $('.arch', root);
  if (ar) caseTriggers.push(G.from($$('.arch > div', root), { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: ar, start: 'top 85%' } }).scrollTrigger);
  const st = $('.stage', root);
  if (st) caseTriggers.push(G.from(st, { scale: 0.9, y: 60, ease: 'none', scrollTrigger: { trigger: st, start: 'top bottom', end: 'top 35%', scrub: 0.6 } }).scrollTrigger);
  caseTriggers.push(G.fromTo($('.c-next b', root), { xPercent: -12 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: $('.c-next', root), start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } }).scrollTrigger);
}

/* ---------- router with cinematic wipe ---------- */
const idx = $('#index'), cs = $('#case'), wipe = $('#wipe');
let curView = 'index', busy = false;
function go(id) { window.QSPeekHide && window.QSPeekHide(); location.hash = 'case-' + id; }
function show(view, scrollTarget) {
  const c = view !== 'index' ? D.cases.find(x => x.id === view) : null;
  window.QSPeekHide && window.QSPeekHide();
  const swap = () => {
    ST && ST.getAll().forEach(t => { if (caseTriggers.includes(t)) t.kill(); }); caseTriggers = [];
    if (c) {
      cs.style.cssText = `--cp:${c.paper};--ci:${c.ink};--cc:${c.color}`;
      cs.innerHTML = caseHTML(c); cs.hidden = false; idx.hidden = true;
      document.title = `${c.n} — QISONA`; bindDemo(c, cs); magnet(cs); scrollTo(0, 0); caseAnim(cs);
    } else {
      cs.hidden = true; cs.innerHTML = ''; idx.hidden = false; document.title = t('QISONA — работы');
      const target = scrollTarget && document.getElementById(scrollTarget);
      scrollTo(0, target ? target.getBoundingClientRect().top + scrollY - 70 : 0);
    }
    curView = view; ST && ST.refresh();
  };
  if (!anim || curView === view) { swap(); return; }
  if (busy) return; busy = true;
  wipe.style.background = c ? c.color : 'var(--ink)';
  G.timeline({ onComplete: () => { busy = false; } })
    .set(wipe, { visibility: 'visible' })
    .fromTo(wipe, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'power4.inOut' })
    .call(swap)
    .to(wipe, { yPercent: -100, duration: 0.7, ease: 'power4.inOut' }, '+=0.05')
    .set(wipe, { yPercent: 100, visibility: 'hidden' });
}
function route(first) {
  const h = location.hash.slice(1);
  if (h.startsWith('case-') && D.cases.some(c => 'case-' + c.id === h)) { show(h.slice(5)); return; }
  if (curView !== 'index') show('index', h || null);
  else if (h && !first) { const t = document.getElementById(h); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const h = a.getAttribute('href').slice(1);
  if (!h.startsWith('case-') && curView !== 'index') { e.preventDefault(); history.pushState(null, '', '#' + h); show('index', h); }
  else if (!h.startsWith('case-') && h === (location.hash.slice(1))) { e.preventDefault(); const t = document.getElementById(h); t && t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
});
addEventListener('hashchange', () => route(false));


/* ---------- team: generative covers, tilt, meeting map, ticker ---------- */
function rnd(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }
{ // стилист: мягкие складки ткани
  const r = rnd(11); let p = '';
  for (let i = 0; i < 26; i++) { const y = 20 + i * 11, a = 18 + r() * 30, ph = r() * 6; let d = `M-20 ${y}`; for (let x = 0; x <= 440; x += 20) d += ` L${x} ${(y + Math.sin(x / 60 + ph + i * .25) * a * (0.4 + x / 600)).toFixed(1)}`; p += `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${(0.08 + r() * 0.22).toFixed(2)}" stroke-width="${(1 + r() * 2).toFixed(1)}"/>`; }
  $('#art-said').innerHTML = p;
}
{ // программист: строки кода
  const r = rnd(29); let p = '';
  for (let row = 0; row < 15; row++) { let x = 24 + Math.floor(r() * 4) * 22; const y = 20 + row * 18; while (x < 380) { const w = 14 + r() * 70; if (x + w > 392) break; p += `<rect x="${x.toFixed(0)}" y="${y}" width="${w.toFixed(0)}" height="8" rx="4" fill="#fff" fill-opacity="${(0.12 + r() * 0.4).toFixed(2)}"/>`; x += w + 10; if (r() < .18) break; } }
  $('#art-roman').innerHTML = p;
}
if (fine && anim) $$('[data-tilt]').forEach(c => {
  const b = c.querySelector('.ph-art b');
  c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; G.to(c, { rotateY: x * 10, rotateX: -y * 8, duration: .7, ease: 'power3.out' }); G.to(b, { x: x * 26, y: y * 18, duration: .7, ease: 'power3.out' }); });
  c.addEventListener('pointerleave', () => { G.to(c, { rotateY: 0, rotateX: 0, duration: 1.2, ease: 'elastic.out(1,.45)' }); G.to(b, { x: 0, y: 0, duration: 1.2, ease: 'elastic.out(1,.45)' }); });
});
{ // схема зоны встреч: МКАД ≈ 17 км от центра, зона +15…20 км
  const svg = $('#mkad'), cx = 300, cy = 285, k = 6.6, rM = 17 * k, r15 = (17 + 15) * k, r20 = (17 + 20) * k;
  const mk = []; for (let a = 0; a <= 360; a += 6) { const t = a * Math.PI / 180, w = 1 + 0.025 * Math.sin(t * 3 + 1) + 0.015 * Math.cos(t * 5); mk.push(`${(cx + Math.cos(t) * rM * w * .93).toFixed(1)},${(cy + Math.sin(t) * rM * w * 1.07).toFixed(1)}`); }
  svg.innerHTML = `
   <circle cx="${cx}" cy="${cy}" r="${r20}" fill="var(--acc)" fill-opacity=".09" class="z z20"/>
   <circle cx="${cx}" cy="${cy}" r="${r20}" fill="none" stroke="var(--acc)" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round" class="ring"/>
   <circle cx="${cx}" cy="${cy}" r="${r15}" fill="none" stroke="var(--acc)" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="6 6" class="ring"/>
   <polygon points="${mk.join(' ')}" fill="var(--acc)" class="z mk"/>
   <circle cx="${cx}" cy="${cy}" r="5" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="12" fill="none" stroke="#fff" stroke-width="1.5" class="pulse"/>
   <text x="${cx}" y="${cy + 34}" text-anchor="middle" style="fill:#fff">${t('Москва')}</text>
   <text x="${cx}" y="${cy - rM - 12}" text-anchor="middle" class="sm" style="fill:var(--acc)">${t('МКАД')}</text>
   <line x1="${cx + rM}" y1="${cy}" x2="${cx + r20}" y2="${cy}" stroke="var(--ink)" stroke-width="1.2"/>
   <line x1="${cx + r15}" y1="${cy - 7}" x2="${cx + r15}" y2="${cy + 7}" stroke="var(--ink)" stroke-width="1.2"/><line x1="${cx + r20}" y1="${cy - 7}" x2="${cx + r20}" y2="${cy + 7}" stroke="var(--ink)" stroke-width="1.2"/>
   <text x="${cx + r15}" y="${cy - 14}" text-anchor="middle" class="sm">${t('15 км')}</text><text x="${cx + r20 + 4}" y="${cy + 26}" text-anchor="middle" class="sm">${t('20 км')}</text>
   <text x="${cx}" y="${cy + r20 + 26}" text-anchor="middle" class="sm">${t('Схема, расстояния примерные')}</text>`;
  if (anim && ST) {
    const rings = $$('.ring', svg); rings.forEach(c => { const L = 2 * Math.PI * +c.getAttribute('r'); c.style.strokeDashoffset = L; });
    const tl = G.timeline({ scrollTrigger: { trigger: svg, start: 'top 80%' } });
    tl.from($('.mk', svg), { scale: 0, transformOrigin: `${cx}px ${cy}px`, duration: 1.1, ease: 'back.out(1.6)' })
      .from($('.z20', svg), { scale: .4, opacity: 0, transformOrigin: `${cx}px ${cy}px`, duration: 1.3, ease: 'expo.out' }, .2)
      .to(rings, { strokeDashoffset: 0, duration: 1.6, stagger: .15, ease: 'power2.inOut' }, .3)
      .from($$('text,line', svg), { opacity: 0, duration: .6, stagger: .04 }, .9);
    G.to($('.pulse', svg), { attr: { r: 30 }, opacity: 0, duration: 1.8, repeat: -1, ease: 'power1.out' });
  }
}
{ // бегущая строка: ускоряется от прокрутки
  const tk = $('#tk'); tk.innerHTML += tk.innerHTML;
  if (anim && ST) {
    const loop = G.to(tk, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
    let ts = 1;
    ST.create({ trigger: '.ticker', start: 'top bottom', end: 'bottom top', onToggle: s => s.isActive ? loop.play() : loop.pause(), onUpdate: s => { const v = s.getVelocity() / 300; ts = Math.max(-6, Math.min(6, (v >= 0 ? 1 : -1) + v)); G.to(loop, { timeScale: ts, duration: .2, overwrite: true }); G.to(loop, { timeScale: ts > 0 ? 1 : -1, duration: 1.2, delay: .25 }); } });
  }
}


/* ---------- scroll-driven motion ---------- */
function scrollFX() {
  if (!anim || !ST) return;
  const mm = G.matchMedia();
  // улица: камера поднимается и едет вдоль витрин, заголовок уходит вверх
  ST.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => street && street.scroll && street.scroll(s.progress) });
  G.to('.hero-t', { yPercent: -45, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  G.to('#card', { y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // большие заголовки секций мягко съезжаются
  const hd = innerWidth < 760 ? 20 : 60;
  $$('.sec-h h2').forEach((h, i) => G.fromTo(h, { x: i % 2 ? hd : -hd }, { x: 0, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'top 45%', scrub: 0.6 } }));
  // названия работ: встречное движение строк
  const drift = innerWidth < 760 ? 36 : 90;
  $$('#rows .row h3').forEach((h, i) => G.fromTo(h, { x: (i % 2 ? 1 : -1) * drift }, { x: 0, ease: 'none', scrollTrigger: { trigger: h, start: 'top bottom', end: 'center 55%', scrub: 0.8 } }));
  // тёмный и синий блоки раскрываются из скруглённого окна
  mm.add('(min-width: 761px)', () => {
    ['.arena', '.contact', '.ticker'].forEach(sel => {
      G.fromTo(sel, { clipPath: 'inset(7% 6% 7% 6% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: sel, start: 'top bottom', end: 'top 25%', scrub: 0.5 } });
    });
    G.from('.map', { scale: 0.86, rotate: -2, ease: 'none', scrollTrigger: { trigger: '.map', start: 'top bottom', end: 'center center', scrub: 0.6 } });
    G.to('.rail .slide .fr img', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '#more', start: 'top bottom', end: 'bottom top', scrub: true } });
    G.fromTo('#rail', { x: 120 }, { x: -40, ease: 'none', scrollTrigger: { trigger: '#more', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  });
  mm.add('(max-width: 760px)', () => {
    ['.arena', '.contact'].forEach(sel => G.fromTo(sel, { clipPath: 'inset(3% 4% 3% 4% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: sel, start: 'top bottom', end: 'top 35%', scrub: 0.5 } }));
  });
  // экраны Арены: телефоны поднимаются веером и плывут вбок
  G.from('#ar-shots figure', { y: 140, rotate: i => (i - 2) * 5, opacity: 0, stagger: 0.1, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#ar-shots', start: 'top 88%' } });
  mm.add('(min-width: 761px)', () => { G.fromTo('#ar-shots', { x: 60 }, { x: -60, ease: 'none', scrollTrigger: { trigger: '#ar-shots', start: 'top bottom', end: 'bottom top', scrub: 0.6 } }); });
  // числа Арены всплывают по очереди
  G.from('#ar-nums > div', { y: 50, opacity: 0, stagger: 0.12, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '#ar-nums', start: 'top 85%' } });
  // команда: карточки поднимаются веером, узоры текут при прокрутке
  G.from('.person', { y: 120, rotate: (i) => i ? 4 : -4, opacity: 0, stagger: 0.15, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.people', start: 'top 85%' } });
  G.fromTo('#art-said', { x: -40 }, { x: 40, ease: 'none', scrollTrigger: { trigger: '.people', start: 'top bottom', end: 'bottom top', scrub: true } });
  G.fromTo('#art-roman', { y: 30 }, { y: -50, ease: 'none', scrollTrigger: { trigger: '.people', start: 'top bottom', end: 'bottom top', scrub: true } });
  G.from('.trust > div', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.trust', start: 'top 88%' } });
  // строки лаборатории выезжают по очереди
  G.from('.lab-row', { x: -50, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '#labs', start: 'top 85%' } });
  // фишки формы появляются цепочкой
  G.from('#need .chip, #biz .chip', { scale: 0.6, opacity: 0, stagger: 0.03, duration: 0.6, ease: 'back.out(2)', scrollTrigger: { trigger: '#brief', start: 'top 80%' } });
}

/* ---------- boot ---------- */
reveals(document); rowsIn(); counters($('#arena')); counters($('#team')); scrollFX(); intro();
route(true);
if (location.hash && !location.hash.startsWith('#case-')) { const t = document.getElementById(location.hash.slice(1)); t && setTimeout(() => t.scrollIntoView(), 60); }
}

