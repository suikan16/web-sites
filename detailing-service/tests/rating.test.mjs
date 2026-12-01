import test from 'node:test';
import assert from 'node:assert/strict';
import { company } from '../src/data.mjs';
import { rating } from '../src/components.mjs';
import termsContent from '../src/legal/terms.mjs';

test('updating company rating updates visible counts, accessible label and legal text', (t) => {
	const original = { ...company };
	t.after(() => Object.assign(company, original));
	Object.assign(company, { rating: '4,8', ratingsCount: 18, reviewsCount: 10 });
	const markup = rating();
	assert.match(markup, /4,8/);
	assert.match(markup, /18 оценок/);
	assert.match(markup, /10 отзывов/);
	assert.doesNotMatch(markup, /4,7|17 оценок|9 отзывов/);
	assert.match(termsContent(), /18 оценок и 10 отзывов/);
});
