import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server/app.mjs';

test('public server serves the website, rejects traversal and does not accept submitted data', async (t) => {
	const server = createServer();
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	t.after(() => new Promise((resolve) => server.close(resolve)));
	const url = `http://127.0.0.1:${server.address().port}`;
	const home = await fetch(url);
	assert.equal(home.status, 200);
	assert.match(home.headers.get('content-type'), /text\/html/);
	assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);
	assert.match(await home.text(), /Детейлинг-Сервис/);
	for (const path of [
		'/src/data.mjs',
		'/package.json',
		'/%2e%2e%2fpackage.json',
		'/assets/%2e%2e%2f%2e%2e%2fpackage.json',
	]) {
		assert.ok([400, 403, 404].includes((await fetch(url + path)).status), path);
	}
	assert.equal((await fetch(url, { method: 'POST', body: 'private data' })).status, 405);
	assert.equal((await fetch(url + '/privacy/')).status, 200);
	assert.equal((await fetch(url + '/services/polishing/')).status, 200);
	assert.equal((await fetch(url + '/missing/')).status, 404);
});
