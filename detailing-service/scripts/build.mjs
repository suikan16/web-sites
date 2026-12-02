import { descriptions } from '../src/seo.mjs';
import { mkdir, cp, readFile, writeFile } from 'node:fs/promises';
import { format } from 'prettier';
import { company, services, faq } from '../src/data.mjs';
import { layout, home, servicePage, legalPage, legal } from '../src/templates.mjs';
import { relativePageUrls } from '../src/paths.mjs';

let domain = (process.env.SITE_URL || company.domain).replace(/\/$/, '');
if (
	domain &&
	(!/^https:\/\/[a-z\d.-]+(?::\d+)?$/i.test(domain) ||
		/localhost|example\.|127\.0\.0\.1/.test(domain))
)
	throw new Error('SITE_URL должен содержать реальный HTTPS-домен без пути.');
if (process.argv.includes('--production')) {
	const missing = [
		'legalName',
		'inn',
		'ogrn',
		'legalAddress',
		'privacyEmail',
		'hostingProvider',
	].filter((k) => !company[k]);
	if (!domain) missing.push('SITE_URL');
	if (missing.length) throw new Error('Перед публикацией заполните: ' + missing.join(', '));
}
const dist = new URL('../dist/', import.meta.url);
const formatting = JSON.parse(
	await readFile(new URL('../.prettierrc.json', import.meta.url), 'utf8'),
);
await mkdir(dist, { recursive: true });
await cp(new URL('../public/', import.meta.url), dist, { recursive: true });
// Склеиваем @import в один style.css: браузер не ждёт цепочку из 11 запросов.
{
	const entry = new URL('style.css', dist);
	const source = await readFile(entry, 'utf8');
	const imports = [...source.matchAll(/@import url\('\.\/(styles\/[^']+)'\);/g)];
	const parts = await Promise.all(
		imports.map(async ([, path]) =>
			(await readFile(new URL(path, dist), 'utf8')).replace(/url\('\.\.\//g, "url('./"),
		),
	);
	await writeFile(entry, parts.join('\n'));
}
const write = async (path, text) => {
	const file = new URL(path, dist);
	await mkdir(new URL('./', file), { recursive: true });
	const content = path.endsWith('.html')
		? await format(relativePageUrls(text, path), { ...formatting, parser: 'html' })
		: text;
	await writeFile(file, content);
};
const pages = [];
async function page(path, options) {
	await write(
		path === '/' ? 'index.html' : path.slice(1) + 'index.html',
		layout({ ...options, path }, domain),
	);
	if (!options.noindex) pages.push(path);
}
await page('/', {
	title: 'Детейлинг в Рузе — полировка, химчистка, плёнка | Детейлинг-Сервис',
	description:
		'Детейлинг-Сервис в Рузе: полировка кузова, химчистка салона, антигравийная плёнка, автовинил и подготовка к продаже. Волоколамское ш., 9А. Ежедневно 10–18.',
	content: home(),
	schema: [
		{
			'@context': 'https://schema.org',
			'@type': 'FAQPage',
			mainEntity: faq.map(([q, a]) => ({
				'@type': 'Question',
				name: q,
				acceptedAnswer: { '@type': 'Answer', text: a },
			})),
		},
	],
});

for (const s of services) {
	const path = `/services/${s.slug}/`;
	await page(path, {
		title: `${s.name} в Рузе — Детейлинг-Сервис`,
		description: descriptions[s.slug],
		content: servicePage(s),
		image: s.image,
		schema: [
			{
				'@context': 'https://schema.org',
				'@type': 'Service',
				name: s.name,
				serviceType: s.name,
				description: s.description,
				areaServed: { '@type': 'City', name: 'Руза' },
				provider: domain
					? { '@id': domain + '/#business' }
					: { '@type': 'AutomotiveBusiness', name: company.name, telephone: company.tel },
				...(domain ? { url: domain + path } : {}),
			},
			...(domain
				? [
						{
							'@context': 'https://schema.org',
							'@type': 'BreadcrumbList',
							itemListElement: [
								{ '@type': 'ListItem', position: 1, name: 'Главная', item: domain + '/' },
								{ '@type': 'ListItem', position: 2, name: s.name, item: domain + path },
							],
						},
					]
				: []),
		],
	});
}
for (const [key, value] of Object.entries(legal))
	await page('/' + key + '/', {
		title: value.title + ' — Детейлинг-Сервис',
		description: value.description,
		content: legalPage(key),
		noindex: true,
	});
await write(
	'404.html',
	layout(
		{
			title: 'Страница не найдена — Детейлинг-Сервис',
			description: 'Вернуться на сайт Детейлинг-Сервис в Рузе.',
			noindex: true,
			content:
				'<section class="not-found wrap"><span class="eyebrow">СТРАНИЦА НЕ НАЙДЕНА</span><h1>Кажется, здесь<br><em>пусто.</em></h1><p>Выберите услугу или вернитесь на главную.</p><a class="button" href="/">На главную</a></section>',
		},
		domain,
	),
);
await write(
	'robots.txt',
	`User-agent: *\nAllow: /\n${domain ? 'Sitemap: ' + domain + '/sitemap.xml\n' : ''}`,
);
await write(
	'sitemap.xml',
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${domain ? pages.map((p) => `<url><loc>${domain + p}</loc></url>`).join('') : ''}</urlset>`,
);
console.log(
	`Собрано ${pages.length + Object.keys(legal).length} страниц. ${domain ? 'Домен: ' + domain : 'Canonical и sitemap заполнятся при указании SITE_URL.'}`,
);
