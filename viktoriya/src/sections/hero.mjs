import { html } from '../template.mjs';
import { contact } from '../../public/content.js';
import { icon } from '../components.mjs';

export function hero() {
	return html`
		<section class="hero" aria-labelledby="hero-title">
			<img
				class="hero-image"
				src="./assets/hero.jpg"
				alt="Расслабляющий массаж плеч и спины"
				width="1536"
				height="1024"
				fetchpriority="high"
			/>
			<div class="hero-shade"></div>
			<div class="container hero-content">
				<p class="eyebrow">Массаж · Электросталь</p>
				<h1 id="hero-title">
					Вернуться
					<br />
					к себе.
					<br />
					<em>Через заботу.</em>
				</h1>
				<p class="hero-description">
					Оставьте спешку за дверью.
					<br />
					Здесь есть время для вас и вашего тела.
				</p>
				<a class="button button-light" href="#booking">
					Выбрать время для себя ${icon('telegram')}
				</a>
				<a class="hero-secondary" href="#services">Познакомиться с видами массажа</a>
			</div>
			<span class="hero-caption">Тишина. Внимание. Прикосновение.</span>
		</section>
		<div class="container hero-meta">
			<span>${icon('pin')} ${contact.city}</span>
			<span class="meta-middle">Личный приём по предварительной записи</span>
			<a
				class="rating"
				href="${contact.maps}"
				target="_blank"
				rel="noopener noreferrer"
				aria-label="Рейтинг 4,9 на Яндекс Картах, данные на ${contact.ratingDate}"
			>
				<strong>${contact.rating}</strong>
				<span class="stars" aria-hidden="true">★★★★★</span>
				<span>на Яндекс Картах</span>
			</a>
		</div>
	`;
}
