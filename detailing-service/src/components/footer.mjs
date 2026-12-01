import { company as c } from '../data.mjs';
import { html, icon, phone } from '../components.mjs';
export default function footer() {
	return html`
		<footer class="footer">
			<div class="wrap">
				<div class="footer-top">
					<a class="brand" href="/">
						<img src="/assets/logo.svg" alt="Знак DS" width="80" height="55" />
						<span>
							ДЕТЕЙЛИНГ
							<span>СЕРВИС / РУЗА</span>
						</span>
					</a>
					<p>
						Ваш автомобиль.
						<br />
						Наше внимание к деталям.
					</p>
					<div>
						${phone}
						<span>Ежедневно ${c.hours}</span>
					</div>
				</div>
				<div class="footer-links">
					<a href="/privacy/">Конфиденциальность</a>
					<a href="/cookies/">Cookie и данные</a>
					<a href="/terms/">Правовая информация</a>
					<a href="/requisites/">Реквизиты</a>
					<button data-cookie-open>Настройки данных</button>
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
