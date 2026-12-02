import test from 'node:test';
import assert from 'node:assert/strict';

// Catches a wrong recipient, broken URL encoding or empty/oversized requests.
const booking = await import('../public/booking.js').catch(() => ({}));

test('opens the intended personal chat with a readable draft', () => {
	assert.equal(typeof booking.createBookingLink, 'function');
	const result = booking.createBookingLink({
		service: 'Массаж спины',
		when: 'В пятницу, после 18:00',
		note: 'Можно на 19:00? & спасибо',
	});
	const url = new URL(result);
	assert.equal(url.origin + url.pathname, 'https://t.me/vika_masssage');
	assert.equal(
		url.searchParams.get('text'),
		'Добрый день! Хотелось бы записаться на массаж: Массаж спины.\nУдобное время: В пятницу, после 18:00.\nМожно на 19:00? & спасибо',
	);
});

test('requires a wish for the time, without requiring a calendar slot', () => {
	assert.equal(typeof booking.createBookingLink, 'function');
	assert.throws(
		() => booking.createBookingLink({ service: 'Помогите выбрать', when: '   ' }),
		/время/i,
	);
	assert.doesNotThrow(() =>
		booking.createBookingLink({ service: 'Помогите выбрать', when: 'На следующей неделе вечером' }),
	);
});

test('rejects unknown services and excessive input instead of silently truncating', () => {
	assert.equal(typeof booking.createBookingLink, 'function');
	assert.throws(() => booking.createBookingLink({ service: '<script>', when: 'Завтра' }), /услуг/i);
	assert.throws(
		() => booking.createBookingLink({ service: 'Массаж спины', when: 'x'.repeat(161) }),
		/160/,
	);
	assert.throws(
		() =>
			booking.createBookingLink({ service: 'Массаж спины', when: 'Завтра', note: 'x'.repeat(701) }),
		/700/,
	);
});
