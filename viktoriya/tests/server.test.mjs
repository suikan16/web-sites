import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.mjs';

test('serves the complete site from a nested directory, without exposing source or accepting applications', async (t) => {
	const server = createApp();
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	t.after(() => new Promise((resolve) => server.close(resolve)));
	const base = `http://127.0.0.1:${server.address().port}`;
	for (const prefix of ['', '/viktoriya', '/viktoriya/dist']) {
		const page = await fetch(`${base}${prefix}/`);
		assert.equal(page.status, 200);
		assert.match(await page.text(), /Время для себя/);
		for (const path of [
			'/info/',
			'/app.js',
			'/booking.js',
			'/content.js',
			'/styles/base.css',
			'/assets/hero.jpg',
		]) {
			const response = await fetch(base + prefix + path);
			assert.equal(response.status, 200, prefix + path);
			assert.ok(Number(response.headers.get('content-length')) > 0);
		}
	}
	assert.equal((await fetch(base + '/release.json')).status, 404);
	assert.equal((await fetch(base + '/.env')).status, 404);
	assert.equal((await fetch(base + '/booking', { method: 'POST', body: 'test' })).status, 405);
	const head = await fetch(base + '/', { method: 'HEAD' });
	assert.equal(head.status, 200);
	assert.equal(await head.text(), '');
	assert.ok(head.headers.get('content-security-policy').includes('form-action https://t.me'));
});
