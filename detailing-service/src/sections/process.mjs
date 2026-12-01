import { company as c } from '../data.mjs';
import { html, phone, icon, label } from '../components.mjs';

export default function processSection() {
	return html`
		<section class="process-section">
			<div class="wrap">
				<div class="section-heading reveal">
					<div>
						${label('ВСЁ ПОНЯТНО С ПЕРВОГО ШАГА')}
						<h2>
							Хороший результат
							<br />
							начинается с
							<em>диалога.</em>
						</h2>
					</div>
					<a class="button button-outline" href="tel:${c.tel}">
						${icon('phone')}Позвонить в студию
					</a>
				</div>
				<div class="process-grid">
					<article class="reveal">
						${icon('phone')}
						<h3>Расскажите о задаче</h3>
						<p>Что хотите изменить, защитить или освежить в своём автомобиле.</p>
					</article>
					<article class="reveal">
						${icon('eye')}
						<h3>Приезжайте на осмотр</h3>
						<p>Оценим состояние, обсудим подходящие услуги, стоимость и сроки.</p>
					</article>
					<article class="reveal">
						${icon('car')}
						<h3>Согласуйте работы</h3>
						<p>Определим состав ухода и материалы. Детали — до начала работ.</p>
					</article>
					<article class="reveal">
						${icon('check')}
						<h3>Оцените результат</h3>
						<p>Осмотрите автомобиль и уточните рекомендации по дальнейшему уходу.</p>
					</article>
				</div>
			</div>
		</section>
	`;
}
