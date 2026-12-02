import { createBookingLink } from './booking.js';

const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');

function closeMenu() {
	toggle?.setAttribute('aria-expanded', 'false');
	toggle?.setAttribute('aria-label', 'Открыть меню');
	navigation?.classList.remove('is-open');
}

toggle?.addEventListener('click', () => {
	const open = toggle.getAttribute('aria-expanded') !== 'true';
	toggle.setAttribute('aria-expanded', String(open));
	toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
	navigation.classList.toggle('is-open', open);
});

navigation?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('click', (event) => {
	if (!event.target.closest('.header')) closeMenu();
});
document.addEventListener('keydown', (event) => {
	if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {
		closeMenu();
		toggle.focus();
	}
});
matchMedia('(min-width: 801px)').addEventListener('change', closeMenu);

const form = document.querySelector('#booking-form');
const service = document.querySelector('#service');
const when = document.querySelector('#when');
const note = document.querySelector('#note');
const error = document.querySelector('#booking-error');

document.querySelectorAll('[data-service]').forEach((link) => {
	link.addEventListener('click', () => {
		service.value = link.dataset.service;
		when.focus({ preventScroll: true });
	});
});

// Native submission preserves new-tab behavior. Only the draft goes to Telegram.
form?.addEventListener('submit', (event) => {
	try {
		const url = new URL(
			createBookingLink({ service: service.value, when: when.value, note: note.value }),
		);
		form.action = url.origin + url.pathname;
		let draft = form.querySelector('input[name="text"]');
		if (!draft) {
			draft = document.createElement('input');
			draft.type = 'hidden';
			draft.name = 'text';
			form.append(draft);
		}
		draft.value = url.searchParams.get('text');
		error.hidden = true;
	} catch (reason) {
		event.preventDefault();
		error.textContent = reason.message;
		error.hidden = false;
		if (!when.value.trim()) when.focus();
	}
});
