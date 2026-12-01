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
				<figure>
					${photo('porsche.jpg', 'Детали передней части синего спортивного автомобиля')}
					<figcaption>
						<span>Снаружи</span>
						Глубина цвета и характер линий
					</figcaption>
				</figure>
				<figure>
					${photo('interior.jpg', 'Салон с отделкой из натуральной кожи')}
					<figcaption>
						<span>Внутри</span>
						Тактильность, свежесть, комфорт
					</figcaption>
				</figure>
			</div>
		</section>
	`;
}
