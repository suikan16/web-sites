import { html } from '../template.mjs';
import { reviews, contact } from '../../public/content.js';
import { escape } from '../components.mjs';

export function reviewsSection() {
	return html`
		<section id="reviews" class="section reviews-section">
			<div class="container">
				<div class="section-heading">
					<div>
						<p class="eyebrow">Отзывы</p>
						<h2>
							Говорят те,
							<br />
							<em>кто уже был.</em>
						</h2>
					</div>
					<a class="reviews-score" href="${contact.maps}" target="_blank" rel="noopener noreferrer">
						<strong>${contact.rating}</strong>
						<span>
							<span class="stars" aria-hidden="true">★★★★★</span>
							${contact.ratingCount} на Яндекс Картах
							<em>Читать все →</em>
						</span>
					</a>
				</div>
				<div class="reviews-grid">
					${reviews
						.map(
							(review) => html`
								<figure class="review">
									<span class="review-mark" aria-hidden="true">“</span>
									<blockquote>${escape(review.text)}</blockquote>
									<figcaption>
										<strong>${escape(review.author)}</strong>
										<span>${escape(review.source)}</span>
									</figcaption>
								</figure>
							`,
						)
						.join('')}
				</div>
			</div>
		</section>
	`;
}
