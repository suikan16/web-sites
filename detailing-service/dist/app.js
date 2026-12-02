import './scroll.js';

const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
function closeMenu() {
	menuButton?.setAttribute('aria-expanded', 'false');
	navigation?.classList.remove('is-open');
}
menuButton?.addEventListener('click', () => {
	const open = menuButton.getAttribute('aria-expanded') !== 'true';
	menuButton.setAttribute('aria-expanded', String(open));
	navigation?.classList.toggle('is-open', open);
});
navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
		closeMenu();
		menuButton?.focus();
	}
});
document.addEventListener('click', (e) => {
	if (!e.target.closest('.header')) closeMenu();
});
matchMedia('(min-width: 1001px)').addEventListener('change', closeMenu);

const notice = document.querySelector('.cookie-notice');
let noticeDismissed = false;
try {
	noticeDismissed = localStorage.getItem('ds-privacy-notice') === 'dismissed';
} catch {}
if (notice) notice.hidden = noticeDismissed;
document.querySelector('[data-cookie-close]')?.addEventListener('click', () => {
	notice.hidden = true;
	try {
		localStorage.setItem('ds-privacy-notice', 'dismissed');
	} catch {}
});
document.querySelectorAll('[data-cookie-open]').forEach((button) =>
	button.addEventListener('click', () => {
		notice.hidden = false;
		notice.querySelector('button').focus();
	}),
);

// Маска телефона: +7 (XXX) XXX-XX-XX. Работает при наборе, вставке, автозаполнении и удалении.
const phoneInput = document.getElementById('request-phone');
if (phoneInput) {
	const PREFIX = '+7 (';
	// Возвращает 10 цифр номера без кода страны и сколько цифр стоит до позиции `upto`.
	// wasEmpty: до этого ввода в поле не было цифр (набор или автоподстановка с нуля).
	const parse = (raw, upto = raw.length, wasEmpty = false) => {
		let body = raw;
		let before = raw.slice(0, upto);
		if (raw.startsWith('+7')) {
			body = raw.slice(2);
			before = raw.slice(2, Math.max(2, upto));
		}
		let digits = body.replace(/\D/g, '');
		let caretDigits = before.replace(/\D/g, '').length;
		// Вставили или набрали номер с кодом: 8 915..., 7 915..., 8 (915)...
		// Первая 7 или 8 в пустом поле — это привычный код страны, а не цифра номера.
		if (
			/^[78]/.test(digits) &&
			(digits.length === 1 || digits.length === 11) &&
			(wasEmpty || !raw.startsWith('+7'))
		) {
			digits = digits.slice(1);
			caretDigits = Math.max(0, caretDigits - 1);
		}
		digits = digits.slice(0, 10);
		return { digits, caretDigits: Math.min(caretDigits, digits.length) };
	};
	const format = (d) => {
		if (!d) return '';
		let out = PREFIX + d.slice(0, 3);
		if (d.length > 3) out += ') ' + d.slice(3, 6);
		if (d.length > 6) out += '-' + d.slice(6, 8);
		if (d.length > 8) out += '-' + d.slice(8, 10);
		return out;
	};
	// Позиция в отформатированной строке сразу после n-й цифры номера.
	const caretAfter = (value, n) => {
		if (n === 0) return Math.min(PREFIX.length, value.length);
		let seen = 0;
		for (let i = PREFIX.length; i < value.length; i++) {
			if (/\d/.test(value[i]) && ++seen === n) return i + 1;
		}
		return value.length;
	};
	let lastDigits = '';
	const apply = (digits, caretDigits) => {
		lastDigits = digits;
		const value = format(digits);
		phoneInput.value = value || (document.activeElement === phoneInput ? PREFIX : '');
		const pos = caretAfter(phoneInput.value, caretDigits);
		phoneInput.setSelectionRange(pos, pos);
	};
	phoneInput.placeholder = '+7 (___) ___-__-__';
	phoneInput.setAttribute('inputmode', 'tel');
	phoneInput.setAttribute('autocomplete', 'tel');
	phoneInput.addEventListener('input', () => {
		const { digits, caretDigits } = parse(
			phoneInput.value,
			phoneInput.selectionStart ?? undefined,
			lastDigits === '',
		);
		apply(digits, caretDigits);
	});
	phoneInput.addEventListener('keydown', (e) => {
		const { selectionStart: start, selectionEnd: end, value } = phoneInput;
		if (start !== end) return;
		// Backspace перед скобкой, пробелом или дефисом удаляет предыдущую цифру, а не символ маски.
		if (e.key === 'Backspace' && start > PREFIX.length && /\D/.test(value[start - 1])) {
			e.preventDefault();
			const { digits, caretDigits } = parse(value, start);
			if (caretDigits === 0) return;
			apply(digits.slice(0, caretDigits - 1) + digits.slice(caretDigits), caretDigits - 1);
		}
		// Нельзя стереть сам «+7 (».
		if (e.key === 'Backspace' && start <= PREFIX.length && value.startsWith(PREFIX))
			e.preventDefault();
	});
	phoneInput.addEventListener('paste', (e) => {
		const text = e.clipboardData?.getData('text') ?? '';
		if (!text) return;
		e.preventDefault();
		const { selectionStart: start, selectionEnd: end, value } = phoneInput;
		const head = parse(value, start).caretDigits;
		const tail = parse(value, end).caretDigits;
		const current = parse(value).digits;
		const pasted = text.replace(/\D/g, '');
		// Вставка полного номера (+7…, 8…, «tel: +7…», с добавочным) заменяет поле целиком.
		if (pasted.length >= 11 && /^[78]/.test(pasted)) {
			const digits = pasted.slice(1, 11);
			return apply(digits, digits.length);
		}
		const digits = (current.slice(0, head) + pasted + current.slice(tail)).slice(0, 10);
		apply(digits, Math.min(head + pasted.length, digits.length));
	});
	phoneInput.addEventListener('focus', () => {
		if (!phoneInput.value) {
			phoneInput.value = PREFIX;
			requestAnimationFrame(() => phoneInput.setSelectionRange(PREFIX.length, PREFIX.length));
		}
	});
	phoneInput.addEventListener('blur', () => {
		if (!parse(phoneInput.value).digits) phoneInput.value = '';
	});
}

// Заявка: собираем текст из полей в SMS. Данные никуда не отправляются сайтом.
const smsLink = document.querySelector('[data-request-sms]');
smsLink?.addEventListener('click', () => {
	const value = (id) => document.getElementById(id)?.value.trim() || '';
	const parts = [
		'Здравствуйте! Хочу записаться в Детейлинг-Сервис.',
		value('request-name') && `Имя: ${value('request-name')}`,
		value('request-phone') && `Телефон: ${value('request-phone')}`,
		value('request-message') && `Задача: ${value('request-message')}`,
	].filter(Boolean);
	const number = smsLink.getAttribute('href').replace(/^sms:/, '').split('?')[0];
	smsLink.setAttribute('href', `sms:${number}?body=${encodeURIComponent(parts.join('\n'))}`);
});

const businessStatus = document.querySelector('[data-business-status]');
if (businessStatus) {
	const hour = Number(
		new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Europe/Moscow',
			hour: '2-digit',
			hourCycle: 'h23',
		}).format(new Date()),
	);
	const open = hour >= 10 && hour < 18;
	businessStatus.textContent = open ? 'Открыто до 18:00' : 'Откроемся в 10:00';
	businessStatus.classList.toggle('is-closed', !open);
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
	const observer = new IntersectionObserver(
		(entries) =>
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add('in-view');
					observer.unobserve(entry.target);
				}
			}),
		{ threshold: 0.08 },
	);
	document.querySelectorAll('.reveal').forEach((el) => {
		el.classList.add('will-reveal');
		observer.observe(el);
	});
}
