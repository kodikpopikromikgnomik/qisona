(() => {
  const locales = {ru:'Русский', en:'English', ka:'ქართული', tr:'Türkçe'};
  const codes = Object.keys(locales);
  const keys = Object.fromEntries(Object.entries(window.QS_MESSAGES).map(([id,row])=>[id,row[0]]));
  const rows = new Map(Object.values(window.QS_MESSAGES).map(row=>[row[0],row]));
  function text(code, key) {
    const row = rows.get(key);
    return row?.[codes.indexOf(code)] ?? row?.[1] ?? key;
  }
  const filename = (page, code) => page + (code === 'root' ? '' : '-' + code) + '.html';
  const base = 'https://kodikpopikromikgnomik.github.io/qisona/';
  const meta = (page, code) => {
    const [heading, desc] = {index:['title','intro'],web:['websites','webLead'],crm:['automation','crmLead'],telegram:[null,'appLead']}[page];
    const title = page === 'index' ? text(code,keys.title) :
      (heading ? text(code,keys[heading]) : 'Telegram Mini Apps') + ' · QISONA';
    return {title, description:text(code,keys[desc]), url:base+filename(page,code),
      locale:{ru:'ru_RU',en:'en_US',ka:'ka_GE',tr:'tr_TR'}[code]};
  };
  if (typeof document === 'undefined') {
    module.exports = {codes,keys,text,filename,base,meta};
    return;
  }
  const {page, edition} = document.body.dataset;
  const valid = s => codes.includes(s);
  let saved;
  try {saved = localStorage.getItem('qs-lang')} catch {}
  const query = new URLSearchParams(location.search).get('lang');
  const browser = navigator.language.toLowerCase().split('-')[0];
  const initial = [query,edition,saved,browser,'en'].find(valid);
  const all = selector => document.querySelectorAll(selector);
  window.t = key => text(window.QS_LANG,key);
  all('.language').forEach(box => {
    box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/></svg>
      <b aria-hidden="true"></b><select>${codes.map(k=>`<option value="${k}" lang="${k}">${locales[k]}</option>`).join('')}</select>`;
    box.querySelector('select').onchange = e => apply(e.target.value,true);
  });
  function apply(lang, remember) {
    if (!valid(lang)) return;
    if (remember) try {localStorage.setItem('qs-lang',lang)} catch {}
    const anchor = [...all('main:not([hidden]) section, #team article, #builder, #lab details, .q-foot')]
      .filter(el=>el.getBoundingClientRect().top<=innerHeight*.32 && el.getBoundingClientRect().bottom>innerHeight*.32).pop();
    const top = anchor?.getBoundingClientRect().top;
    window.QS_LANG=lang;
    document.documentElement.lang=lang;
    const t=window.t, m=meta(page,lang);
    document.title=m.title;
    document.querySelector('link[rel=canonical]').href=m.url;
    document.querySelector('meta[name=description]').content=m.description;
    for(const k of ['title','description','url','locale']) document.querySelector(`meta[property="og:${k}"]`).content=m[k];
    all('[data-msg]').forEach(el=>el.textContent=t(keys[el.dataset.msg]));
    all('[data-nav]').forEach(el=>el.ariaLabel=t('Разделы'));
    all('.atlas').forEach(el=>el.ariaLabel=t('Схема городов'));
    all('.q-split img').forEach(el=>el.alt=document.querySelector('.q-split small').textContent);
    all('#nm').forEach(el=>el.placeholder=t('Например, кофейня «Зерно», Москва'));
    all('.language').forEach(box=>{
      const select=box.querySelector('select');
      select.value=lang;
      select.setAttribute('aria-label',t('Язык'));
      box.querySelector('b').textContent=lang.toUpperCase();
    });
    all('[data-page-link]').forEach(el=>el.href=filename(el.dataset.pageLink,lang)+el.hash);
    const url=new URL(location.href);
    url.pathname=url.pathname.replace(/[^/]*$/,filename(page,lang));
    url.searchParams.delete('lang');
    history.replaceState(history.state,'',url);
    window.dispatchEvent(new Event('qs-language'));
    if(anchor?.isConnected) scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});
  }
  apply(initial,valid(query));
  window.addEventListener('popstate',()=>{
    if(!location.pathname.endsWith('/'+filename(page,window.QS_LANG))) apply(window.QS_LANG,false);
  });
})();
