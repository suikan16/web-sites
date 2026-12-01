import { company as c } from './data.mjs';
export const html = (strings, ...values) =>
	strings.reduce((out, part, index) => out + part + (values[index] ?? ''), '');
export const esc = (value) =>
	String(value).replace(
		/[&<>"']/g,
		(ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
	);
export const external = 'target="_blank" rel="noopener noreferrer"';
export const phone = html`
	<a href="tel:${c.tel}">${c.phone}</a>
`;
export const icon = (name) => html`
	<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#${name}"></use></svg>
`;
export const label = (text) => html`
	<div class="eyebrow">
		<span></span>
		${text}
	</div>
`;
export const photo = (name, alt, cls = '') => html`
	<img
		class="${cls}"
		src="/assets/${name}"
		alt="${alt}"
		loading="lazy"
		decoding="async"
		width="1200"
		height="800"
	/>
`;
export const yandex = html`
	<span class="yandex-icon" aria-hidden="true">Я</span>
`;

function counted(number, forms) {
	const form = new Intl.PluralRules('ru').select(number);
	return `${number} ${forms[form] || forms.many}`;
}

export const ratingCounts = (separator = ' · ') =>
	[
		counted(c.ratingsCount, { one: 'оценка', few: 'оценки', many: 'оценок' }),
		counted(c.reviewsCount, { one: 'отзыв', few: 'отзыва', many: 'отзывов' }),
	].join(separator);

export const rating = (compact = false) => html`
	<a
		class="rating ${compact ? 'rating-compact' : ''}"
		href="${c.reviews}"
		${external}
		aria-label="Рейтинг ${c.rating} из 5 в Яндекс Картах, ${ratingCounts(', ')}"
	>
		<span class="rating-score">${c.rating}</span>
		<span class="rating-info">
			<span class="stars" aria-hidden="true">★★★★★</span>
			<span>${ratingCounts()}</span>
		</span>
		<span class="rating-source">
			${yandex}
			<span>
				Яндекс
				<br />
				Карты
			</span>
		</span>
	</a>
`;

export function breadcrumbs(items) {
	return html`
		<nav class="breadcrumbs" aria-label="Хлебные крошки">
			<a href="/">Главная</a>
			${items
				.map(
					([name, url]) => html`
						<span aria-hidden="true">/</span>
						${
							url
								? html`
										<a href="${url}">${name}</a>
									`
								: html`
										<span aria-current="page">${name}</span>
									`
						}
					`,
				)
				.join('')}
		</nav>
	`;
}
