import { html } from '../template.mjs';
import { serviceGroups, extras } from '../../public/content.js';
import { escape } from '../components.mjs';

function row(item) {
	return html`
		<li class="price-row">
			<div class="price-main">
				<span class="price-name">${escape(item.name)}</span>
				<span class="price-dots" aria-hidden="true"></span>
				<span class="price-value">${escape(item.price)}</span>
			</div>
			<div class="price-sub">
				<span>${escape(item.detail)}</span>
				<span class="price-duration">${escape(item.duration)}</span>
			</div>
			<a class="price-book" href="#booking" data-service="${escape(item.name)}">
				Записаться
				<span class="visually-hidden">: ${escape(item.name)}</span>
			</a>
		</li>
	`;
}

export function serviceSection() {
	return html`
		<section id="services" class="section services-section">
			<div class="container">
				<div class="section-heading">
					<div>
						<p class="eyebrow">Услуги и цены</p>
						<h2>
							Что нужно вашему телу
							<br />
							<em>именно сейчас?</em>
						</h2>
					</div>
					<p>
						Прозрачные цены без скрытых доплат. Не знаете, что выбрать — напишите, подскажу по
						вашему запросу.
					</p>
				</div>
				<div class="price-groups">
					${serviceGroups
						.map(
							(group, index) => html`
								<div class="price-group">
									<header>
										<span class="price-index">0${index + 1}</span>
										<h3>${escape(group.title)}</h3>
										<p>${escape(group.note)}</p>
									</header>
									<ul>
										${group.items.map(row).join('')}
									</ul>
								</div>
							`,
						)
						.join('')}
				</div>
				<div class="price-extra">
					<div>
						<span class="price-extra-label">+ ${escape(extras.duration)}</span>
						<strong>${escape(extras.name)}</strong>
						<p>${escape(extras.detail)}</p>
					</div>
					<span class="price-value">${escape(extras.price)}</span>
				</div>
				<p class="price-note">
					Цены указаны по онлайн-прайсу. Точную стоимость курса и комбинированного сеанса уточню при
					записи.
				</p>
			</div>
		</section>
	`;
}
