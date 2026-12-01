import { company as c } from '../data.mjs';
import { html, icon, label, rating } from '../components.mjs';

export default function heroSection() {
	return html`
		<section class="hero">
			<div class="wrap hero-inner">
				<div class="hero-copy">
					${label('ДЕТЕЙЛИНГ В РУЗЕ')}
					<h1>
						<span class="visually-hidden">Детейлинг в Рузе.</span>
						Красота
						<br />
						в
						<em>деталях.</em>
					</h1>
					<p class="hero-description">
						Уход за автомобилем, который хочется
						<br class="desktop-break" />
						рассматривать. И приятно чувствовать.
					</p>
					<div class="hero-actions">
						<a class="button" href="/#services">Подобрать уход</a>
						<a class="text-link" href="tel:${c.tel}">Обсудить по телефону</a>
					</div>
					<div class="hero-meta">
						<span>${icon('pin')}Волоколамское ш., 9А</span>
						<span data-business-status>Ежедневно 10:00–18:00</span>
					</div>
				</div>
				<div class="hero-visual">
					<img
						src="/assets/porsche.jpg"
						alt="Синий спортивный автомобиль: выразительный цвет и ухоженный кузов"
						width="1800"
						height="2250"
						fetchpriority="high"
					/>
					<div class="hero-rating">${rating(true)}</div>
				</div>
			</div>
		</section>
	`;
}
