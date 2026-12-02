import { html } from './template.mjs';
import { hero } from './sections/hero.mjs';
import { about } from './sections/about.mjs';
import { serviceSection } from './sections/services.mjs';
import { detailsSection, giftSection } from './sections/details.mjs';
import { reviewsSection } from './sections/reviews.mjs';
import { bookingSection, contactsSection } from './sections/booking.mjs';

export function home() {
	return (
		hero() +
		about() +
		serviceSection() +
		reviewsSection() +
		giftSection() +
		detailsSection() +
		bookingSection() +
		contactsSection()
	);
}

export function information() {
	return html`
		<article class="container section info-page">
			<p class="eyebrow">Информация</p>
			<h1>Об использовании сайта</h1>
			<p class="lead">
				Этот сайт знакомит с направлениями массажа и помогает начать личную переписку с Викторией.
			</p>
			<h2>Запись и сообщения</h2>
			<p>
				Форма подготавливает текст на вашем устройстве. После нажатия кнопки открывается Telegram;
				выбранная услуга, желаемое время и комментарий передаются ему в адресе ссылки для заполнения
				черновика. Отправку сообщения вы подтверждаете самостоятельно в Telegram. До нажатия кнопки
				введённые значения не отправляются и не сохраняются сайтом.
			</p>
			<p>
				Не указывайте в форме диагнозы, сведения о здоровье, паспортные или платёжные данные.
				Частные вопросы обсудите лично с мастером подходящим способом.
			</p>
			<h2>Работа сайта</h2>
			<p>
				В этой версии нет аналитики, рекламных трекеров, аккаунтов и подписок. Сайт не устанавливает
				cookie и не сохраняет поля формы в хранилище браузера. При загрузке страниц сервер получает
				технические сведения, необходимые для ответа на запрос, в том числе IP-адрес. Порядок
				ведения технических журналов зависит от выбранного хостинга.
			</p>
			<h2>Внешние сервисы</h2>
			<p>
				При переходе по внешним ссылкам действуют правила соответствующих сервисов:
				<a href="https://telegram.org/privacy" target="_blank" rel="noopener noreferrer">
					Telegram
				</a>
				,
				<a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">
					Яндекс
				</a>
				и
				<a href="https://vk.com/privacy" target="_blank" rel="noopener noreferrer">ВКонтакте</a>
				.
			</p>
			<h2>Уточнение деталей</h2>
			<p>
				Стоимость, продолжительность, возможность проведения сеанса и время приёма согласуются лично
				до подтверждения записи. Сообщение с пожеланием по времени само по себе не подтверждает
				запись.
			</p>
			<p>
				Вопросы о сайте и обращениях можно задать Виктории:
				<a href="https://t.me/vika_masssage">@vika_masssage</a>
				или
				<a href="tel:+79661724193">+7 (966) 172-41-93</a>
				.
			</p>
			<a class="button button-outline" href="../#booking">Перейти к записи</a>
		</article>
	`;
}
