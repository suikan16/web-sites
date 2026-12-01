import { company } from '../data.mjs';
import { html, photo } from '../components.mjs';

export default function aboutSection() {
	return html`
		<section class="approach-section" id="approach">
			<div class="wrap approach-grid">
				<div class="approach-photos reveal">
					<div class="approach-main">
						${photo('care.jpg', 'Бережный уход за покрытием автомобиля')}
					</div>
					<div class="approach-round">${photo('interior.jpg', 'Детали кожаного салона')}</div>
				</div>
				<div class="approach-copy reveal">
					<p class="section-kicker">Детейлинг-Сервис / Руза</p>
					<h2>
						К машине —
						<br />
						с вниманием.
						<br />
						<em>К вам — тоже.</em>
					</h2>
					<p>
						Неважно, хотите ли вы вернуть блеск кузову, освежить салон или изменить цвет. Хороший
						уход начинается с понимания вашей задачи.
					</p>
					<p>
						Осмотрим автомобиль, подберём подходящие услуги и заранее обсудим объём, материалы,
						сроки и стоимость работ.
					</p>
					<a class="text-link" href="tel:${company.tel}">Обсудить ваш автомобиль</a>
				</div>
			</div>
		</section>
	`;
}
