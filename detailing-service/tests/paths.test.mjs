import test from 'node:test';
import assert from 'node:assert/strict';
import { relativePageUrls } from '../src/paths.mjs';

test('homepage assets and links stay inside its hosted subdirectory', () => {
	const result = relativePageUrls(
		'<link href="/style.css"><a href="/#services">Услуги</a><img src="/assets/photo.jpg"><meta content="/assets/og.jpg">',
		'index.html',
	);
	assert.match(result, /href="\.\/style.css"/);
	assert.match(result, /href="\.\/#services"/);
	assert.match(result, /src="\.\/assets\/photo.jpg"/);
	assert.match(result, /content="\.\/assets\/og.jpg"/);
});

test('nested service page resolves home, sibling services and assets in the same site', () => {
	const result = relativePageUrls(
		'<a href="/">Главная</a><a href="/services/taxi/">Такси</a><script src="/app.js"></script>',
		'services/polishing/index.html',
	);
	const hostedPage =
		'https://suikan16.github.io/web-sites/detailing-service/dist/services/polishing/';
	const links = [...result.matchAll(/(?:href|src)="([^"]+)"/g)].map(
		(match) => new URL(match[1], hostedPage).href,
	);
	assert.deepEqual(links, [
		'https://suikan16.github.io/web-sites/detailing-service/dist/',
		'https://suikan16.github.io/web-sites/detailing-service/dist/services/taxi/',
		'https://suikan16.github.io/web-sites/detailing-service/dist/app.js',
	]);
});

test('external links, telephone links and same-page anchors are preserved', () => {
	const original =
		'<a href="https://yandex.ru/maps/">Карта</a><a href="tel:+79150454445">Телефон</a><a href="#main">Наверх</a><img src="//cdn.invalid/photo.jpg">';
	assert.equal(relativePageUrls(original, 'privacy/index.html'), original);
});

test('local structured-data URLs resolve from the nested page too', () => {
	const input =
		'<script type="application/ld+json">{"@type":"Service","url":"/services/taxi/","name":"Оклейка такси"}</script>';
	const result = relativePageUrls(input, 'services/taxi/index.html');
	const data = JSON.parse(result.match(/<script[^>]*>(.*?)<\/script>/s)[1]);
	assert.equal(data.url, '../../services/taxi/');
	assert.equal(data.name, 'Оклейка такси');
});
