import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultRoot = fileURLToPath(new URL('../dist/', import.meta.url));
const types = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.jpg': 'image/jpeg',
	'.svg': 'image/svg+xml',
	'.ttf': 'font/ttf',
	'.txt': 'text/plain; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
};

export function createApp(root = defaultRoot) {
	const directory = resolve(root);
	return createServer(async (request, response) => {
		response.setHeader('X-Content-Type-Options', 'nosniff');
		response.setHeader('Referrer-Policy', 'no-referrer');
		response.setHeader('X-Frame-Options', 'DENY');
		response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
		response.setHeader(
			'Content-Security-Policy',
			"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; form-action https://t.me; base-uri 'none'; frame-ancestors 'none'",
		);
		response.setHeader('Cache-Control', 'no-cache');
		if (!['GET', 'HEAD'].includes(request.method)) {
			response.writeHead(405, { Allow: 'GET, HEAD' });
			response.end();
			return;
		}
		try {
			let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
			if (path.includes('\0') || path.includes('\\') || path.split('/').includes('..')) {
				response.writeHead(400).end();
				return;
			}
			if (path === '/viktoriya' || path === '/viktoriya/dist') {
				response.writeHead(308, { Location: path + '/' }).end();
				return;
			}
			path = path.replace(/^\/viktoriya(?=\/)/, '').replace(/^\/dist(?=\/)/, '');
			let file = resolve(directory, '.' + path);
			if (file !== directory && !file.startsWith(directory + sep)) {
				response.writeHead(403).end();
				return;
			}
			let metadata;
			try {
				metadata = await stat(file);
			} catch {}
			if (metadata?.isDirectory()) {
				if (!path.endsWith('/')) {
					response
						.writeHead(308, { Location: new URL(request.url, 'http://localhost').pathname + '/' })
						.end();
					return;
				}
				file = resolve(file, 'index.html');
			}
			let content;
			let status = 200;
			try {
				content = await readFile(file);
			} catch {
				status = 404;
				file = resolve(directory, '404.html');
				content = await readFile(file);
			}
			response.writeHead(status, {
				'Content-Type': types[extname(file)] || 'application/octet-stream',
				'Content-Length': content.length,
			});
			response.end(request.method === 'HEAD' ? undefined : content);
		} catch {
			response.writeHead(400).end();
		}
	});
}
