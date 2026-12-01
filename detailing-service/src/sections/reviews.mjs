import { company as c } from '../data.mjs';
import { html, external, label, rating } from '../components.mjs';

export default function reviewsSection() {
	return html`
		<section class="reviews-section wrap reveal" id="reviews">
			<div>
				${label('ОБРАТНАЯ СВЯЗЬ')}
				<h2>
					Впечатления —
					<br />
					<em>в Яндекс Картах.</em>
				</h2>
				<p>
					Настоящие отзывы и фотографии посетителей
					<br />
					в карточке нашей компании.
				</p>
			</div>
			<div class="review-panel">
				${rating()}
				<a class="button button-dark" href="${c.reviews}" ${external}>Читать отзывы на Яндексе</a>
				<small>Данные Яндекс Карт на ${c.ratingChecked}. Рейтинг может меняться.</small>
			</div>
		</section>
	`;
}
