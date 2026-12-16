{
  const en = window.QS_LANG === 'en';
  const tr = (ru, eng) => en ? eng : ru;
  window.QS_DATA.cases.push({
    id:'travion', n:'TRAVION', sign:'TRAVION', year:'2026',
    color:'#ff642c', paper:'#f5f5f2', ink:'#101214',
    kind:tr('Автоперевозки по России','Road freight across Russia'),
    tag:tr('Сайт с калькулятором перевозки','Freight quote calculator'),
    status:tr('Демонстрационный проект · Открытое демо','Concept project · Live demo'),
    lead:tr('Сколько стоит отправить груз из Москвы в Петербург? На сайте TRAVION можно выбрать машину, увидеть маршрут и получить предварительный расчёт без звонка и регистрации.','How much does a shipment from Moscow to St Petersburg cost? Pick a vehicle, see the route and get an estimate without calling or signing up.'),
    problem:tr('Отправителю нужно понять, какая машина подойдёт для груза и как изменится цена, если выбрать другой кузов или добавить погрузку. Мы вынесли основные параметры на первый экран, а дополнительные услуги оставили по запросу.','Shippers need to know which vehicle fits the load and how changing the body type or adding handling affects the price. We put the essentials on the first screen and kept optional services one click away.'),
    role:tr('Проектирование, дизайн интерфейса и разработка','Product design, interface design and development'),
    facts:[['5',tr('вариантов грузоподъёмности','payload options')],['6',tr('типов кузова','body types')],[tr('20 т','20 t'),tr('максимальная грузоподъёмность','maximum payload')],['4',tr('режима освещения','lighting modes')]],
    arch:[
      [tr('Калькулятор','Calculator'),tr('Два города, кузов и грузоподъёмность. Для сложного рейса можно добавить остановки и указать услуги.','Choose two cities, body type and payload. Add stops and services for more complex trips.')],
      [tr('Карта маршрута','Route map'),tr('Рядом с картой видны расстояние, время в пути и разбивка стоимости.','Distance, travel time and the cost breakdown sit next to the map.')],
      [tr('Автопарк','Fleet'),tr('Для каждой машины указаны размеры кузова, полезный объём и число мест под европаллеты.','Each vehicle lists its dimensions, cargo volume and Euro pallet capacity.')]
    ],
    decisions:[
      tr('Можно сравнить машины на одном маршруте без повторного ввода городов.','Compare vehicles on the same route without retyping the cities.'),
      tr('Расчёт можно сохранить в PDF или передать коллеге по ссылке.','Save the estimate as a PDF or share a link with a colleague.')
    ],
    stack:['JavaScript','CSS','SVG','PDF'],
    result:tr('В демоверсии можно пройти весь путь от выбора маршрута до готового PDF. Цены рассчитаны по демонстрационным тарифам.','The demo takes you from choosing a route to downloading a PDF. Estimates use sample rates.'),
    demo:{type:'external',src:'https://travion-road-26.aheadflea64.chatgpt.site/'},
    gallery:[['travion',tr('Выбор маршрута и машины','Route and vehicle selection'),'d'],['travion-route',tr('Москва — Санкт-Петербург. Пример расчёта','Moscow to St Petersburg sample quote'),'d']]
  });
}
