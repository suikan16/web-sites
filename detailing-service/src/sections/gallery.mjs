import { html, label, photo } from '../components.mjs';

export default function gallerySection() {
	return html`
		<section class="section wrap aesthetic">
			<div class="section-heading reveal">
				<div>
					${label('ВНЕШНИЙ ВИД. ВНУТРЕННЕЕ ОЩУЩЕНИЕ.')}
					<h2>
						Хочется смотреть.
						<br />
						Приятно
						<em>быть внутри.</em>
					</h2>
				</div>
				<p>
					Выразительный кузов.
					<br />
					Ухоженные поверхности.
					<br />
					Детали, которые имеют значение.
				</p>
			</div>
			<div class="aesthetic-grid reveal">
				<figure class="aesthetic-card aesthetic-card--wide">
					${photo('porsche.jpg', 'Детали передней части синего спортивного автомобиля')}
					<figcaption>
						<span class="aesthetic-index">01</span>
						<span class="aesthetic-title">Снаружи</span>
						<span class="aesthetic-text">Глубина цвета и характер линий</span>
					</figcaption>
				</figure>
				<figure class="aesthetic-card">
					${photo('interior.jpg', 'Салон с отделкой из натуральной кожи')}
					<figcaption>
						<span class="aesthetic-index">02</span>
						<span class="aesthetic-title">Внутри</span>
						<span class="aesthetic-text">Тактильность, свежесть, комфорт</span>
					</figcaption>
				</figure>
			</div>
		</section>
	`;
}
