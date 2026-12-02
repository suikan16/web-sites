import { html } from './template.mjs';
import { contact } from '../public/content.js';

export const escape = (value) =>
	String(value).replace(
		/[&<>"']/g,
		(character) =>
			({
				'&': '&amp;',
				'<': '&lt;',
				'>': '&gt;',
				'"': '&quot;',
				"'": '&#39;',
			})[character],
	);

export function icon(name, className = '') {
	const paths = {
		leaf: '<path d="M20 4c-9-1-16 3-16 10a6 6 0 0 0 6 6c7 0 11-7 10-16Z"/><path d="M4 20 15 9M9 15v-5m0 5h5"/>',
		hands:
			'<path d="m3 13 4-6a2 2 0 0 1 3 2l-2 4m13 0-4-6a2 2 0 0 0-3 2l2 4M3 13v5l5 4m13-9v5l-5 4M8 13l4 4 4-4M12 17v5"/>',
		clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
		pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
		telegram: '<path d="m3 11 18-7-4 17-6-5-4 3v-6l10-6-8 8"/>',
		plus: '<path d="M12 5v14M5 12h14"/>',
		arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
		phone:
			'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
		calendar: '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4m8-4v4"/>',
	};
	return html`
		<svg
			class="icon ${className}"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.3"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			${paths[name] || paths.leaf}
		</svg>
	`;
}

export function brand(home = './') {
	return html`
		<a class="brand" href="${home}" aria-label="Виктория — главная">
			<span>Виктория</span>
			<small>массаж · Электросталь</small>
		</a>
	`;
}

export function header(isHome) {
	const prefix = isHome ? '' : '../';
	return html`
		<header class="header">
			<div class="container header-inner">
				${brand(isHome ? './' : '../')}
				<button
					class="menu-toggle"
					aria-label="Открыть меню"
					aria-controls="navigation"
					aria-expanded="false"
				>
					<span></span>
					<span></span>
				</button>
				<nav id="navigation" aria-label="Основная навигация">
					<a href="${prefix}#about">Обо мне</a>
					<a href="${prefix}#services">Цены</a>
					<a href="${prefix}#reviews">Отзывы</a>
					<a href="${prefix}#gift">Сертификаты</a>
					<a href="${prefix}#contacts">Контакты</a>
					<a class="button button-small button-gold" href="${prefix}#booking">Записаться</a>
				</nav>
			</div>
		</header>
	`;
}

export function footer(isHome = true) {
	return html`
		<footer class="footer">
			<div class="container">
				<div class="footer-top">
					${brand(isHome ? './' : '../')}
					<p>
						Время для себя.
						<br />
						Забота, которую чувствуешь.
					</p>
					<div class="footer-social">
						<a href="https://t.me/${contact.telegram}" target="_blank" rel="noopener noreferrer">
							Telegram
						</a>
						<a href="${contact.vk}" target="_blank" rel="noopener noreferrer">ВКонтакте</a>
						<a href="${contact.dikidi}" target="_blank" rel="noopener noreferrer">DIKIDI</a>
						<a href="tel:${contact.phone}">${contact.phoneLabel}</a>
					</div>
				</div>
				<div class="footer-bottom">
					<span>© ${new Date().getFullYear()} Виктория · Электросталь</span>
					<a href="${isHome ? './info/' : './'}">Об использовании сайта</a>
					<span>Приём ${contact.hours} по записи</span>
				</div>
			</div>
		</footer>
	`;
}
