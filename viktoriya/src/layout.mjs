import { html } from './template.mjs';
import { header, footer, escape } from './components.mjs';

export function layout({ title, description, body, isHome = true, siteUrl = '' }) {
	const prefix = isHome ? './' : '../';
	const canonical = siteUrl ? new URL(isHome ? './' : './info/', siteUrl).href : '';
	return html`
		<!doctype html>
		<html lang="ru">
			<head>
				<meta charset="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<meta name="theme-color" content="#f5eee4" />
				<title>${escape(title)}</title>
				<meta name="description" content="${escape(description)}" />
				<meta property="og:type" content="website" />
				<meta property="og:locale" content="ru_RU" />
				<meta property="og:title" content="${escape(title)}" />
				<meta property="og:description" content="${escape(description)}" />
				${canonical ? `<link rel="canonical" href="${escape(canonical)}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:image" content="${escape(new URL('./assets/hero.jpg', siteUrl).href)}">` : '<meta name="robots" content="noindex, nofollow">'}
				<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml" />
				<link
					rel="preload"
					href="${prefix}assets/manrope.ttf"
					as="font"
					type="font/ttf"
					crossorigin
				/>
				${isHome ? `<link rel="preload" href="${prefix}assets/hero.jpg" as="image" fetchpriority="high">` : ''}
				<link rel="stylesheet" href="${prefix}styles/base.css" />
				<link rel="stylesheet" href="${prefix}styles/sections.css" />
				<link rel="stylesheet" href="${prefix}styles/responsive.css" />
				<script type="module" src="${prefix}app.js"></script>
			</head>
			<body>
				<a class="skip-link" href="#main">Перейти к содержимому</a>
				${header(isHome)}
				<main id="main">${body}</main>
				${footer(isHome)}
				${isHome ? '<a class="mobile-booking" href="#booking">Записаться на массаж</a>' : ''}
			</body>
		</html>
	`;
}
