import { company } from '../data.mjs';
import { html, icon } from '../components.mjs';

export default function header() {
	return html`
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
					<a href="/#approach">О студии</a>
					<a href="/#reviews">Отзывы</a>
					<a href="/#faq">Вопросы</a>
					<a href="/#contacts">Контакты</a>
				</nav>
				<a class="header-phone" href="tel:${company.tel}">${icon('phone')}${company.phone}</a>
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
