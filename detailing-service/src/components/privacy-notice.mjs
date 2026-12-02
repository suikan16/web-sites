import { html, icon } from '../components.mjs';
export default function privacyNotice() {
	return html`
		<aside class="cookie-notice" aria-label="Данные в браузере" hidden>
			<div class="cookie-glow" aria-hidden="true"></div>
			<div class="cookie-head">
				<span class="cookie-mark">${icon('cookie')}</span>
				<div>
					<strong>Только необходимое</strong>
					<span class="cookie-badges">
						<span>Без рекламы</span>
						<span>Без аналитики</span>
					</span>
				</div>
			</div>
			<p>
				Сайт не следит за вами. В браузере сохраним только одну отметку о том, что вы закрыли это
				уведомление.
			</p>
			<div class="cookie-actions">
				<button class="cookie-accept" data-cookie-close>Понятно</button>
				<a class="cookie-more" href="/cookies/">Подробнее${icon('arrow')}</a>
			</div>
		</aside>
	`;
}
