import { html } from '../template.mjs';
import { icon } from '../components.mjs';
import { contact } from '../../public/content.js';

export function detailsSection() {
	const questions = [
		[
			'Как записаться на массаж?',
			'Выберите направление и напишите удобное время в форме ниже. Откроется личный чат со мной в Telegram с подготовленным сообщением. Отправьте его, и мы договоримся о встрече. Можно также позвонить.',
		],
		[
			'Можно ли записаться, если не знаю, какой массаж нужен?',
			'Да. Выберите «Помогите выбрать» и расскажите, чего хочется от сеанса. Мы обсудим пожелания и определимся с форматом до записи.',
		],
		[
			'Как узнать стоимость и длительность?',
			'Напишите мне выбранное направление и пожелания. Я уточню формат, продолжительность и стоимость до того, как мы подтвердим запись.',
		],
		[
			'Где проходит приём?',
			'В Электростали. Точный адрес и как добраться я сообщу лично при согласовании записи.',
		],
		[
			'Что делать, если планы изменились?',
			'Напишите мне в том же чате как можно раньше. Вместе подберём другое удобное время.',
		],
	];
	return html`
		<section class="pause-section">
			<div class="container pause-inner">
				${icon('leaf')}
				<p>
					Иногда лучшее, что можно сделать —
					<br />
					<em>позволить себе остановиться.</em>
				</p>
				<span>И посвятить немного времени себе.</span>
			</div>
		</section>
		<section class="section container process">
			<div class="section-heading">
				<div>
					<p class="eyebrow">Всё начинается с сообщения</p>
					<h2>
						До встречи —
						<br />
						<em>всего несколько слов.</em>
					</h2>
				</div>
				<a class="button button-outline" href="#booking">Написать Виктории ${icon('telegram')}</a>
			</div>
			<div class="process-grid">
				<div>
					<span class="step-marker"></span>
					<h3>Расскажите о пожеланиях</h3>
					<p>Выберите массаж или попросите помочь. Напишите день и время, когда вам удобно.</p>
				</div>
				<div>
					<span class="step-marker"></span>
					<h3>Договоримся лично</h3>
					<p>В переписке обсудим детали, стоимость, длительность и подтвердим время.</p>
				</div>
				<div>
					<span class="step-marker"></span>
					<h3>Приходите на сеанс</h3>
					<p>Я отправлю адрес и подскажу, как добраться. Перед началом обсудим ваш комфорт.</p>
				</div>
			</div>
		</section>
		<section class="section faq-section">
			<div class="container faq-layout">
				<div>
					<p class="eyebrow">Перед первой встречей</p>
					<h2>
						Можно
						<br />
						<em>спросить.</em>
					</h2>
					<p>
						А если вашего вопроса здесь нет,
						<br />
						я отвечу лично.
					</p>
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
