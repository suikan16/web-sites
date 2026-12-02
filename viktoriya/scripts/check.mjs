import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('../dist/', import.meta.url));
let checked = 0;
for (const page of ['index.html', 'info/index.html']) {
	const source = await readFile(resolve(directory, page), 'utf8');
	assert.equal((source.match(/<h1\b/g) || []).length, 1, `${page}: один H1`);
	const references = [...source.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1]);
	for (const reference of references) {
		if (/^(https?:|tel:|#)/.test(reference)) {
			if (reference.startsWith('#'))
				assert.ok(source.includes(`id="${reference.slice(1)}"`), `Якорь ${reference}`);
			continue;
		}
		assert.ok(!reference.startsWith('/'), `Относительный путь: ${reference}`);
		const local = reference.split(/[?#]/)[0];
		let target = resolve(directory, dirname(page), local);
		if ((await stat(target)).isDirectory()) target = resolve(target, 'index.html');
		assert.ok((await stat(target)).isFile(), `${page}: ${reference}`);
		checked++;
	}
}
for (const stylesheet of ['base', 'sections', 'responsive']) {
	const css = await readFile(resolve(directory, `styles/${stylesheet}.css`), 'utf8');
	for (const [, asset] of css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) {
		assert.ok((await stat(resolve(directory, 'styles', asset))).isFile(), `CSS: ${asset}`);
		checked++;
	}
}
console.log(`Проверены страницы, якоря, относительные ссылки и ${checked} локальных ресурсов.`);
