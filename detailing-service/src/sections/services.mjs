import { company as c, services } from '../data.mjs';
import { html, label, photo } from '../components.mjs';

export default function servicesSection() {
	return html`
		<section class="section wrap" id="services">
			<div class="section-heading reveal">
				<div>
					${label('ПОДХОДЯЩИЙ УХОД')}
					<h2>
						Больше, чем
						<br />
						просто
						<em>чисто.</em>
					</h2>
				</div>
				<p>
					От свежести салона до защиты кузова.
					<br />
					Выберите, с чего начнётся преображение
					<br />
					вашего автомобиля.
				</p>
			</div>
			<div class="service-grid">
				${services
					.map(
						(s) => html`
							<a class="service-card reveal" href="/services/${s.slug}/">
								<div class="service-image">
									${photo(s.image, s.name, `service-photo--${s.slug}`)}
									<span>${s.tag}</span>
								</div>
								<div class="service-card-body">
									<div>
										<h3>${s.name}</h3>
										<p>${s.short}</p>
									</div>
									<span class="round-plus" aria-hidden="true">+</span>
								</div>
							</a>
						`,
					)
					.join('')}
			</div>
			<div class="service-foot">
				<span>Стоимость — после осмотра, до начала работ.</span>
				<a class="text-link" href="tel:${c.tel}">Помочь с выбором? Позвоните нам</a>
			</div>
		</section>
	`;
}
