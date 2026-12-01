import { company as c } from '../data.mjs';
import { html, icon, phone } from '../components.mjs';
export default function privacyNotice() {
	return html`
		<aside class="cookie-notice" aria-label="Данные в браузере" hidden>
			<div class="cookie-mark">${icon('shield')}</div>
			<div>
				<strong>Только необходимое</strong>
				<p>
					Без рекламных cookie и аналитики. Запомним только закрытие этого уведомления в вашем
					браузере.
					<a href="/cookies/">Подробнее</a>
				</p>
			</div>
			<button data-cookie-close aria-label="Закрыть уведомление о данных">${icon('close')}</button>
		</aside>
	`;
}
