import { bookingOptions, contact } from './content.js';

export function createBookingLink({ service, when, note = '' }) {
	if (!bookingOptions.includes(service)) throw new Error('Выберите услугу из списка.');
	if (typeof when !== 'string' || !when.trim()) throw new Error('Напишите удобное время.');
	if (when.length > 160) throw new Error('Пожелание по времени — до 160 символов.');
	if (typeof note !== 'string' || note.length > 700)
		throw new Error('Комментарий — до 700 символов.');

	const message = [
		`Добрый день! Хотелось бы записаться на массаж: ${service}.`,
		`Удобное время: ${when.trim()}.`,
		note.trim(),
	]
		.filter(Boolean)
		.join('\n');

	return `https://t.me/${contact.telegram}?text=${encodeURIComponent(message)}`;
}
