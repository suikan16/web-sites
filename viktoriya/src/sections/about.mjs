import { html } from '../template.mjs';
import { icon } from '../components.mjs';

export function about() {
	return html`
		<section id="about" class="section container about">
			<div class="about-copy">
				<p class="eyebrow">Давайте познакомимся</p>
				<h2>
					Ваше тело заслуживает
					<br />
					<em>внимательного отношения.</em>
				</h2>
				<p class="lead">
					Я Виктория, частный мастер массажа. Приглашаю вас на сеанс, в котором главное — ваше
					самочувствие и комфорт.
				</p>
				<p>
					Вместе обсудим пожелания, выберем направление и подходящую интенсивность. Можно прийти с
					конкретным запросом или просто с желанием выдохнуть.
				</p>
				<div class="signature">С заботой, Виктория</div>
			</div>
			<figure class="portrait">
				<img
					src="./assets/card-2.jpg"
					alt="Виктория, частный мастер массажа"
					width="874"
					height="874"
					loading="lazy"
				/>
				<figcaption>Личное внимание. На каждом сеансе.</figcaption>
			</figure>
			<div class="benefits">
				<div>
					${icon('hands')}
					<h3>Один мастер — ваш</h3>
					<p>Общение и сеанс лично со мной. От первого сообщения до следующей встречи.</p>
				</div>
				<div>
					${icon('leaf')}
					<h3>В вашем ритме</h3>
					<p>Обсудим пожелания и комфортную интенсивность перед началом.</p>
				</div>
				<div>
					${icon('clock')}
					<h3>Время только для вас</h3>
					<p>Приём по предварительной договорённости, без спешки и ожидания в очереди.</p>
				</div>
			</div>
		</section>
	`;
}
