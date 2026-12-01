import { company as c } from '../data.mjs';
import { html, external, phone, icon, label, photo } from '../components.mjs';

export default function contactsSection() {
	return html`
		<section class="contacts-section" id="contacts">
			<div class="wrap contact-grid">
				<div class="contact-copy">
					${label('ЖДЁМ ВАС В РУЗЕ')}
					<h2>
						Забота о машине.
						<br />
						<em>Рядом с вами.</em>
					</h2>
					<a class="contact-phone" href="tel:${c.tel}">${c.phone}</a>
					<div class="contact-details">
						<div>
							${icon('pin')}
							<span>
								<small>Наш адрес</small>
								Руза, Волоколамское ш., 9А
							</span>
						</div>
						<div>
							${icon('clock')}
							<span>
								<small>Время работы</small>
								10:00–18:00 · каждый день
							</span>
						</div>
					</div>
					<div class="contact-chips">
						<span>${icon('car')}Есть парковка</span>
					</div>
					<div class="contact-actions">
						<a class="button" href="${c.route}" ${external}>${icon('pin')}Построить маршрут</a>
						<a class="text-link" href="${c.map}" ${external}>Открыть Яндекс Карты</a>
					</div>
				</div>
				<div class="contact-visual">
					${photo('care.jpg', 'Деликатная обработка кузова автомобиля')}
					<div>
						<span>ДЕТЕЙЛИНГ-СЕРВИС</span>
						<strong>
							Хороший уход
							<br />
							видно сразу.
						</strong>
						<span>РУЗА / ВОЛОКОЛАМСКОЕ Ш., 9А</span>
					</div>
				</div>
			</div>
		</section>
	`;
}
