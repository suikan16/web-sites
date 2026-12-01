import { company } from '../data.mjs';
import { html } from '../components.mjs';

export default function footer() {
	return html`
		<footer class="footer">
			<div class="wrap">
				<div class="footer-layout">
					<div class="footer-pitch">
						<a class="brand" href="/">
							<img src="/assets/logo.svg" alt="Знак DS" width="64" height="44" />
							<span>
								ДЕТЕЙЛИНГ
								<span>СЕРВИС / РУЗА</span>
							</span>
						</a>
						<h2>
							Время увидеть
							<br />
							свою машину
							<br />
							<em>по-новому.</em>
						</h2>
						<a class="button" href="tel:${company.tel}">Обсудить уход</a>
					</div>
					<nav class="footer-navigation" aria-label="Навигация в подвале">
						<span>Навигация</span>
						<a href="/#services">Услуги</a>
						<a href="/#approach">О студии</a>
						<a href="/#reviews">Отзывы</a>
						<a href="/#faq">Вопросы</a>
						<a href="/#contacts">Контакты</a>
					</nav>
					<div class="footer-links">
						<span>Информация</span>
						<a href="/privacy/">Конфиденциальность</a>
						<a href="/cookies/">Cookie и данные</a>
						<a href="/terms/">Правовая информация</a>
						<a href="/requisites/">Реквизиты</a>
						<button data-cookie-open>Настройки данных</button>
					</div>
				</div>
				<div class="footer-bottom">
					<span>© ${new Date().getUTCFullYear()} Детейлинг-Сервис</span>
					<span>Стоимость и состав работ согласуются до их начала.</span>
					<a href="#main">Наверх</a>
				</div>
			</div>
		</footer>
	`;
}
