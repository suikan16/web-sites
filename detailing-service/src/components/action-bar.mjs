import { company as c } from '../data.mjs';
import { html, external, icon } from '../components.mjs';

// Нижняя панель быстрых действий: видна только на телефоне.
export default function actionBar() {
	const chat = c.whatsapp
		? html`
				<a class="action-bar-ghost" href="https://wa.me/${c.whatsapp}" ${external}>
					${icon('message')}WhatsApp
				</a>
			`
		: c.telegram
			? html`
					<a class="action-bar-ghost" href="https://t.me/${c.telegram}" ${external}>
						${icon('message')}Telegram
					</a>
				`
			: html`
					<a class="action-bar-ghost" href="${c.route}" ${external}>${icon('pin')}Маршрут</a>
				`;
	return html`
		<nav class="action-bar" aria-label="Быстрая связь">
			<a class="action-bar-call" href="tel:${c.tel}">${icon('phone')}Позвонить</a>
			${chat}
		</nav>
	`;
}
