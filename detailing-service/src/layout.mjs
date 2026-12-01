import privacyNotice from './components/privacy-notice.mjs';
import footer from './components/footer.mjs';
import header from './components/header.mjs';
import { company as c, services } from './data.mjs';
import { esc, html, icon } from './components.mjs';
export function layout(
	{
		title,
		description,
		path = '/',
		content,
		schema = [],
		image = 'porsche.jpg',
		kind = 'website',
		noindex = false,
	},
	domain = '',
) {
	const absolute = (suffix) => (domain ? domain + suffix : suffix);
	const business = {
		'@context': 'https://schema.org',
		'@type': 'AutomotiveBusiness',
		name: c.name,
		telephone: c.tel,
		address: {
			'@type': 'PostalAddress',
			streetAddress: c.address,
			addressLocality: c.city,
			addressRegion: 'Московская область',
			postalCode: '143103',
			addressCountry: 'RU',
		},
		areaServed: { '@type': 'City', name: 'Руза' },
		openingHoursSpecification: {
			'@type': 'OpeningHoursSpecification',
			dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
			opens: '10:00',
			closes: '18:00',
		},
		hasMap: c.map,
		sameAs: [c.map],
		hasOfferCatalog: {
			'@type': 'OfferCatalog',
			name: 'Услуги детейлинга',
			itemListElement: services.map((s) => ({
				'@type': 'OfferCatalog',
				name: s.name,
				url: absolute(`/services/${s.slug}/`),
			})),
		},
		...(domain
			? { '@id': domain + '/#business', url: domain + '/', image: domain + '/assets/porsche.jpg' }
			: {}),
	};
	const json = [business, ...schema]
		.map((x) => JSON.stringify(x).replace(/</g, '\\u003c'))
		.join('\n');
	return html`
		<!doctype html>
		<html lang="ru">
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<meta name="theme-color" content="#edf3f1" />
				<meta name="color-scheme" content="light" />
				<title>${esc(title)}</title>
				<meta name="description" content="${esc(description)}" />
				<meta
					name="robots"
					content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}"
				/>
				<meta name="format-detection" content="telephone=no" />
				<meta name="author" content="Детейлинг-Сервис" />
				<meta property="og:type" content="${kind}" />
				<meta property="og:locale" content="ru_RU" />
				<meta property="og:site_name" content="Детейлинг-Сервис" />
				<meta property="og:title" content="${esc(title)}" />
				<meta property="og:description" content="${esc(description)}" />
				<meta property="og:image" content="${absolute('/assets/og.jpg')}" />
				<meta property="og:image:width" content="1200" />
				<meta property="og:image:height" content="630" />
				<meta property="og:image:alt" content="Детейлинг-Сервис — уход за автомобилем в Рузе" />
				<meta name="twitter:card" content="summary_large_image" />
				<meta name="twitter:title" content="${esc(title)}" />
				<meta name="twitter:description" content="${esc(description)}" />
				<meta name="twitter:image" content="${absolute('/assets/og.jpg')}" />
				${
					domain
						? html`
								<link rel="canonical" href="${domain + path}" />
								<meta property="og:url" content="${domain + path}" />
							`
						: ''
				}
				<link rel="icon" type="image/svg+xml" href="/assets/logo.svg" />
				<link rel="preload" href="/assets/golos.ttf" as="font" type="font/ttf" crossorigin />
				<link rel="preload" href="/assets/unbounded.ttf" as="font" type="font/ttf" crossorigin />
				<link rel="stylesheet" href="/style.css" />
				<script type="module" src="/app.js"></script>
				${json
					.split('\n')
					.map(
						(s) => html`
							<script type="application/ld+json">
								${s}
							</script>
						`,
					)
					.join('')}
			</head>
			<body>
				<a class="skip-link" href="#main">Перейти к содержимому</a>
				${header()}
				<main id="main">${content}</main>
				${footer()} ${privacyNotice()}
			</body>
		</html>
	`;
}
