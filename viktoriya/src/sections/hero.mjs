import { html } from '../template.mjs';
import { contact } from '../../public/content.js';
import { icon } from '../components.mjs';

export function hero() {
	return html`
		<section class="hero" aria-labelledby="hero-title">
			<div class="container hero-inner">
				<div class="hero-content">
					<p class="eyebrow">Частный кабинет массажа · ${contact.city}</p>
					<h1 id="hero-title">
						Время для себя.
						<br />
						<em>Забота для тела.</em>
					</h1>
					<p class="hero-description">
						Классический, расслабляющий, лимфодренажный и балийский массаж в уютном кабинете. Сеанс
						от 1 300 ₽ — без спешки и только для вас.
					</p>
					<div class="hero-actions">
						<a class="button button-gold" href="#booking">Записаться ${icon('arrow')}</a>
						<a class="hero-secondary" href="#services">Услуги и цены →</a>
					</div>
				</div>
				<figure class="hero-visual">
					<img
						class="hero-image"
						src="./assets/hero.jpg"
						alt="Расслабляющий массаж плеч и спины"
						width="1672"
						height="941"
						fetchpriority="high"
					/>
					<a
						class="hero-badge"
						href="${contact.maps}"
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Рейтинг ${contact.rating} на Яндекс Картах"
					>
						<strong>${contact.rating}</strong>
						<span>
							<span class="stars" aria-hidden="true">★★★★★</span>
							Яндекс Карты
						</span>
					</a>
				</figure>
			</div>
		</section>
		<div class="container facts" role="list">
			<a
				class="fact"
				role="listitem"
				href="${contact.maps}"
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Рейтинг ${contact.rating} на Яндекс Картах, ${contact.ratingCount}"
			>
				<strong>${contact.rating}</strong>
				<span>
					<span class="stars" aria-hidden="true">★★★★★</span>
					Яндекс Карты · ${contact.ratingCount}
				</span>
			</a>
			<div class="fact" role="listitem">
				<strong>${contact.clients}</strong>
				<span>
					клиентов доверили
					<br />
					своё тело
				</span>
			</div>
			<div class="fact" role="listitem">
				<strong>${contact.dikidiRating}</strong>
				<span>
					средняя оценка
					<br />
					на DIKIDI
				</span>
			</div>
			<div class="fact" role="listitem">
				<strong>9–21</strong>
				<span>
					часы приёма,
					<br />
					по записи
				</span>
			</div>
		</div>
	`;
}
