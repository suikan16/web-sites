import { company } from '../data.mjs';
import { html, icon } from '../components.mjs';

export default function heroSection() {
	return html`
		<section class="hero">
			<div class="hero-scene">
				<img
					class="hero-photo"
					src="/assets/hero-red.jpg"
					srcset="/assets/hero-red-900.jpg 900w, /assets/hero-red.jpg 1800w"
					sizes="100vw"
					alt="Красный спортивный автомобиль в тёмном гараже"
					width="1800"
					height="3200"
					fetchpriority="high"
				/>
				<span class="hero-word" aria-hidden="true">ДЕТЕЙЛИНГ</span>
				<div class="hero-location">${icon('pin')}Руза · ${company.address}</div>
				<div class="wrap hero-content">
					<div class="hero-copy">
						<h1>
							<span class="visually-hidden">Детейлинг в Рузе.</span>
							Внимание,
							<br />
							которое
							<em>видно.</em>
						</h1>
						<div class="hero-actions">
							<p>
								Блеск кузова. Свежесть салона.
								<br />
								Новый характер вашего автомобиля.
							</p>
							<a class="button" href="/#services">Выбрать услугу</a>
						</div>
					</div>
					<div class="hero-facts">
						<div>
							<strong>6</strong>
							<span>направлений ухода</span>
						</div>
						<div>
							<strong>10–18</strong>
							<span>ежедневно, без выходных</span>
						</div>
						<a href="${company.reviews}" target="_blank" rel="noopener noreferrer">
							<strong>${company.rating}</strong>
							<span>рейтинг в Яндекс Картах</span>
						</a>
					</div>
				</div>
			</div>
			<div class="wrap hero-bottomline">
				<span data-business-status>Ежедневно ${company.hours}</span>
				<a href="tel:${company.tel}">${company.phone}</a>
			</div>
		</section>
	`;
}
