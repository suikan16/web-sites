import { company as c } from '../data.mjs';
import { html, phone, label, breadcrumbs } from '../components.mjs';
import { esc } from '../components.mjs';
import privacyContent from '../legal/privacy.mjs';
import cookiesContent from '../legal/cookies.mjs';
import termsContent from '../legal/terms.mjs';
const field = (value) => esc(value || '—');
export function requisites() {
	return html`
		<p>Контактная информация студии и сведения об исполнителе услуг.</p>
		<dl class="requisites">
			<dt>Коммерческое обозначение</dt>
			<dd>${c.name}</dd>
			<dt>Юридическое наименование / ИП</dt>
			<dd>${field(c.legalName)}</dd>
			<dt>ИНН</dt>
			<dd>${field(c.inn)}</dd>
			<dt>ОГРН / ОГРНИП</dt>
			<dd>${field(c.ogrn)}</dd>
			<dt>Юридический адрес</dt>
			<dd>${field(c.legalAddress)}</dd>
			<dt>Адрес студии</dt>
			<dd>Московская область, г. Руза, ${c.address}</dd>
			<dt>Телефон</dt>
			<dd>${phone}</dd>
			<dt>Email для обращений</dt>
			<dd>${field(c.privacyEmail)}</dd>
			<dt>Время работы</dt>
			<dd>Ежедневно ${c.hours}, без выходных</dd>
		</dl>
	`;
}
export const legal = {
	privacy: {
		title: 'Политика конфиденциальности',
		description:
			'Политика конфиденциальности сайта Детейлинг-Сервис: технические данные, локальное хранение настройки, права посетителей и контакты в Рузе.',
		body: privacyContent,
	},
	cookies: {
		title: 'Cookie и локальное хранение',
		description:
			'Какие данные сохраняет сайт Детейлинг-Сервис: без рекламы и аналитики, только настройка уведомления в браузере.',
		body: cookiesContent,
	},
	terms: {
		title: 'Правовая информация',
		description:
			'Информация об услугах Детейлинг-Сервис в Рузе, согласовании стоимости и правах потребителей.',
		body: termsContent,
	},
	requisites: {
		title: 'Реквизиты и контакты',
		description:
			'Детейлинг-Сервис в Рузе: Волоколамское ш., 9А, телефон +7 (915) 045-44-45, ежедневно 10:00–18:00. Сведения об исполнителе услуг.',
		body: requisites,
	},
};
export function legalPage(key) {
	const page = legal[key];
	return html`
		<div class="wrap">${breadcrumbs([[page.title]])}</div>
		<article class="legal-page wrap">
			${label('ДЕТЕЙЛИНГ-СЕРВИС')}
			<h1>${page.title}</h1>
			<div class="legal-body">${page.body()}</div>
			<a class="button button-outline" href="/">На главную</a>
		</article>
	`;
}
