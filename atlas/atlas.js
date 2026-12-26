const $=s=>document.querySelector(s), site='https://kodikpopikromikgnomik.github.io/qisona/index-ru.html'
const cases=[
 ['AutoService OS','Запись в CRM','autoservice','os/orders.webp','Собственный продукт · Демо','Назначьте машину в свободный бокс и проверьте, как изменится расписание.',23,42,49,53],
 ['TRAVION','Расчёт маршрута','travion','shot/travion.jpg','Демонстрационный проект','Выберите город и грузоподъёмность для предварительного расчёта перевозки.',57,27,73,28],
 ['Саламури','QR-меню','salamuri','shot/s-menu.jpg','Клиентская работа','Посмотрите меню глазами гостя и откройте панель владельца ресторана.',74,45,84,43],
 ['GRATUITO','Витрина и CRM','gratuito','shot/g-site.jpg','Демонстрация сайта и CRM','Посмотрите, как выбор товара связан с обработкой заказа в шоуруме.'],
 ['Мята CRM','Календарь салона','myata','shot/m-over.jpg','Рабочее демо','Изучите расписание мастеров и карточки клиентов.'],
 ['ЧУБУРУ','Учёт и NFC','chuburu','shot/c-home.jpg','Приложение с тестовыми данными','Откройте учёт смены и узнайте, как работает NFC-метка на кассе.'],
 ['Vardis Guli','Сайт и CRM','vardis','shot/v-ru.jpg','Предпросмотр с демоданными','Сравните три языка сайта и панели управления шоурумом.'],
 ['VES SHOP','Каталог в Telegram','ves','shot/ves-d.jpg','Галерея экранов','Посмотрите путь покупателя от выбора вещи до заказа в Telegram.']
]
let last
function setTheme(dark){
 document.body.classList.toggle('dark',dark)
 $('#theme').setAttribute('aria-label',dark?'Светлый вариант':'Тёмный вариант')
}
setTheme(location.hash==='#night')
$('#theme').onclick=()=>setTheme(!document.body.classList.contains('dark'))
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.querySelectorAll('a[href^="#"]').forEach(a=>{if(!$(a.hash))a.href=site+a.hash})
function show(i,el){
 last=el
 const [name,,slug,,kind,desc]=cases[i]
 $('#info').innerHTML='<div><p>'+kind+'</p><h2 tabindex="-1">'+name+'</h2><p>'+desc+'</p><div class="actions"><a class="main" href="'+site+'#case-'+slug+'">Открыть кейс ↗</a><a href="'+site+'#contact">Обсудить задачу ↗</a><button id="next">Следующий проект →</button></div></div>'
 $('#info').append($('#item'+i+' img').cloneNode())
 $('#info img').loading='eager'
 $('#next').onclick=()=>show((i+1)%cases.length,last)
 $('#detail').hidden=false
 $('#info h2').focus({preventScroll:true})
 $('#detail').scrollIntoView({block:'center'})
}
$('#close').onclick=()=>{$('#detail').hidden=true;last?.focus();last?.scrollIntoView({block:'center'})}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('nav').classList.contains('open')){menu(false);$('#menu').focus()}else if(!$('#detail').hidden)$('#close').click()}})
$('#explore').onclick=()=>show(0,$('#explore'))
cases.forEach(([name,tag,slug,img,kind,desc,x,y,xx,yy],i)=>{
 function add(where,cls,html){
 const el=document.createElement('button');el.className=cls;el.innerHTML=html;el.onclick=()=>show(i,el);$(where).append(el);return el
 }
 const id='0'+(i+1)
 add('#list','item','<img loading="lazy" src="../assets/img/'+img+'" alt="'+name+'"><strong>'+name+'</strong><small>'+tag+' · '+kind+'</small>').id='item'+i
 if(i>2)return
 const mark=add('#marks','mark',id)
 mark.style.cssText='--x:'+x+'%;--y:'+y+'%;--xx:'+xx+'%;--yy:'+yy+'%;--mx:'+(100-(100-xx)*1.48)+'%'
 mark.setAttribute('aria-label',name)
 const tile=add('#trio','tile','<span class="num">'+id+'</span><span><strong>'+name+'</strong><small>'+tag+'</small></span><svg><use href="#arr"/></svg>')
 for(const ev of ['mouseenter','focus','mouseleave','blur'])tile.addEventListener(ev,()=>mark.classList.toggle('active',['mouseenter','focus'].includes(ev)))
})
