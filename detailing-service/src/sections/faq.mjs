import { faq } from '../data.mjs';
import { html, phone, label } from '../components.mjs';

export default function faqSection() {
	return html`
		<section class="section faq-section wrap" id="faq">
			<div class="faq-heading reveal">
				${label('БЕЗ ЛИШНИХ ВОПРОСОВ')}
				<h2>
					Уже знаем,
					<br />
					<em>что вы спросите.</em>
				</h2>
				<p>
					Не нашли свой вопрос?
					<br />
					Будем рады помочь по телефону.
				</p>
				${phone}
			</div>
			<div class="faq-list reveal">
				${faq
					.map(
						([q, a]) => html`
							<details>
								<summary>
									${q}
									<span class="faq-plus" aria-hidden="true"></span>
								</summary>
								<p>${a}</p>
							</details>
						`,
					)
					.join('')}
			</div>
		</section>
	`;
}
