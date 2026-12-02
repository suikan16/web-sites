import { html } from '../template.mjs';
import { bookingOptions, contact } from '../../public/content.js';
import { icon, escape } from '../components.mjs';

export function bookingSection() {
	return html`
		<section id="booking" class="section booking-section">
			<div class="container booking-layout">
				<div class="booking-copy">
					<p class="eyebrow">Ваша пауза начинается здесь</p>
					<h2>
						Найдём время
						<br />
						<em>для вас.</em>
					</h2>
					<p>
						Напишите, какой массаж вас интересует
						<br />
						и когда хотели бы прийти.
						<br />
						Остальное обсудим лично.
					</p>
					<div class="booking-alt">
						<a href="https://t.me/${contact.telegram}" target="_blank" rel="noopener noreferrer">
							${icon('telegram')} @${contact.telegram}
						</a>
						<a href="tel:${contact.phone}">${icon('phone')} ${contact.phoneLabel}</a>
						<a href="${contact.dikidi}" target="_blank" rel="noopener noreferrer">
							${icon('calendar')} Онлайн-запись в DIKIDI
						</a>
					</div>
					<span class="booking-note">
						Приём ${contact.hours} · запись подтверждается в переписке.
					</span>
				</div>
				<form
					id="booking-form"
					class="booking-form"
					action="https://t.me/${contact.telegram}"
					method="get"
					target="_blank"
					rel="noopener noreferrer"
				>
					<label for="service">Какой массаж вас интересует?</label>
					<div class="select-wrap">
						<select id="service" required>
							<option value="" disabled selected>Выберите направление</option>
							${bookingOptions
								.map(
									(option) => html`
										<option>${escape(option)}</option>
									`,
								)
								.join('')}
						</select>
					</div>
					<label for="when">Когда вам удобно?</label>
					<input
						id="when"
						type="text"
						placeholder="Например, в пятницу после 18:00"
						maxlength="160"
						required
						autocomplete="off"
						aria-describedby="when-help"
					/>
					<p class="field-help" id="when-help">Напишите желаемый день и время в свободной форме.</p>
					<label for="note">
						Пожелания
						<span class="optional">необязательно</span>
					</label>
					<textarea
						id="note"
						rows="2"
						maxlength="700"
						placeholder="На что хочется обратить внимание?"
					></textarea>
					<p class="form-error" id="booking-error" role="alert" hidden></p>
					<button class="button button-gold booking-submit" type="submit">
						Продолжить в Telegram ${icon('telegram')}
					</button>
					<p class="form-disclosure">
						Откроется чат с готовым текстом. Проверьте и отправьте сообщение в Telegram.
						<a href="./info/">Как используются данные</a>
					</p>
					<noscript>
						<p>
							Для подготовки сообщения включите JavaScript или
							<a href="https://t.me/${contact.telegram}">напишите Виктории напрямую</a>
							.
						</p>
					</noscript>
				</form>
			</div>
		</section>
	`;
}

export function contactsSection() {
	return html`
		<section id="contacts" class="section container contacts">
			<div class="contacts-photo">
				<img
					src="./assets/cabinet.jpg"
					alt="Кабинет массажа Виктории: кушетка с полотенцами, мягкий свет и живые растения"
					width="1024"
					height="1536"
					loading="lazy"
				/>
			</div>
			<div class="contacts-copy">
				<p class="eyebrow">Кабинет</p>
				<h2>
					Тёплый свет.
					<br />
					<em>Тишина. Вы.</em>
				</h2>
				<p class="lead">
					Уютный частный кабинет в центре Электростали. Точный адрес пришлю при записи.
				</p>
				<dl class="contact-list">
					<div>
						<dt>Часы приёма</dt>
						<dd>${contact.hours}, по записи</dd>
					</div>
					<div>
						<dt>Телефон</dt>
						<dd><a class="contact-phone" href="tel:${contact.phone}">${contact.phoneLabel}</a></dd>
					</div>
					<div>
						<dt>Город</dt>
						<dd>${contact.city}, Московская область</dd>
					</div>
				</dl>
				<div class="contact-links">
					<a
						class="text-link"
						href="https://t.me/${contact.telegram}"
						target="_blank"
						rel="noopener noreferrer"
					>
						Telegram
					</a>
					<a class="text-link" href="${contact.vk}" target="_blank" rel="noopener noreferrer">
						ВКонтакте
					</a>
					<a class="text-link" href="${contact.dikidi}" target="_blank" rel="noopener noreferrer">
						DIKIDI
					</a>
					<a class="text-link" href="${contact.maps}" target="_blank" rel="noopener noreferrer">
						Отзывы на Яндексе
					</a>
				</div>
			</div>
		</section>
	`;
}
