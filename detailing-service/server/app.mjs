import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const mime = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.jpg': 'image/jpeg',
	'.webp': 'image/webp',
	'.ttf': 'font/ttf',
	'.woff2': 'font/woff2',
	'.txt': 'text/plain; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
};
export function createServer() {
	return http.createServer(async (req, res) => {
		res.setHeader('X-Content-Type-Options', 'nosniff');
		res.setHeader('Referrer-Policy', 'no-referrer');
		res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
		res.setHeader(
			'Content-Security-Policy',
			"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'",
		);
		res.setHeader('X-Frame-Options', 'DENY');
		if (!['GET', 'HEAD'].includes(req.method)) {
			res.writeHead(405, { Allow: 'GET, HEAD' });
			return res.end();
		}
		try {
			const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
			if (path.includes('\0') || path.includes('\\') || path.split('/').includes('..')) {
				res.writeHead(400);
				return res.end();
			}
			let file = resolve(root, '.' + path);
			if (!file.startsWith(resolve(root) + sep) && file !== resolve(root)) {
				res.writeHead(403);
				return res.end();
			}
			if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html');
			const body = await readFile(file);
			res.writeHead(200, {
				'Content-Type': mime[extname(file)] || 'application/octet-stream',
				'Cache-Control': 'no-cache',
			});
			res.end(req.method === 'HEAD' ? undefined : body);
		} catch (error) {
			if (error instanceof URIError) {
				res.writeHead(400);
				return res.end();
			}
			res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
			const page = await readFile(resolve(root, '404.html')).catch(() =>
				Buffer.from('Страница не найдена'),
			);
			res.end(req.method === 'HEAD' ? undefined : page);
		}
	});
}
