import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';

const root = new URL('../dist/', import.meta.url);
const titles = new Set();
const descriptions = new Set();
let pages = 0;
let links = 0;

async function exists(url) {
	try {
		return await stat(url);
	} catch {
		return null;
	}
}

async function inspect(dir = root) {
	for (const item of await readdir(dir, { withFileTypes: true })) {
		const url = new URL(item.name, dir);
		if (item.isDirectory()) {
			await inspect(new URL(item.name + '/', dir));
			continue;
		}
		if (!item.name.endsWith('.html')) continue;
		const text = await readFile(url, 'utf8');
		pages++;
		const title = text.match(/<title>(.*?)<\/title>/s)?.[1];
		const description = text.match(
			/<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]+)"/i,
		)?.[1];
		assert.ok(title && description, `Missing metadata: ${url}`);
		assert.ok(!titles.has(title), `Duplicate title: ${title}`);
		assert.ok(!descriptions.has(description), `Duplicate description: ${description}`);
		titles.add(title);
		descriptions.add(description);
		assert.equal((text.match(/<h1(?:\s|>)/g) || []).length, 1, `H1: ${url}`);
		assert.ok(!/<form[\s>]|<iframe[\s>]/i.test(text), `Unexpected data collection: ${url}`);
		assert.ok(!/https?:\/\/[^"']+\.(?:js|css|woff2?)["']/i.test(text), 'Remote dependency');
		for (const json of text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
			assert.ok(JSON.parse(json[1])['@type'], `Invalid structured data: ${url}`);
		}
		for (const match of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
			const target = match[1];
			if (/^(?:https?:|tel:|sms:|mailto:)/.test(target)) continue;
			const [path, fragment] = target.split('#');
			let linked = path ? new URL(path, url) : url;
			assert.ok(linked.href.startsWith(root.href), `Link leaves the site: ${target}`);
			if (path.endsWith('/')) linked = new URL('index.html', linked);
			assert.ok(await exists(linked), `Broken link ${target} in ${url}`);
			if (fragment && linked.pathname.endsWith('.html')) {
				const content = await readFile(linked, 'utf8');
				assert.ok(content.includes(`id="${fragment}"`), `Missing anchor ${target}`);
			}
			links++;
		}
	}
}

await inspect();
assert.equal(pages, 12, 'Expected homepage, 6 services, 4 legal pages and 404');
console.log(
	`Проверено: ${pages} страниц, ${links} локальных ссылок и ресурсов, уникальные SEO-метаданные, H1 и JSON-LD.`,
);
