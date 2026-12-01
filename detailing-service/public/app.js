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
