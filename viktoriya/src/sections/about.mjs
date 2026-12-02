import { html } from '../template.mjs';
import { icon } from '../components.mjs';
import { techniques } from '../../public/content.js';

export function about() {
	return html`
		<section id="about" class="section container about">
			<figure class="portrait">
				<img
					src="./assets/card-2.jpg"
					alt="Виктория, сертифицированный мастер массажа"
					width="874"
					height="874"
					loading="lazy"
				/>
				<figcaption>
					<span>Виктория</span>
					сертифицированный специалист по массажу
				</figcaption>
			</figure>
			<div class="about-copy">
				<p class="eyebrow">Давайте познакомимся</p>
				<h2>
					Ваше тело заслуживает
					<br />
					<em>внимательных рук.</em>
				</h2>
				<p class="lead">
					Меня зовут Виктория. Я сертифицированный специалист по массажу и уже помогла более чем 250
					клиентам снять напряжение и почувствовать себя лучше.
				</p>
				<p>
					Перед сеансом спрашиваю о пожеланиях и подбираю интенсивность. Во время работы сочетаю
					техники — от мягких расслабляющих до глубокой проработки мышц, использую баночки, гуаша и
					тейпы, когда это уместно.
				</p>
				<ul class="techniques" aria-label="Техники">
					${techniques
						.map(
							(item) => html`
								<li>${item}</li>
							`,
						)
						.join('')}
				</ul>
				<div class="signature">С заботой, Виктория</div>
			</div>
			<div class="benefits">
				<div>
					${icon('hands')}
					<h3>Один мастер</h3>
					<p>От первого сообщения до следующей встречи — вы общаетесь лично со мной.</p>
				</div>
				<div>
					${icon('leaf')}
					<h3>В вашем ритме</h3>
					<p>Обсуждаем зоны и комфортную интенсивность до начала. Больно — не обязательно.</p>
				</div>
				<div>
					${icon('clock')}
					<h3>Без очередей</h3>
					<p>Только предварительная запись. Время сеанса — целиком ваше.</p>
				</div>
			</div>
		</section>
	`;
}
