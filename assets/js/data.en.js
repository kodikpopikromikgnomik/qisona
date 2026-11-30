/* English texts. Structure mirrors data.js; app.js merges them by case id when the language is EN. */
window.QS_DATA_EN = {
  cases: {
    salamuri: {
      n: 'Salamuri', sign: 'SALAMURI', kind: 'Khinkali bar · Gorod mall, Moscow', tag: 'QR menu and admin panel',
      status: 'Khinkali bar in a food court · guest menu and owner panel are ready',
      lead: 'A food-court spot whose menu existed only at the counter. We built a QR menu for guests and a panel where the owner edits prices, ingredients and the stop list himself.',
      problem: 'Guests at the counter can’t see ingredients or prices, so the queue moves slower. There was no website, the map listing was tied to the mall address, tips were cash-only and nobody collected reviews.',
      role: 'Design, development of the menu and admin panel, estimate and launch plan',
      facts: [['14', 'menu sections'], ['82', 'dishes in the admin panel'], ['2', 'languages: RU and EN'], ['4', 'QR codes for tips']],
      arch: [
        ['Guest menu', 'A mobile page behind a QR code: sections, search, “No meat” and “Spicy” filters, ingredients and a “Toastmaster’s tip”. Dishes not yet photographed are marked “sample photo”.'],
        ['Owner panel', 'Section order, prices, ingredients and photos, a separate stop list and venue details. The menu reads the same data, so guests see every edit instantly.'],
        ['Offline layer', '4 QR codes for tips, an NFC review tag at the counter, listings on Yandex Maps and 2GIS, Yandex Eda.']
      ],
      decisions: [
        'The QR menu is view-only, without ordering: orders and payment stay at the counter, as the owner works today. The menu stays simple and fast, and staff keep their routine.',
        'One admin panel for the website and the menu: the owner doesn’t have to remember two logins.',
        'The NFC tag goes on the counter, not on the tables: food-court tables are shared, so a guest wouldn’t know which venue it belongs to.'
      ],
      stack: ['HTML, CSS, JavaScript', 'Mobile-first layout', 'RU / EN', 'QR and NFC NTAG', 'Yandex Maps, 2GIS'],
      result: 'Ready: a 14-section, 82-dish menu in Russian and English, an admin panel with a stop list and a detailed launch plan with QR tips, an NFC tag and map listings. In the demo, admin edits are not saved.',
      demo: { type: 'pair', a: { label: 'Guest', src: 'work/salamuri-menu/index.html', poster: 's-menu' }, b: { label: 'Owner', src: 'work/salamuri-admin/index.html', poster: 's-admin' } },
      gallery: [['s-menu', 'Menu: Khinkali section', 'm'], ['s-menu2', 'Khachapuri and cold starters', 'm'], ['s-admin', 'Admin: sections and order', 'm'], ['s-admin-d', 'Admin panel on desktop', 'd']]
    },
    chuburu: {
      n: 'CHUBURU', sign: 'CHUBURU', kind: 'Shawarma spot · Chistye Prudy, Moscow', tag: 'Cash tracking and NFC reviews',
      status: 'Shawarma spot at Chistye Prudy · NFC tag at the counter, bookkeeping app',
      lead: 'The owner tracked revenue and costs in his head and in notes. We built an iPhone-style bookkeeping app and put an NFC review tag on the counter.',
      problem: 'Cash and card get mixed up, it’s unclear how much is left in the till and whether the plan is met. Few reviews: guests don’t bother searching for the place on maps.',
      role: 'Product, interface and app development; NFC tag setup and installation',
      facts: [['NFC', 'review tag at the counter'], ['5', 'app sections'], ['2', 'tills: cash and card'], ['CSV', 'export to Excel']],
      arch: [
        ['Transactions', 'Income or expense in two taps: amount, category, cash or card, date, note. “Repeat today” for routine costs.'],
        ['Balances and plan', 'Till and account are tracked separately; opening balances and the revenue plan are set in reports.'],
        ['Reports and table', 'Day, week, month, year: profit, margin, costs by category. An Excel-like table with export.']
      ],
      decisions: [
        'Storage with a fallback: if the cloud database is unavailable, the app keeps working in browser storage and loses nothing.',
        'Export tuned for Russian Excel: a “;” separator, dd.mm.yyyy dates, and cells starting with = + - @ are escaped so Excel never runs them as formulas.',
        'The interface mirrors familiar iPhone apps, so the cashier needs no training.'
      ],
      stack: ['HTML, CSS, JavaScript', 'Artifact DB and localStorage', 'CSV for Excel', 'NFC NTAG'],
      result: 'The NFC tag was set up and installed at the counter on 20 November 2026: a guest taps it with a phone and lands straight on the review page. The bookkeeping app is complete: transactions, balances, plan, reports, table and calculator. Figures on the screens are demo data.',
      gallery: [['c-home', 'Home: profit, till, last 14 days', 'm'], ['c-rep', 'Monthly reports', 'm']]
    },
    myata: {
      n: 'Myata CRM', sign: 'MYATA', kind: 'CRM for beauty salons', tag: 'Bookings, clients, payroll',
      status: 'CRM for salons · working demo and a version in the Geometria studio style',
      lead: 'Salons keep bookings in notebooks and messengers, lose clients and get payroll wrong. We built a CRM that covers a salon’s whole working day.',
      problem: 'Empty slots in the schedule, unconfirmed bookings, clients who haven’t been back for 60 days, payroll for stylists counted by hand.',
      role: 'Product, interface, development, competitor and pricing research',
      facts: [['9', 'sections'], ['4', 'stylists in the demo'], ['2', 'themes: light and dark'], ['1', 'version in a studio’s brand']],
      arch: [
        ['Overview', 'Revenue, today’s bookings, stylist load, average ticket and a “Needs attention” block with actions.'],
        ['Daily work', 'Schedule by stylist, clients with visit history, requests, online booking without calls, reminders.'],
        ['Money', 'Stylist payroll, team and price list, analytics by service and stylist.']
      ],
      decisions: [
        'One niche instead of a universal CRM: next to YCLIENTS and Bitrix24, a focused product wins, not yet another constructor.',
        'A version in a specific salon’s style: for the Geometria image studio we made a separate copy in its orange, with a mountain motif and a serif typeface.',
        'Testing in a real browser: that’s how we caught a bug where a reserved function name silently broke the whole demo.'
      ],
      stack: ['HTML, CSS, JavaScript', 'Section routing', 'Light and dark theme', 'Demo data'],
      result: 'A working nine-section CRM, from bookings and reminders to payroll and analytics, in light and dark themes, plus a separate version in Geometria’s brand style.',
      demo: { type: 'browser', src: 'work/myata/index.html', poster: 'm-over', tabs: [['overview', 'Overview', 'm-over'], ['schedule', 'Schedule', 'm-sched'], ['clients', 'Clients', 'm-cli'], ['booking', 'Online booking', 'm-book'], ['payroll', 'Payroll', 'm-pay'], ['analytics', 'Analytics', 'm-an']] },
      gallery: [['m-over', 'Day overview', 'd'], ['m-sched', 'Stylist schedule', 'd'], ['m-pay', 'Payroll', 'd'], ['m-an', 'Analytics', 'd']]
    },
    gratuito: {
      n: 'GRATUITO', sign: 'GRATUITO', kind: 'Premium clothing showroom · Kutuzovsky 30', tag: 'Showcase website and order CRM',
      status: 'Showroom on Kutuzovsky · website and order CRM',
      lead: 'The showroom sells through Instagram and Telegram and tracked orders and stock by hand. We built a website that sells a visit to the showroom, and a CRM where orders land.',
      problem: 'Buyers can’t tell whether their size is in stock or when they can come by. The manager keeps orders in chats, and stock drifts away from reality.',
      role: 'Design and development of the website and CRM, copywriting, visit flow',
      facts: [['24/7', 'showroom on call'], ['7', 'order statuses'], ['3', 'CRM sections'], ['60 min', 'notice before a visit']],
      arch: [
        ['Website', '“Opening the doors” intro, catalogue with colour and stock filters, size charts, visit planner, route, reviews, questions to the concierge.'],
        ['CRM', 'Orders from the site by status from “New” to “Handed over”, clients with reminders, stock.'],
        ['Stock and data', 'When an order is marked “Paid”, items are written off stock; on cancellation they come back. Data lives in the showroom’s own Google Sheet.']
      ],
      decisions: [
        'The site sells a visit, not an item: for a showroom it matters more that a person comes to try things on than buys online.',
        'The message to the manager is composed on the site and copied in one tap, so the familiar Telegram workflow stays intact.',
        'Client data stays in the client’s own Google Sheet, with no subscription to someone else’s service.'
      ],
      stack: ['HTML, CSS, JavaScript', 'Google Sheets as a database', 'Telegram', 'CSS animations'],
      result: 'Two demos, the website and the CRM, are ready. The CRM runs in demo mode with sample data; connecting the sheet is described in the setup guide.',
      demo: { type: 'switch', items: [['Website', 'work/gratuito-site/index.html', 'g-site'], ['CRM', 'work/gratuito-crm/index.html', 'g-crm']] },
      gallery: [['g-site', 'Website first screen', 'd'], ['g-mob', 'Website on mobile', 'm'], ['g-crm', 'CRM: orders by status', 'd']]
    },
    vardis: {
      n: 'Vardis Guli', sign: 'VARDIS GULI', kind: 'Clothing showroom · Georgia', tag: 'Website and CRM in three languages',
      status: 'Showroom in Georgia · website and CRM in three languages, preview with demo data',
      lead: 'A website and CRM for a showroom in Georgia: Georgian, Russian and English, prices in lari. Everything a buyer sees, the owner fills in through the CRM.',
      problem: 'Buyers speak three languages and the content changes every week. If texts are hard-coded into the layout, every edit becomes a developer’s job.',
      role: 'Architecture, website and CRM interface, translations',
      facts: [['3', 'languages: KA, RU, EN'], ['GEL', 'prices in lari'], ['2', 'modes: site and CRM'], ['2', 'themes']],
      arch: [
        ['Website', 'Catalogue, favourites, cart, visit booking, brand page and contacts, light and dark themes.'],
        ['CRM', 'Overview, products, showroom texts and contacts. Empty fields on the site say “fill in via CRM”.'],
        ['Languages', 'Every screen exists in three versions; switching happens without reloading the page.']
      ],
      decisions: [
        'The site shows empty fields honestly, “not set, fill in via CRM”, instead of an invented address.',
        'A separate Georgian typeface: Latin fonts don’t include the Georgian alphabet.',
        'Demo products are marked [DEMO] so nobody mistakes them for the real catalogue.'
      ],
      stack: ['HTML, CSS, JavaScript', 'Screen templates', 'ka / ru / en', 'Embedded fonts'],
      result: 'A static preview of the website and CRM with demo data that switches between languages and modes. Forms are not sent in the demo.',
      gallery: [['v-ru', 'Home page in Russian', 'd'], ['v-ka', 'Home page in Georgian', 'd'], ['v-admin', 'CRM', 'd']]
    },
    ves: {
      n: 'VES SHOP', sign: 'VES SHOP', kind: 'ARTEM VES · vintage clothing', tag: 'Catalogue with Telegram orders',
      status: 'Vintage clothing store · 38-item catalogue with Telegram orders',
      lead: 'A seller of vintage down jackets worked only through Telegram channels. We built a catalogue where every item has a size, condition and price, and the order reaches the seller as a ready message.',
      problem: 'Stock and reviews were spread across two channels; buyers scrolled the feed and asked “is this one in L?”.',
      role: 'Design, development, photo and catalogue data processing',
      facts: [['38', 'items in the catalogue'], ['18', 'brands'], ['5', 'categories'], ['XS–XL', 'size filter']],
      arch: [
        ['Catalogue', 'Filters by brand, category and size, model search, sorting, favourites.'],
        ['Order', 'The cart composes a message to @artemves: item, size, quantity. The seller gets ready text.'],
        ['Speed', 'Fonts are hosted on the site itself; every photo has a light 320 px version for the list.']
      ],
      decisions: [
        'The catalogue lives in a separate data file: new items are added without touching the layout.',
        'Own fonts instead of Google Fonts: the site doesn’t depend on external services.'
      ],
      stack: ['HTML, CSS, JavaScript', 'Catalogue data in JS', 'Responsive images', 'Telegram'],
      result: 'A catalogue of 38 items with the seller’s photos, ordering via Telegram @artemves.',
      demo: { type: 'shots', items: [['ves-d', 'First screen: a grid of every item in the catalogue', 'd'], ['ves-m', 'Home page on mobile', 'm'], ['ves-m2', 'Catalogue with filters', 'm']] },
      gallery: [['ves-d', 'First screen: a grid of every item in the catalogue', 'd'], ['ves-m', 'Home page on mobile', 'm'], ['ves-m2', 'Catalogue: brands, categories, sizes', 'm']]
    }
  },
  arena: {
    n: 'Exam Arena', kind: 'Own product · Telegram Mini App',
    lead: 'Driving-theory prep as battles: each right answer hits a boss, mistakes come back after 1, 3 and 7 days, and you can duel a friend on the same questions.',
    status: 'Working prototype v0.7: server, bot and mini app',
    facts: [['800', 'official driving-test questions'], ['40', 'tickets, categories A, B, M'], ['240', 'language questions'], ['0', 'external server dependencies']],
    modules: [
      ['bot', 'Telegram bot', 'A launch button and duel invites by link.'],
      ['app', 'Mini App', 'Battles with combos and speed damage, a daily run, a 20-question mock exam, a “Route” mode by topic.'],
      ['srv', 'Node.js server', 'API without external libraries, rate limiting, error log, daily backups.'],
      ['db', 'SQLite', 'Players, progress, spaced repetition of mistakes, duels.'],
      ['imp', 'Ticket import', 'A script imported 800 questions with images; a non-ASCII header bug was found and fixed.'],
      ['eng', '3D engine', 'Our own JavaScript renderer: paint, glass, chrome and rubber materials, soft shadows, five car classes and a character.']
    ],
    shots: [['arena-home', 'Main menu: level, driving school, migrant path, daily run'], ['arena-battle', 'Battle: an official exam question against a boss'], ['arena-mistake', 'Mistake breakdown right after the answer'], ['arena-hero', 'Garage: 3D car and hero on our own engine'], ['arena-path', 'Migrant path: passport and six documents']],
    note: 'Version 0.7 includes a “Migrant path” mode with 4 countries of 6 documents each and 240 language questions at A1–B1, plus CSV import and export, consent screens and a deployment guide.'
  },
  lab: [
    ['JARVIS', 'In progress', 'A voice assistant that controls a computer. Three autonomy levels are designed: no confirmation, only after a spoken “yes”, and forbidden. Hard questions go to Claude via the API, and text from websites and emails is treated as data, not commands.'],
    ['QISONA💻 autoposting', 'Running', 'A Telegram channel about vibecoding: a bot publishes a post with a photo every 4 hours, nights included. News, life hacks and irony in one voice.'],
    ['Research with AI agents', 'Done', 'Several agents worked through Yandex Maps and company websites in parallel, collected and verified data on 127 companies, scored each on five criteria from 0 to 100 and compiled everything into Excel, Word and PDF with source links.']
  ],
  more: [
    ['maxel', 'MAXEL', 'A clothing store in the Filion mall: “how to find us” from the metro exit, catalogue, sizes, order copied to Telegram.'],
    ['shugur', 'SHUGUR', 'Menswear, two stores: floor indicators “like in a lift” and a Yandex Maps route for each location.'],
    ['noble', 'Noble House', 'A renovation company: apartment inspection, estimate, renovation, cleaning and a cost calculator by floor area.'],
    ['shift', 'Shift Game Club', 'A concept site for a computer club: neon sign, seat booking and easter eggs. The data is fictional.']
  ],
  receipt: [['Website', 27000], ['Admin panel: texts, photos, hours, menu and prices', 10000], ['QR menu for guests', 5000], ['Tips: 4 QR codes and stands', 3000], ['NFC review tag', 1500], ['Yandex Maps and 2GIS', 10000], ['Domain and hosting for a year', 0]]
};
