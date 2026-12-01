import { company, services } from '../data.mjs';
import { html, photo } from '../components.mjs';

export default function servicesSection() {
	return html`
		<section class="section wrap services-section" id="services">
			<div class="services-intro reveal">
				<p class="section-kicker">Услуги студии</p>
				<h2>
					Уход,
					<br />
					который подходит
					<br />
					<em>вашей машине.</em>
				</h2>
				<p>От чистоты салона до нового цвета кузова. Выберите задачу — мы поможем найти решение.</p>
				<a class="button" href="tel:${company.tel}">Обсудить уход</a>
			</div>
			<div class="service-list reveal">
				${services
					.map(
						(service, index) => html`
							<details class="service-item" name="studio-services" ${index === 0 ? 'open' : ''}>
								<summary>
									<h3>${service.name}</h3>
									<span class="service-plus" aria-hidden="true"></span>
								</summary>
								<div class="service-content">
									<div class="service-image">
										${photo(service.image, service.name, `service-photo--${service.slug}`)}
									</div>
									<div class="service-description">
										<p>${service.description}</p>
										<a class="text-link" href="/services/${service.slug}/">Подробнее об услуге</a>
									</div>
								</div>
							</details>
						`,
					)
					.join('')}
				<p class="service-foot">Стоимость и сроки согласуем после осмотра, до начала работ.</p>
			</div>
		</section>
	`;
}
