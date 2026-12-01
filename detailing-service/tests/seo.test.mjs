import test from 'node:test';
import assert from 'node:assert/strict';
import { layout } from '../src/layout.mjs';

test('domain connects canonical, social URL and structured business identity', () => {
	const html = layout(
		{
			title: 'Полировка в Рузе',
			description: 'Описание услуги',
			path: '/services/polishing/',
			content: '<h1>Полировка</h1>',
		},
		'https://detailing.invalid',
	);
	assert.match(html, /rel="canonical" href="https:\/\/detailing.invalid\/services\/polishing\/"/);
	assert.match(
		html,
		/property="og:url" content="https:\/\/detailing.invalid\/services\/polishing\/"/,
	);
	assert.match(html, /https:\/\/detailing.invalid\/#business/);
	assert.match(html, /https:\/\/detailing.invalid\/assets\/og.jpg/);
});

test('without domain canonical is omitted and arbitrary metadata is escaped', () => {
	const html = layout({
		title: '<script>unsafe</script>',
		description: '"quoted"',
		content: '<h1>Title</h1>',
	});
	assert.doesNotMatch(html, /rel="canonical"/);
	assert.match(html, /&lt;script&gt;unsafe&lt;\/script&gt;/);
	assert.match(html, /content="&quot;quoted&quot;"/);
	assert.doesNotMatch(html, /aggregateRating/);
});
