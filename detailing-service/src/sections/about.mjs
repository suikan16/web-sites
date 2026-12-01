import { company as c } from '../data.mjs';
import { html, icon, label, photo } from '../components.mjs';

export default function aboutSection() {
	return html`
		<section class="approach-section" id="approach">
			<div class="wrap approach-grid">
				<div class="approach-photos reveal">
					<div class="approach-main">
						${photo('care.jpg', 'Бережный уход за кузовом автомобиля')}
						<span>ДЕТАЛИ РЕШАЮТ ВСЁ</span>
					</div>
					<div class="approach-small">
						${photo('interior.jpg', 'Кожаная отделка автомобильного салона')}
					</div>
					<div class="approach-stamp">
						DS
						<span>
							ВНИМАНИЕ
							<br />
							К КАЖДОЙ ДЕТАЛИ
						</span>
					</div>
				</div>
				<div class="approach-copy reveal">
					${label('ДЕТЕЙЛИНГ-СЕРВИС')}
					<h2>
						Не просто машина.
						<br />
						<em>Ваша машина.</em>
					</h2>
					<p class="lead">
						У каждого автомобиля свой характер.
						<br />
						И свой подход к уходу.
					</p>
					<p>
						Кузов, салон, фактура и цвет — в деталях складывается то самое ощущение ухоженного
						автомобиля. Поможем выбрать услуги под вашу задачу: освежить внешний вид, защитить
						покрытие или подготовить машину к продаже.
					</p>
					<div class="principles">
						<div>
							${icon('eye')}
							<span>
								<strong>Начинаем с осмотра</strong>
								Подбираем уход под состояние автомобиля.
							</span>
						</div>
						<div>
							${icon('shield')}
							<span>
								<strong>Сначала согласование</strong>
								Обсуждаем объём, материалы, сроки и стоимость.
							</span>
						</div>
						<div>
							${icon('check')}
							<span>
								<strong>Внимание к результату</strong>
								Проверяем детали и обсуждаем дальнейший уход.
							</span>
						</div>
					</div>
					<a class="text-link" href="tel:${c.tel}">Давайте обсудим ваш автомобиль</a>
				</div>
			</div>
		</section>
	`;
}
