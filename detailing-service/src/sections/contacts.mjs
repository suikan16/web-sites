import { company } from '../data.mjs';
import { html, external, icon } from '../components.mjs';

export default function contactsSection() {
	return html`
		<section class="contacts-section" id="contacts">
			<div class="wrap contact-grid">
				<div class="contact-copy">
					<p class="section-kicker">Будем на связи</p>
					<h2>
						Ваш автомобиль.
						<br />
						<em>Следующая глава.</em>
					</h2>
					<a class="contact-phone" href="tel:${company.tel}">${company.phone}</a>
					<div class="contact-details">
						<div>
							${icon('pin')}
							<span>
								<small>Адрес студии</small>
								Руза, ${company.address}
							</span>
						</div>
						<div>
							${icon('clock')}
							<span>
								<small>Время работы</small>
								${company.hours} · каждый день
							</span>
						</div>
						<div>
							${icon('car')}
							<span>Есть парковка</span>
						</div>
					</div>
					<a class="text-link" href="${company.route}" ${external}>
						Построить маршрут в Яндекс Картах
					</a>
				</div>
				<div class="contact-request" role="group" aria-labelledby="request-heading">
					<h3 id="request-heading">
						Расскажите
						<br />
						о вашем автомобиле.
					</h3>
					<div class="request-fields">
						<label for="request-name">
							Ваше имя
							<input
								id="request-name"
								type="text"
								placeholder="Как к вам обращаться"
								autocomplete="off"
							/>
						</label>
						<label for="request-phone">
							Телефон
							<input
								id="request-phone"
								type="tel"
								placeholder="+7 (___) ___-__-__"
								autocomplete="off"
							/>
						</label>
						<label for="request-message">
							Ваша задача
							<textarea
								id="request-message"
								rows="3"
								placeholder="Марка автомобиля и интересующая услуга"
							></textarea>
						</label>
					</div>
					<div class="request-actions">
						<a class="button request-call" href="sms:${company.tel}" data-request-sms>
							${icon('message')}Отправить SMS
						</a>
						<a class="button button-outline request-phone" href="tel:${company.tel}">
							${icon('phone')}Позвонить
						</a>
					</div>
					<p class="request-note">
						Кнопка откроет SMS на вашем телефоне с уже набранным текстом — останется нажать
						«Отправить». Сайт ничего не пересылает и не хранит.
					</p>
				</div>
			</div>
		</section>
	`;
}
