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
					<a
						class="booking-contact"
						href="https://t.me/${contact.telegram}"
						target="_blank"
						rel="noopener noreferrer"
					>
						${icon('telegram')} @${contact.telegram}
					</a>
					<span class="booking-note">Запись подтверждается в переписке.</span>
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
					<button class="button button-light booking-submit" type="submit">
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
					src="./assets/card-1.jpg"
					alt="Кабинет массажа: кушетка у окна, чистое бельё и принадлежности для сеанса"
					width="1024"
					height="1024"
					loading="lazy"
				/>
			</div>
			<div class="contacts-copy">
				<p class="eyebrow">Место для спокойствия</p>
				<h2>
					Рядом.
					<br />
					<em>В Электростали.</em>
				</h2>
				<p class="lead">
					Точный адрес и ориентиры
					<br />
					отправлю при записи.
				</p>
				<p>
					Принимаю по предварительной договорённости.
					<br />
					Напишите мне — выберем удобное время.
				</p>
				<a class="contact-phone" href="tel:${contact.phone}">${contact.phoneLabel}</a>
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
					<a class="text-link" href="${contact.maps}" target="_blank" rel="noopener noreferrer">
						Отзывы на Яндексе
					</a>
				</div>
			</div>
		</section>
	`;
}
