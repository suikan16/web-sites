import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { basename, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { layout } from '../src/layout.mjs';
import { home, information } from '../src/pages.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const release = JSON.parse(await readFile(resolve(root, 'release.json'), 'utf8'));
const production = process.argv.includes('--production');
if (production) {
	const required = [
		'ownerDetailsApproved',
		'servicesApproved',
		'photoPermissionsApproved',
		'legalAndHostingApproved',
	];
	const missing = required.filter((key) => release[key] !== true);
	try {
		const url = new URL(release.siteUrl);
		if (url.protocol !== 'https:' || !url.pathname.endsWith('/') || url.search || url.hash)
			missing.push('siteUrl (HTTPS, завершающий /)');
	} catch {
		missing.push('siteUrl');
	}
	if (missing.length) {
		console.error(`До публикации необходимо согласовать release.json: ${missing.join(', ')}.`);
		process.exit(1);
	}
}

const output = resolve(root, 'dist');
// Only this project's generated directory may be removed; never a supplied path.
if (dirname(output) !== resolve(root) || basename(output) !== 'dist') {
	throw new Error('Недопустимый каталог сборки.');
}
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(resolve(root, 'public'), output, { recursive: true });
const siteUrl = production ? release.siteUrl : '';
const pages = [
	[
		'index.html',
		{
			title: 'Виктория — частный мастер массажа в Электростали',
			description:
				'Частный массаж в Электростали: классический, расслабляющий, лимфодренажный, балийский. Сеанс от 1 300 ₽, рейтинг 4,9 на Яндекс Картах. Запись в Telegram, по телефону или онлайн.',
			body: home(),
		},
	],
	[
		'info/index.html',
		{
			title: 'Об использовании сайта — Виктория, Электросталь',
			description:
				'Как работает запись к Виктории: подготовка сообщения в Telegram, согласование времени и использование данных на сайте.',
			body: information(),
			isHome: false,
		},
	],
];

for (const [file, page] of pages) {
	await mkdir(resolve(output, file, '..'), { recursive: true });
	let html = layout({ ...page, siteUrl });
	// Content versions on entry resources, with relative URLs for nested hosting.
	for (const asset of [
		'styles/base.css',
		'styles/sections.css',
		'styles/responsive.css',
		'app.js',
	]) {
		const hash = createHash('sha256')
			.update(await readFile(resolve(output, asset)))
			.digest('hex')
			.slice(0, 10);
		html = html.replaceAll(`${asset}"`, `${asset}?v=${hash}"`);
	}
	await writeFile(resolve(output, file), html.replace(/[\t ]+$/gm, '').trimEnd() + '\n');
}

await writeFile(
	resolve(output, '404.html'),
	'<!doctype html>\n<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Страница не найдена — Виктория</title><h1>Страница не найдена</h1><p>Проверьте адрес или вернитесь к предыдущей странице.</p><a href="https://t.me/vika_masssage">Написать Виктории в Telegram</a></html>\n',
);
await writeFile(
	resolve(output, 'robots.txt'),
	production
		? `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', siteUrl)}\n`
		: 'User-agent: *\nDisallow: /\n',
);
await writeFile(
	resolve(output, 'sitemap.xml'),
	`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${siteUrl ? ['', 'info/'].map((path) => `<url><loc>${new URL(path, siteUrl).href}</loc></url>`).join('') : ''}</urlset>\n`,
);
console.log(`Собрано: ${output}. Режим: ${production ? 'production' : 'локальный'}.`);
