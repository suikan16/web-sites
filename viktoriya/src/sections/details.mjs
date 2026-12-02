import { html } from '../template.mjs';
import { icon } from '../components.mjs';
import { contact } from '../../public/content.js';

export function giftSection() {
	return html`
		<section id="gift" class="gift-section">
			<div class="container gift-inner">
				<div class="gift-card" aria-hidden="true">
					<span class="gift-card-top">Подарочный сертификат</span>
					<span class="gift-card-name">Виктория</span>
					<span class="gift-card-bottom">массаж · Электросталь</span>
				</div>
				<div class="gift-copy">
					<p class="eyebrow">Подарок, который чувствуешь</p>
					<h2>
						Час заботы —
						<br />
						<em>в подарок.</em>
					</h2>
					<p>
						Сертификат на любую сумму или конкретный массаж. Хороший подарок маме, подруге или
						близкому человеку, который давно не отдыхал.
					</p>
					<a class="button button-outline" href="#booking" data-service="Подарочный сертификат">
						Заказать сертификат ${icon('arrow')}
					</a>
				</div>
			</div>
		</section>
	`;
}

export function detailsSection() {
	const questions = [
		[
			'Сколько стоит массаж?',
			'От 1 300 ₽ за шейно-воротниковую зону до 3 000 ₽ за полуторачасовой релакс. Полный прайс — в разделе «Услуги и цены» выше. Стоимость курса обсудим лично.',
		],
		[
			'Как записаться?',
			'Выберите массаж и удобное время в форме ниже — откроется чат со мной в Telegram с готовым сообщением. Можно также позвонить или записаться онлайн через DIKIDI.',
		],
		[
			'Не знаю, какой массаж мне нужен',
			'Выберите «Помогите выбрать» и опишите, что беспокоит или чего хочется от сеанса. Подскажу подходящий формат.',
		],
		[
			'Будет больно?',
			'Нет, если вы этого не хотите. Интенсивность согласуем перед началом и подстроим по ходу сеанса.',
		],
		[
			'Где проходит приём?',
			'В частном кабинете в центре Электростали. Точный адрес и как пройти пришлю при подтверждении записи.',
		],
		[
			'Что если планы изменились?',
			'Напишите в том же чате как можно раньше — подберём другое время.',
		],
	];
	return html`
		<section class="pause-section">
			<div class="container pause-inner">
				<p>
					Иногда лучшее, что можно сделать —
					<br />
					<em>позволить себе остановиться.</em>
				</p>
			</div>
		</section>
		<section class="section container process">
			<div class="section-heading">
				<div>
					<p class="eyebrow">Как записаться</p>
					<h2>
						До встречи —
						<br />
						<em>три простых шага.</em>
					</h2>
				</div>
			</div>
			<ol class="process-grid">
				<li>
					<span class="step-number">01</span>
					<h3>Напишите</h3>
					<p>Выберите массаж и удобное время — через форму, звонок или DIKIDI.</p>
				</li>
				<li>
					<span class="step-number">02</span>
					<h3>Договоримся</h3>
					<p>Подтвержу время, отвечу на вопросы и пришлю адрес кабинета.</p>
				</li>
				<li>
					<span class="step-number">03</span>
					<h3>Отдыхайте</h3>
					<p>Перед началом обсудим зоны и интенсивность. Дальше — только тишина и забота.</p>
				</li>
			</ol>
		</section>
		<section class="section faq-section">
			<div class="container faq-layout">
				<div>
					<p class="eyebrow">Вопросы</p>
					<h2>
						Можно
						<br />
						<em>спросить.</em>
					</h2>
					<p>Если вашего вопроса здесь нет, отвечу лично.</p>
					<a
						class="text-link"
						href="https://t.me/${contact.telegram}"
						target="_blank"
						rel="noopener noreferrer"
					>
						Задать вопрос в Telegram
					</a>
				</div>
				<div class="faq-list">
					${questions
						.map(
							([question, answer]) => html`
								<details class="faq">
									<summary>${question}${icon('plus')}</summary>
									<p>${answer}</p>
								</details>
							`,
						)
						.join('\n')}
				</div>
			</div>
		</section>
	`;
}
