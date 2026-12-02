import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));

async function fixture(t) {
	const scratch = resolve(root, '.artifacts');
	await mkdir(scratch, { recursive: true });
	const directory = await mkdtemp(join(scratch, 'build-test-'));
	t.after(async () => {
		assert.equal(dirname(directory), scratch);
		await rm(directory, { recursive: true, force: true });
	});
	for (const item of ['src', 'public', 'scripts', 'package.json', 'release.json']) {
		await cp(resolve(root, item), resolve(directory, item), { recursive: true });
	}
	return directory;
}

test('production refuses a missing consent key, even when remaining values are approved', async (t) => {
	const directory = await fixture(t);
	const release = JSON.parse(await readFile(resolve(directory, 'release.json'), 'utf8'));
	for (const key of Object.keys(release))
		release[key] = key === 'siteUrl' ? 'https://example.com/viktoriya/' : true;
	delete release.photoPermissionsApproved;
	await writeFile(resolve(directory, 'release.json'), JSON.stringify(release));
	const result = spawnSync(process.execPath, ['scripts/build.mjs', '--production'], {
		cwd: directory,
		encoding: 'utf8',
	});
	assert.notEqual(result.status, 0);
	assert.match(result.stderr, /photoPermissionsApproved/);
});

test('rebuilding stops publishing a resource removed from public', async (t) => {
	const directory = await fixture(t);
	const output = resolve(directory, 'dist');
	await mkdir(output, { recursive: true });
	await writeFile(resolve(output, 'removed-photo.jpg'), 'obsolete asset');
	const result = spawnSync(process.execPath, ['scripts/build.mjs'], {
		cwd: directory,
		encoding: 'utf8',
	});
	assert.equal(result.status, 0, result.stderr);
	await assert.rejects(stat(resolve(output, 'removed-photo.jpg')), { code: 'ENOENT' });
	assert.ok((await stat(resolve(output, 'index.html'))).isFile());
});
