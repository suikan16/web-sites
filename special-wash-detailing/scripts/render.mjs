import {
  business as b,
  carClasses,
  services,
  promotions,
  faq,
  gallery,
  reviews,
} from "../shared/content.mjs?v=4";
import { formatPrice } from "../shared/core.mjs?v=4";

export const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const icons = {
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18m-12 5h6"/>',
  phone:
    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 20 20 0 0 1-8.7-3.1 19.7 19.7 0 0 1-6-6 20 20 0 0 1-3.1-8.8A2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  drop: '<path d="M12 2S4 11 4 16a8 8 0 0 0 16 0c0-5-8-14-8-14Z"/><path d="M8 16a4 4 0 0 0 4 4"/>',
  car: '<path d="m5 7 2-4h10l2 4 2 3v8H3v-8Zm-2 4h18M5 18v3m14-3v3M6 14h2m8 0h2"/>',
  coffee:
    '<path d="M4 8h13v9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Zm13 1h2a3 3 0 0 1 0 6h-2M7 2v3m4-3v3m4-3v3"/>',
  card: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h4"/>',
  spark:
    '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13m0-13C3 8 5 0 9 3l3 5Zm0 0c9 0 7-8 3-5l-3 5Z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
};
export const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.spark}</svg>`;
const link = (href, label, cls = "") =>
  `<a class="${cls}" href="${href}">${label}</a>`;
const book = (text = "Записаться", id = "", cls = "button button-red") =>
  `<button class="${cls}" data-book="${id}">${icon("calendar")}${text}</button>`;
const duration = (n) =>
  n < 60
    ? `${n} мин`
    : `${Math.floor(n / 60)} ч${n % 60 ? ` ${n % 60} мин` : ""}`;
const brand = () =>
  `<a class="brand" href="index.html" aria-label="Special Wash Detailing — главная"><img src="assets/logo-small.webp" width="48" height="48" alt="Логотип Special Wash Detailing"><span>SPECIAL WASH<small>D E T A I L I N G</small></span></a>`;
const nav = [
  ["index.html", "Главная"],
  ["services.html", "Услуги и цены"],
  ["offers.html", "Акции"],
  ["gallery.html", "Галерея"],
  ["contacts.html", "Контакты"],
  ["faq.html", "FAQ"],
];
function businessHours() {
  return `<section class="hoursbar" aria-label="Режим работы Special Wash"><div class="container hoursbar-inner"><div class="hoursbar-schedule">${icon("clock")}<div><span>РАБОТАЕМ ЕЖЕДНЕВНО</span><strong>10:00 — 20:00 <small>МСК</small></strong></div></div><div class="hoursbar-status"><span class="open-status" data-open-status>График по Москве</span><span class="hoursbar-next" data-status-detail>По московскому времени</span></div><div class="hoursbar-note">Одна моечная зона<strong>По предварительной записи</strong></div></div></section>`;
}
function header(page) {
  return `<a class="skip-link" href="#main">Перейти к содержимому</a><div class="topline"><div class="container topline-inner"><span>${icon("pin")} Шаховская · Рижское шоссе, 18</span><span>${icon("clock")} Ежедневно, 10:00–20:00 <span class="open-status" data-open-status>По московскому времени</span></span></div></div><header class="header"><div class="container header-inner">${brand()}<nav class="desktop-nav" aria-label="Главная навигация">${nav.map(([url, label]) => `<a href="${url}" ${url === page ? 'aria-current="page"' : ""}>${label}</a>`).join("")}</nav><a class="header-phone" href="tel:${b.phoneRaw}">${b.phone}</a><button class="menu-toggle icon-button" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobile-menu">${icon("menu")}</button></div><nav id="mobile-menu" class="mobile-nav" aria-label="Мобильная навигация" hidden>${nav.map(([url, label]) => `<a href="${url}" ${url === page ? 'aria-current="page"' : ""}>${label}</a>`).join("")}${book()}</nav></header>${businessHours()}`;
}
function footer() {
  return `<footer class="footer"><div class="container footer-top">${brand()}<p>Чистота — в деталях.<br>Забота — в отношении.</p><a class="footer-phone" href="tel:${b.phoneRaw}">${b.phone}</a></div><div class="container footer-grid"><div><span class="eyebrow">НАВИГАЦИЯ</span>${nav
    .slice(1)
    .map(([url, label]) => link(url, label))
    .join(
      "",
    )}</div><div><span class="eyebrow">ВСТРЕЧАЕМ ВАС</span><p>${esc(b.address)}</p><p>${b.hours}<br>По московскому времени</p></div><div><span class="eyebrow">УДОБНО ДЛЯ ВАС</span><p>Кафе · Парковка<br>Оплата картой и наличными<br>Перевод и безналичный расчёт</p></div><div><span class="eyebrow">НА СВЯЗИ</span><a href="${b.whatsappUrl}" target="_blank" rel="noopener">WhatsApp</a><button class="text-link" data-telegram>Telegram</button><button class="text-link" data-certificate>Подарочные сертификаты</button></div></div><div class="container footer-bottom"><span>© ${new Date().getFullYear()} Special Wash Detailing</span><a href="privacy.html">Политика конфиденциальности</a><button class="text-link" data-cookie-settings>Настройки cookie</button></div></footer>`;
}
const sectionHead = (eyebrow, title, text = "", extra = "") =>
  `<div class="section-heading"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2>${text ? `<p class="section-description">${text}</p>` : ""}</div>${extra}</div>`;
const pageHead = (label, title, description) =>
  `<section class="page-heading container"><div class="breadcrumbs"><a href="index.html">Главная</a><span>/</span><span>${label}</span></div><p class="eyebrow">SPECIAL WASH DETAILING</p><h1>${title}</h1><p>${description}</p></section>`;
function serviceCard(s, full = false) {
  return `<article class="service-card" data-category="${s.category}"><div class="service-image"><img src="${s.image.slice(1)}" alt="${esc(s.name)} — стоковое фото" width="900" height="650" loading="lazy">${s.tag ? `<span class="image-label">${esc(s.tag)}</span>` : ""}</div><div class="service-body"><p class="eyebrow">${s.category === "wash" ? "АВТОМОЙКА" : "ДЕТЕЙЛИНГ"}</p><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p>${full ? `<ul class="included">${s.includes.map((i) => `<li>${icon("check")}${esc(i)}</li>`).join("")}</ul>` : ""}<div class="service-meta"><span class="service-price" data-service-price="${s.id}">от ${formatPrice(s.prices.sedan)}</span><span>${icon("clock")}${duration(s.duration)}</span></div>${book("Выбрать услугу", s.id, "button button-outline")}</div></article>`;
}
function comparison(item) {
  return `<div class="comparison" style="--position:50%"><img class="comparison-after" src="${item.after.slice(1)}" width="900" height="650" alt="${esc(item.title)} — после, иллюстрация" loading="lazy"><div class="comparison-before"><img src="${item.before.slice(1)}" width="900" height="650" alt="${esc(item.title)} — до, иллюстрация" loading="lazy"></div><span class="compare-label label-before">До</span><span class="compare-label label-after">После</span><div class="compare-handle" aria-hidden="true"><span>‹ ›</span></div><input class="compare-range" type="range" min="0" max="100" value="50" aria-label="Сравнение до и после: ${esc(item.title)}"></div>`;
}
function photoCard(item) {
  return `<button type="button" class="photo-card" data-photo="${esc(item.image.replace(/^\//, ""))}" data-photo-title="${esc(item.title)}" aria-label="Рассмотреть: ${esc(item.title)}"><img src="${item.image.slice(1)}" width="900" height="650" alt="${esc(item.alt)}" loading="lazy"><span class="photo-zoom" aria-hidden="true">${icon("spark")}</span></button>`;
}
function gift() {
  return `<section class="gift-section"><div class="container gift-layout"><div><p class="eyebrow">ПОДАРОК С ХАРАКТЕРОМ</p><h2>Подарите ощущение<br>нового автомобиля.</h2><p>Сертификат на любимую услугу или любую сумму от 1 000 ₽. Красивый повод позаботиться о близких.</p><button class="button button-dark" data-certificate>${icon("gift")}Заказать сертификат</button></div><div class="gift-card"><span class="gift-card-brand">SPECIAL WASH<small>D E T A I L I N G</small></span><span class="gift-card-title">Подарочный<br>сертификат</span><span class="gift-card-bottom">УХОД, КОТОРЫЙ ЧУВСТВУЕТСЯ ${icon("spark")}</span></div></div></section>`;
}
function map() {
  return `<div class="map-box" data-map><div class="map-grid" aria-hidden="true"><span class="map-road road-one"></span><span class="map-road road-two"></span><span class="map-road road-three"></span></div><div class="map-center"><span class="map-marker">${icon("pin")}</span><strong>Special Wash Detailing</strong><span>Рижское шоссе, 18 · Шаховская</span><button class="button button-dark" data-load-map>Показать карту</button><small>Загрузится интерактивная карта Яндекса</small></div></div>`;
}
function contactBlock(full = false) {
  return `<section class="section ${full ? "" : "section-light"}"><div class="container">${full ? "" : sectionHead("РЯДОМ С ВАМИ", "Будем рады вашему автомобилю.")}<div class="contact-layout"><div class="contact-details"><span class="open-status" data-open-status>График по Москве</span><h${full ? "2" : "3"}>Заезжайте.<br>Мы позаботимся.</h${full ? "2" : "3"}><a class="contact-phone" href="tel:${b.phoneRaw}">${b.phone}</a><div class="contact-line">${icon("pin")}<div><strong>Рижское шоссе, 18</strong><span>Рабочий посёлок Шаховская,<br>Московская область</span></div></div><div class="contact-line">${icon("clock")}<div><strong>Каждый день, 10:00–20:00</strong><span>По московскому времени · по записи</span></div></div><div class="button-row">${link(b.mapUrl, "Построить маршрут", "button button-outline")} ${book()}</div>${full ? `<div class="messengers"><a href="${b.whatsappUrl}" target="_blank" rel="noopener">WhatsApp</a><button class="text-link" data-telegram>Telegram</button></div>` : ""}</div>${map()}</div>${full ? `<div class="arrival-grid"><article>${icon("car")}<h3>Как проехать</h3><p>Откройте маршрут в Яндекс Картах к Рижскому шоссе, 18. Если нужна помощь с въездом — позвоните, сориентируем на месте.</p></article><article>${icon("pin")}<h3>Есть парковка</h3><p>Для посетителей предусмотрена парковка. Время визита лучше согласовать заранее: мы работаем с одним автомобилем.</p></article><article>${icon("coffee")}<h3>Пауза на кофе</h3><p>Пока мы занимаемся автомобилем, можно провести время в кафе.</p></article></div>` : ""}</div></section>`;
}
const finalCta = () =>
  `<section class="final-cta"><div class="container"><p class="eyebrow">ВАШЕ ВРЕМЯ. ВАШ АВТОМОБИЛЬ.</p><h2>Пора добавить блеска.</h2><p>Выберите удобное время. Остальное берём на себя.</p><div class="button-row">${book()}<a class="button button-outline" href="tel:${b.phoneRaw}">${icon("phone")}Позвонить</a></div></div></section>`;
function home() {
  return `<section class="hero"><img class="hero-art" src="assets/photos/hero.webp" width="1600" height="1000" alt="Автомобиль с глубоким блеском кузова — стоковое фото" fetchpriority="high"><div class="hero-shade"></div><div class="container hero-content"><p class="eyebrow"><span class="red-line"></span>АВТОМОЙКА И ДЕТЕЙЛИНГ В ШАХОВСКОЙ</p><h1>Ваш автомобиль.<br>В <em>лучшем</em> свете.</h1><p class="hero-description">Бережная мойка, безупречный салон<br>и защита каждой детали.</p><div class="button-row">${book("Записаться на уход")}<a class="button button-glass" href="tel:${b.phoneRaw}">${icon("phone")}Позвонить</a></div><div class="hero-note"><span class="red-dot"></span>Одна моечная зона. Только ваш автомобиль.<br><span>По предварительной записи — без очередей.</span></div></div><div class="hero-detail"><span>МОЙКА И ДЕТЕЙЛИНГ</span><strong>Бережно. До блеска.</strong><p>Мойка кузова <b>от 800 ₽</b></p></div><div class="hero-bottom container"><span>ОСОБЫЙ УХОД. SPECIAL WASH.</span><span>КУЗОВ / САЛОН / ЗАЩИТА</span></div></section><section class="benefits"><div class="container benefit-grid">${[
    ["car", "Без очередей", "Одна зона. Внимание вашему авто."],
    ["coffee", "Кафе на территории", "Пока автомобиль становится чище."],
    ["pin", "Удобная парковка", "Приезжайте к назначенному времени."],
    ["card", "Удобная оплата", "Карта, наличные или перевод."],
    ["drop", "Бережная мойка", "Бесконтактная и ручная."],
  ]
    .map(
      ([i, title, text]) =>
        `<div>${icon(i)}<strong>${title}</strong><span>${text}</span></div>`,
    )
    .join(
      "",
    )}</div></section><section class="section section-light"><div class="container">${sectionHead("УХОД С ХАРАКТЕРОМ", "Больше, чем просто мойка.", "От чистого кузова до глубокой заботы о каждой поверхности.", link("services.html", "Все услуги и цены", "button button-outline"))}<div class="service-grid">${[services[0], services.find((s) => s.id === "polish"), services.find((s) => s.id === "interior")].map((s) => serviceCard(s)).join("")}</div><p class="fine-print">Цены ориентировочные. Стоимость и состав работ согласуем до начала ухода. На сайте используются стоковые фотографии; съёмку собственных работ готовим.</p></div></section><section class="section"><div class="container story-layout"><div class="story-image"><img src="assets/photos/film.webp" width="900" height="650" loading="lazy" alt="Детали ухоженного автомобильного кузова"><span class="image-label">ВНИМАНИЕ К КАЖДОЙ ДЕТАЛИ</span></div><div class="story-copy"><p class="eyebrow">ПОДХОД SPECIAL WASH</p><h2>Хороший результат<br>начинается с заботы.</h2><p>У нас одна моечная зона. Это значит, что мы заранее планируем ваш визит и уделяем автомобилю всё внимание.</p><div class="story-point">${icon("check")}<div><h3>Сначала — осмотр</h3><p>Подбираем уход под состояние автомобиля.</p></div></div><div class="story-point">${icon("check")}<div><h3>Всё по договорённости</h3><p>Согласуем работы, стоимость и время.</p></div></div><div class="story-point">${icon("check")}<div><h3>Удобно от записи до оплаты</h3><p>Запись онлайн, кафе и парковка на месте.</p></div></div></div></div></section><section class="section offer-section"><div class="container">${sectionHead("ПОВОД ПОЗАБОТИТЬСЯ", "Больше ухода. Больше возможностей.", "Уточните актуальные скидки, бонусы и подарки при записи.", link("offers.html", "Все предложения", "button button-outline"))}<div class="offer-teaser"><div><span class="offer-kicker">МОЙКА + ДЕТЕЙЛИНГ</span><h3>Хорошо вместе.</h3><p>Подберём комплекс услуг именно для вашего автомобиля.<br>Актуальные специальные условия — у администратора.</p>${book("Обсудить уход")}</div><img src="assets/photos/polish.webp" width="900" height="650" loading="lazy" alt="Уход за кузовом автомобиля — стоковое фото"></div></div></section><section class="section"><div class="container">${sectionHead("РАЗНИЦА В ДЕТАЛЯХ", "Эстетика, которую хочется сохранить.", "Блеск кузова, чистые линии и внимание к каждой детали.", link("gallery.html", "Открыть галерею", "button button-outline"))}<div class="comparison-grid">${gallery
    .slice(0, 2)
    .map(
      (item) =>
        `<article>${photoCard(item)}<div class="gallery-caption"><h3>${item.title}</h3><span>Фотоподборка</span></div></article>`,
    )
    .join(
      "",
    )}</div><p class="fine-print">Стоковая фотоподборка о культуре ухода за автомобилем. Фотографии работ Special Wash появятся позже.</p></div></section>${gift()}<section class="section"><div class="container reviews-layout"><div><p class="eyebrow">ВАШЕ МНЕНИЕ ВАЖНО</p><h2>Доверие начинается<br>с открытого диалога.</h2></div><div class="review-panel">${icon("spark")}<h3>Впечатления о Special Wash</h3><p>Читайте отзывы посетителей в Яндекс Картах или поделитесь своим опытом после визита.</p><a class="button button-outline" href="${b.mapUrl}reviews/" target="_blank" rel="noopener">Читать отзывы на Яндекс Картах</a></div>${reviews.map((r) => `<blockquote><p>${esc(r.text)}</p><cite>${esc(r.name)}</cite></blockquote>`).join("")}</div></section>${contactBlock()}${finalCta()}`;
}
function calculator() {
  return `<section class="section section-light" id="calculator"><div class="container calculator-layout"><div><p class="eyebrow">ВАШ ЛИЧНЫЙ КОМПЛЕКС</p><h2>Посчитаем уход?</h2><p class="section-description">Выберите класс автомобиля и нужные услуги. Получите ориентир перед записью.</p><label class="field">Класс автомобиля<select id="calc-class">${carClasses.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label><p class="fine-print">Расчёт предварительный. Итог подтвердим после осмотра. Стоимость зависит от класса и состояния автомобиля.</p></div><div class="calculator-panel"><fieldset><legend>Что нужно вашему автомобилю?</legend><div class="calc-options">${services.map((s) => `<label class="calc-option"><input type="checkbox" name="calc-service" value="${s.id}"><span>${s.name}</span><strong data-calc-price="${s.id}">от ${formatPrice(s.prices.sedan)}</strong></label>`).join("")}</div></fieldset><div class="calculator-total"><span>Ориентировочная стоимость<small data-calc-summary>Выберите услуги для расчёта</small></span><output id="calc-total" aria-live="polite">0 ₽</output></div><button class="button button-red" id="calc-book">${icon("calendar")}Записаться на услугу</button><p class="fine-print" data-calc-note>При выборе нескольких услуг согласуем их сочетание и время по телефону.</p></div></div></section>`;
}
function servicesPage() {
  return `${pageHead("Услуги и цены", "Чистота — начало.<br><em>Совершенство — в деталях.</em>", "Мойка, восстановление и защита. Подберём уход под ваш автомобиль и ваше время.")}<section class="section section-tight"><div class="container"><div class="services-toolbar"><div class="tabs" role="group" aria-label="Категория услуг"><button class="tab active" data-service-filter="all" aria-pressed="true">Все услуги</button><button class="tab" data-service-filter="wash" aria-pressed="false">Мойка</button><button class="tab" data-service-filter="detailing" aria-pressed="false">Детейлинг</button></div><label class="class-select">Ваш автомобиль<select id="price-class">${carClasses.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label></div><p class="fine-print">Цена «от» и время — ориентир. Цены по классам авто приведены как примеры; точную стоимость подтвердим до начала работ.</p><div class="service-grid full-services">${services.map((s) => serviceCard(s, true)).join("")}</div></div></section>${calculator()}${gift()}${finalCta()}`;
}
function offersPage() {
  return `${pageHead("Акции и бонусы", "Больше заботы.<br><em>Приятнее условия.</em>", "Скидки, спецпредложения, бонусы и подарки — уточните, что доступно для вашего визита.")}<section class="section section-tight"><div class="container"><div class="notice">${icon("spark")}<p>Ниже — примеры предложений. Действующие акции, размер скидки и сроки подтвердит администратор по телефону.</p></div><div class="promotions-grid">${promotions.map((p, i) => `<article class="promotion-card ${i === 0 ? "promotion-featured" : ""}"><span class="promotion-icon">${icon(i === 2 ? "gift" : i === 1 ? "drop" : "spark")}</span><span class="eyebrow">${esc(p.label)}</span><h2>${esc(p.title)}</h2><p>${esc(p.description)}</p><div class="promotion-terms"><strong>Условия</strong><p>${esc(p.conditions)}</p><span>${icon("clock")}${esc(p.period)}</span></div>${i === 2 ? '<button class="button button-outline" data-certificate>Заказать сертификат</button>' : book("Уточнить предложение", "", "button button-outline")}</article>`).join("")}</div></div></section>${gift()}${finalCta()}`;
}
function galleryPage() {
  return `${pageHead("Галерея", "Блеск говорит<br><em>сам за себя.</em>", "Кузов, салон и защитные покрытия. Рассмотрите детали ухода.")}<section class="section section-tight"><div class="container"><div class="notice">${icon("spark")}<p>Здесь — реальные стоковые фотографии, подобранные по настроению Special Wash. Они знакомят с эстетикой ухода; собственные работы студии покажем после фотосъёмки.</p></div><div class="tabs gallery-tabs" role="group" aria-label="Фильтр галереи">${[
    ["all", "Все"],
    ["wash", "Мойка"],
    ["polish", "Полировка"],
    ["interior", "Химчистка"],
    ["film", "Плёнка"],
  ]
    .map(
      ([id, title], i) =>
        `<button class="tab ${i === 0 ? "active" : ""}" data-gallery-filter="${id}" aria-pressed="${i === 0}">${title}</button>`,
    )
    .join(
      "",
    )}</div><div class="gallery-grid">${gallery.map((item) => `<article class="gallery-item" data-gallery-category="${item.category}">${item.before && item.after ? comparison(item) : photoCard(item)}<div class="gallery-caption"><h2>${item.title}</h2><span>Стоковое фото</span></div></article>`).join("")}</div><p class="fine-print">Нажмите на фото, чтобы рассмотреть детали. В полном размере можно переключаться клавишами влево и вправо.</p></div></section>${finalCta()}`;
}
function faqPage() {
  return `${pageHead("Вопросы и ответы", "Всё, что хочется<br><em>узнать до визита.</em>", "От первой мойки до защитной плёнки. Отвечаем просто и по делу.")}<section class="section section-tight"><div class="container faq-layout"><div class="faq-list">${faq.map((f, i) => `<details class="faq-item" ${i === 0 ? "open" : ""}><summary>${esc(f.question)}<span aria-hidden="true">+</span></summary><p>${esc(f.answer)}</p></details>`).join("")}</div><aside class="faq-aside">${icon("phone")}<h2>Лучше обсудить<br>лично?</h2><p>Расскажите об автомобиле — поможем выбрать услугу.</p><a href="tel:${b.phoneRaw}" class="contact-phone">${b.phone}</a>${book()}</aside></div></section>${finalCta()}`;
}
function privacyPage() {
  return `${pageHead("Конфиденциальность", "Бережно относимся<br><em>и к вашим данным.</em>", "Политика обработки персональных данных посетителей сайта Special Wash Detailing.")}<section class="section section-tight"><article class="container legal-content"><h2>Кто обрабатывает данные</h2><p>Обращения на сайте получает администрация Special Wash Detailing: ${esc(b.address)}. Контакт по вопросам обработки данных: <a href="tel:${b.phoneRaw}">${b.phone}</a>. Реквизиты юридического лица или индивидуального предпринимателя предоставляются администратором по запросу.</p><h2>Какие данные нужны</h2><p>В форме записи: имя, телефон, услуга, класс автомобиля, дата и время, комментарий и, для выездной мойки, адрес. В форме сертификата: имя и телефон заказчика, имя получателя, выбранная сумма или услуга. Не сообщайте в комментариях платёжные данные и другую информацию, которая не нужна для обращения.</p><h2>Для чего мы их используем</h2><p>Для ответа на ваше обращение, согласования записи, выезда или сертификата. Правовое основание — ваше согласие, которое вы даёте отдельной отметкой перед отправкой. Данные не используются для рекламной рассылки без отдельного согласия.</p><h2>Передача и хранение</h2><p>В зависимости от настроек сервера обращение передаётся администратору через Telegram или электронную почту. Эти сервисы обрабатывают информацию по собственным условиям, в том числе с использованием своей инфраструктуры. Вы можете выбрать телефонный звонок вместо формы. Доступ к данным ограничивается сотрудниками, обрабатывающими обращение. Администрация удаляет обращения после выполнения цели обработки, как правило в течение 30 дней после оказания услуги или отмены обращения, если закон не требует более длительного хранения.</p><h2>Cookie и внешняя карта</h2><p>Сайт сохраняет выбор cookie в локальном хранилище браузера. Аналитические и рекламные cookie не используются. Карта Яндекса загружается только после нажатия «Показать карту»: при этом Яндекс получает технические данные вашего браузера и может использовать свои cookie. Изменить локальные настройки можно кнопкой внизу сайта.</p><h2>Ваши права</h2><p>Вы можете запросить сведения об обработке, исправить данные, потребовать их удаления или отозвать согласие, связавшись с администратором по телефону. Отзыв не влияет на законность обработки, выполненной ранее. При отзыве согласия до обработки обращения запись через форму может быть отменена.</p><h2>Безопасность</h2><p>Сайт не принимает оплату и не запрашивает реквизиты банковских карт. Для работы по сети используется защищённое соединение сервера. Необходимые организационные меры, сроки удаления и настройки сервисов передачи обращений обеспечивает администрация.</p><p class="fine-print">Редакция от 1 декабря 2026 года.</p></article></section>`;
}
const serviceOptions = () =>
  services.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
const identityFields = () =>
  `<div class="form-row"><label class="field">Ваше имя<input name="name" autocomplete="name" placeholder="Как к вам обращаться" minlength="2" maxlength="80" required><small data-error="name"></small></label><label class="field">Телефон<input name="phone" type="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="24" required><small data-error="phone"></small></label></div>`;
const consent = () =>
  `<label class="consent"><input type="checkbox" name="consent" required><span>Я согласен на обработку персональных данных и передачу через Telegram или электронную почту для ответа на обращение в соответствии с <a href="privacy.html" target="_blank">политикой конфиденциальности</a>.</span></label><small class="field-error" data-error="consent"></small><div class="honeypot" hidden aria-hidden="true"><label>Сайт<input name="website" tabindex="-1" autocomplete="off"></label></div><p class="form-status" role="status" aria-live="polite"></p>`;
function dialogs() {
  return `<dialog id="booking-dialog" class="form-dialog"><div class="booking-shell"><aside class="booking-story"><div class="booking-story-brand">SPECIAL WASH<small>D E T A I L I N G</small></div><div class="booking-story-copy"><span class="eyebrow">ВНИМАНИЕ К ВАШЕМУ АВТО</span><h3>Хороший уход<br>начинается<br>с записи.</h3><p>Одна зона. Один автомобиль.<br>Всё внимание — деталям.</p></div><div class="booking-story-footer">Шаховская · Рижское ш., 18<br>Ежедневно, 10:00–20:00</div></aside><div class="booking-main"><div class="dialog-header"><div><p class="eyebrow">ЖДЁМ ВАС В SPECIAL WASH</p><h2>Запишемся на уход?</h2></div><button class="icon-button" data-close aria-label="Закрыть форму">${icon("close")}</button></div><p class="dialog-description">Выберите услугу и удобное время — мы свяжемся с вами для подтверждения.</p><form id="booking-form" novalidate><div class="booking-group-heading">Услуга и автомобиль</div><label class="field">Услуга<select name="serviceId">${serviceOptions()}</select><small data-error="serviceId"></small></label><label class="field">Класс автомобиля<select name="carClass">${carClasses.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></label><div class="booking-group-heading">Когда вам удобно</div><div class="form-row booking-schedule"><label class="field">Дата<input type="date" name="date" required><small data-error="date"></small></label><label class="field">Время по Москве<select name="time" required><option value="">Выберите дату</option></select><small data-error="time"></small></label></div><p class="slot-note" id="slot-note">Работаем ежедневно с 10:00 до 20:00.</p><label class="field" id="mobile-address-field" hidden>Адрес выездной мойки<input name="address" placeholder="Населённый пункт, улица, дом" maxlength="300"><small data-error="address"></small></label><div class="booking-group-heading">Как с вами связаться</div>${identityFields()}<label class="field"><span class="field-caption">Комментарий <span class="optional">необязательно</span></span><textarea name="comment" rows="2" placeholder="Марка авто, пожелания или вопрос" maxlength="1000"></textarea><small data-error="comment"></small></label><div class="form-estimate"><span>Ориентировочно</span><strong id="booking-price"></strong><span id="booking-duration"></span></div>${consent()}<button type="submit" class="button button-red button-full">Отправить заявку</button><p class="fine-print">Стоимость уточняется до начала работ. Отправка формы не является подтверждением записи.</p></form></div></div></dialog><dialog id="certificate-dialog" class="form-dialog"><div class="dialog-header"><div><p class="eyebrow">ПОДАРОК, КОТОРЫЙ ЗАПОМНЯТ</p><h2>Подарочный сертификат.</h2></div><button class="icon-button" data-close aria-label="Закрыть форму">${icon("close")}</button></div><form id="certificate-form" novalidate><label class="field">Вариант сертификата<select name="certificateMode"><option value="amount">На сумму</option><option value="service">На услугу</option></select></label><label class="field" id="certificate-amount-field">Сумма, ₽<input type="number" name="amount" value="3000" min="1000" step="1" max="1000000"><small data-error="amount"></small></label><label class="field" id="certificate-service-field" hidden>Услуга<select name="serviceId">${serviceOptions()}</select><small data-error="serviceId"></small></label><label class="field">Имя получателя<input name="recipient" placeholder="Для кого подарок" maxlength="80"><small data-error="recipient"></small></label>${identityFields()}<label class="field"><span class="field-caption">Пожелания <span class="optional">необязательно</span></span><textarea name="comment" rows="2" maxlength="1000"></textarea><small data-error="comment"></small></label>${consent()}<button class="button button-red button-full" type="submit">Заказать сертификат</button><p class="fine-print">Администратор согласует оформление, оплату и срок действия. Оплата на сайте не производится.</p></form></dialog><dialog id="contact-dialog" class="form-dialog compact-dialog"><div class="dialog-header"><h2>Всегда на связи.</h2><button class="icon-button" data-close aria-label="Закрыть">${icon("close")}</button></div><p>Позвоните или напишите в WhatsApp. Контакт Telegram можно уточнить по телефону.</p><a class="button button-red button-full" href="tel:${b.phoneRaw}">${icon("phone")}${b.phone}</a><a class="button button-outline button-full" href="${b.whatsappUrl}" target="_blank" rel="noopener">Написать в WhatsApp</a></dialog><div class="cookie-banner" id="cookie-banner" hidden><div><strong>Только нужные cookie.</strong><p>Сохраняем ваш выбор. Внешняя карта загружается по нажатию. <a href="privacy.html">Подробнее</a></p></div><div class="cookie-actions"><button class="button button-small button-outline" data-cookie="essential">Только необходимые</button><button class="button button-small button-red" data-cookie="accepted">Понятно</button></div></div><div class="mobile-contact-bar"><a href="tel:${b.phoneRaw}" aria-label="Позвонить">${icon("phone")}</a><button data-telegram aria-label="Мессенджеры">${icon("spark")}</button>${book("Записаться")}</div>`;
}
const pages = {
  "index.html": {
    title: "Автомойка и детейлинг в Шаховской — Special Wash Detailing",
    description:
      "Бережная мойка от 800 ₽, химчистка салона, полировка авто и антигравийная плёнка в Шаховской. Рижское ш., 18. Ежедневно 10:00–20:00. Запись без очередей.",
    render: home,
  },
  "services.html": {
    title: "Услуги и цены — автомойка и детейлинг Шаховская | Special Wash",
    description:
      "Бесконтактная и ручная мойка, химчистка салона, полировка кузова и защитная плёнка. Цены по классу авто, состав услуг и калькулятор Special Wash.",
    render: servicesPage,
  },
  "offers.html": {
    title: "Акции, бонусы и подарочные сертификаты | Special Wash Шаховская",
    description:
      "Предложения Special Wash Detailing: комплексный уход, сезонные услуги и подарочные сертификаты. Уточните действующие скидки и бонусы.",
    render: offersPage,
  },
  "gallery.html": {
    title: "Галерея ухода за автомобилем | Special Wash Шаховская",
    description:
      "Автомойка, полировка кузова, химчистка и защитная плёнка: фотоподборка направлений Special Wash Detailing в Шаховской.",
    render: galleryPage,
  },
  "contacts.html": {
    title: "Контакты автомойки Special Wash — Шаховская, Рижское ш., 18",
    description:
      "Special Wash Detailing: +7 (926) 955-20-30, Рижское ш., 18, Шаховская. Ежедневно с 10:00 до 20:00. Карта, парковка и запись.",
    render: () =>
      `${pageHead("Контакты", "Хороший уход<br><em>ближе, чем кажется.</em>", "Ждём вас в Шаховской. Запишитесь заранее — подготовим время только для вашего автомобиля.")}${contactBlock(true)}${finalCta()}`,
  },
  "faq.html": {
    title: "Вопросы о мойке, детейлинге и записи | Special Wash",
    description:
      "Сколько длится мойка, нужна ли запись, чем отличается бесконтактная мойка, как ухаживать за плёнкой и заказать подарочный сертификат.",
    render: faqPage,
  },
  "privacy.html": {
    title: "Политика конфиденциальности | Special Wash Detailing",
    description:
      "Обработка персональных данных при записи на мойку, заказе выездного ухода и подарочного сертификата Special Wash Detailing.",
    render: privacyPage,
  },
};
export const pageNames = Object.keys(pages);
export function renderPage(name) {
  const page = pages[name];
  const schema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "AutomotiveBusiness"],
    additionalType: "https://schema.org/AutoWash",
    name: b.name,
    telephone: b.phoneRaw,
    image: "/assets/logo.png",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Рижское ш., 18",
      addressLocality: "рабочий посёлок Шаховская",
      addressRegion: "Московская область",
      addressCountry: "RU",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "10:00",
      closes: "20:00",
    },
    paymentAccepted:
      "Наличные, банковский перевод, безналичный расчёт, банковские карты",
    priceRange: "от 800 ₽",
    hasMap: b.mapUrl,
  };
  return `<!doctype html>\n<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#101112"><title>${page.title}</title><meta name="description" content="${esc(page.description)}"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:site_name" content="Special Wash Detailing"><meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}"><meta property="og:image" content="/assets/logo.png"><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="styles.css?v=3"><link rel="stylesheet" href="theme.css?v=3"><link rel="stylesheet" href="booking-ui.css?v=3"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>${name === "faq.html" ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) })}</script>` : ""}<script type="module" src="js/app.js?v=5"></script></head><body data-page="${name}">${header(name)}<main id="main">${page.render()}</main>${footer()}${dialogs()}<noscript><div class="noscript">Для онлайн-записи включите JavaScript или позвоните <a href="tel:${b.phoneRaw}">${b.phone}</a>.</div></noscript></body></html>`;
}
