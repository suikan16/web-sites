import { company as c } from '../data.mjs';
import { html, icon, phone } from '../components.mjs';
export default function header() {
	return html`
		<div class="topbar">
			<div class="wrap topbar-inner">
				<span>${icon('pin')}Руза, ${c.address}</span>
				<span>
					Ежедневно ${c.hours}
					<span class="topbar-note">Без выходных</span>
				</span>
			</div>
		</div>
		<header class="header">
			<div class="wrap header-inner">
				<a class="brand" href="/" aria-label="Детейлинг-Сервис — на главную">
					<img src="/assets/logo.svg" alt="" width="64" height="44" />
					<span>
						ДЕТЕЙЛИНГ
						<span>СЕРВИС / РУЗА</span>
					</span>
				</a>
				<nav id="navigation" aria-label="Основная навигация">
					<a href="/#services">Услуги</a>
					<a href="/#approach">О нас</a>
					<a href="/#reviews">Отзывы</a>
					<a href="/#faq">Вопросы</a>
					<a href="/#contacts">Контакты</a>
				</nav>
				<a class="header-phone" href="tel:${c.tel}">${icon('phone')}${c.phone}</a>
				<button
					class="menu-toggle"
					aria-label="Меню"
					aria-expanded="false"
					aria-controls="navigation"
				>
					<span></span>
					<span></span>
				</button>
			</div>
		</header>
	`;
}
