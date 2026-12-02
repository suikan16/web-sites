import { posix } from 'node:path';

const structuredUrlFields = new Set(['url', 'image', '@id', 'item']);

// Одна сборка работает и в корне локального сервера, и в папке GitHub Pages.
export function relativePageUrls(html, documentPath) {
	const directory = posix.dirname(documentPath);
	const prefix = directory === '.' ? './' : '../'.repeat(directory.split('/').length);
	const relativeUrl = (value) =>
		typeof value === 'string' && /^\/(?!\/)/.test(value) ? prefix + value.slice(1) : value;

	function structuredUrls(value, field) {
		if (Array.isArray(value)) return value.map((item) => structuredUrls(item, field));
		if (value && typeof value === 'object') {
			return Object.fromEntries(
				Object.entries(value).map(([key, item]) => [key, structuredUrls(item, key)]),
			);
		}
		return structuredUrlFields.has(field) ? relativeUrl(value) : value;
	}

	return html
		.replace(
			/(<script\s+type="application\/ld\+json"\s*>)([\s\S]*?)(<\/script>)/g,
			(_, opening, json, closing) =>
				opening +
				JSON.stringify(structuredUrls(JSON.parse(json))).replace(/</g, '\\u003c') +
				closing,
		)
		.replace(
			/\b(href|src|content)="(\/(?!\/)[^"]*)"/g,
			(_, attribute, value) => `${attribute}="${relativeUrl(value)}"`,
		)
		.replace(
			/\bsrcset="([^"]*)"/g,
			(_, value) =>
				`srcset="${value
					.split(',')
					.map((item) => {
						const [url, ...descriptor] = item.trim().split(/\s+/);
						return [relativeUrl(url), ...descriptor].join(' ');
					})
					.join(', ')}"`,
		);
}
