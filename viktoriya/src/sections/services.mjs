import { html } from '../template.mjs';
import { services } from '../../public/content.js';
import { icon, escape } from '../components.mjs';

export function serviceSection() {
	return html`
		<section id="services" class="section services-section">
			<div class="container">
				<div class="section-heading">
					<div>
						<p class="eyebrow">Найти свой массаж</p>
						<h2>
							Что нужно вашему телу
							<br />
							<em>именно сейчас?</em>
						</h2>
					</div>
					<p>
						От мягкого расслабления до глубокой проработки.
						<br />
						Подберём подходящий формат вместе.
						<br />
						<span class="muted">Стоимость и длительность уточняйте при записи.</span>
					</p>
				</div>
				<div class="service-layout">
					<div class="service-visual">
						<img
							src="./assets/card-4.jpg"
							alt="Виктория проводит массаж спины"
							width="705"
							height="1025"
							loading="lazy"
						/>
						<div class="service-image-caption">
							У каждого тела — свой ритм.
							<br />
							У каждого сеанса — своё внимание.
						</div>
					</div>
					<div class="service-list">
						${services
							.map(
								(service, index) => html`
									<details class="service" ${index === 0 ? 'open' : ''}>
										<summary>
											<span>
												<small>${escape(service.tag)}</small>
												<span class="service-name">${escape(service.name)}</span>
											</span>
											${icon('plus')}
										</summary>
										<div class="service-description">
											<p>${escape(service.description)}</p>
											<a class="text-link" href="#booking" data-service="${escape(service.name)}">
												Записаться на этот массаж
											</a>
										</div>
									</details>
								`,
							)
							.join('\n')}
					</div>
				</div>
				<div class="service-help">
					<span>Не знаете, что выбрать?</span>
					<p>Расскажите о пожеланиях — помогу определиться.</p>
					<a class="text-link" href="#booking" data-service="Помогите выбрать">
						Обсудить с Викторией
					</a>
				</div>
			</div>
		</section>
	`;
}
