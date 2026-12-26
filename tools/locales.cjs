// Run from the repository root with Node after changing source pages or messages.
const fs=require('node:fs');
global.window={};
require('../assets/js/messages.js');
require('../edition/lang.js');
const {codes,keys,text,filename,base,meta}=require('../assets/js/i18n.js');
for(const page of ['index','web','crm','telegram']){
  const src=fs.readFileSync(page+'.html','utf8');
  for(const edition of ['root',...codes]){
    const lang=edition==='root'?'ru':edition;
    const m=meta(page,lang);
    const head=`<title>${m.title}</title>
    <meta name="description" content="${m.description}" />
    <meta name="theme-color" content="#101A2D" />
    <meta property="og:type" content="website" />
    <meta property="og:image" content="${base}assets/img/og.jpg" />
    ${Object.entries(m).map(([k,v])=>`<meta property="og:${k}" content="${v}" />`).join('\n    ')}
    <link rel="canonical" href="${m.url}" />
    ${[...codes,'root'].map(k=>`<link rel="alternate" hreflang="${k==='root'?'x-default':k}" href="${base+filename(page,k)}" />`).join('\n    ')}
    `;
    const html=src.replace(/<title>[\s\S]+?(?=<link rel="icon")/,head)
      .replace(/<html lang="\w+"/,`<html lang="${lang}"`)
      .replace(/<body(?: data-page="\w+" data-edition="\w+")?/,`<body data-page="${page}" data-edition="${edition}"`)
      .replace(/data-at="(\w+)">[^<]*/g,(_,i)=>`data-at="${i}">${window.atlasCopy[i][codes.indexOf(lang)]}`)
      .replace(/data-msg="(\w+)">[^<]*/g,(_,i)=>`data-msg="${i}">${text(lang,keys[i])}`)
      .replace(/(?:data-page-link="\w+" )?href="(index|web|crm|telegram)\.html/g,(_,p)=>`data-page-link="${p}" href="${filename(p,edition)}`)
      .replace(/aria-label="(Разделы|Схема городов|Меню)"/g,(_,k)=>`aria-label="${text(lang,k)}"`)
      .replace(/alt="(Мята CRM · демо|Экзамен-Арена · прототип)"/g,(_,k)=>`alt="${text(lang,k)}"`)
      .replace(/placeholder="([^"]+)"/g,(_,k)=>`placeholder="${text(lang,k)}"`);
    fs.writeFileSync(filename(page,edition),html.trimEnd()+"\n");
  }
}
