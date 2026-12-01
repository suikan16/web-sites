import { company as c, services } from '../data.mjs';
import { html, phone, icon, label, photo, breadcrumbs } from '../components.mjs';
export function servicePage(s) {
	return html`
		<div class="wrap">${breadcrumbs([['Услуги', '/#services'], [s.name]])}</div>
		<section class="service-detail wrap">
			<div>
				${label(s.tag.toUpperCase())}
				<h1>
					${s.name}
					<br />
					<em>в Рузе.</em>
				</h1>
				<p class="lead">${s.intro}</p>
				<p>${s.description}</p>
				<a class="button" href="tel:${c.tel}">${icon('phone')}Обсудить стоимость</a>
				<p class="detail-price">Цена и сроки — после осмотра автомобиля.</p>
			</div>
			<figure>${photo(s.image, s.name, `service-photo--${s.slug}`)}</figure>
		</section>
		<section class="service-detail-bottom wrap">
			<div>
				<h2>
					Внимание
					<br />
					к
					<em>процессу.</em>
				</h2>
				<p>${s.note}</p>
			</div>
			<div class="detail-stages">
				${s.details
					.map(
						(item) => html`
							<div>
								${icon('check')}
								<span>${item}</span>
							</div>
						`,
					)
					.join('')}
			</div>
		</section>
		<section class="detail-cta wrap">
			<h2>
				Начнём с вашего
				<br />
				<em>автомобиля?</em>
			</h2>
			<div>
				${phone}
				<p>
					Руза, ${c.address}
					<br />
					Ежедневно ${c.hours}
				</p>
			</div>
		</section>
		<section class="section wrap">
			<div class="section-heading">
				<h2>
					Ещё
					<em>услуги.</em>
				</h2>
				<a class="text-link" href="/#services">Все направления ухода</a>
			</div>
			<div class="related-services">
				${services
					.filter((x) => x.slug !== s.slug)
					.map(
						(x) => html`
							<a href="/services/${x.slug}/">
								${x.name}
								<span aria-hidden="true">+</span>
							</a>
						`,
					)
					.join('')}
			</div>
		</section>
	`;
}
