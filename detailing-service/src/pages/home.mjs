import hero from '../sections/hero.mjs';
import services from '../sections/services.mjs';
import about from '../sections/about.mjs';
import gallery from '../sections/gallery.mjs';
import process from '../sections/process.mjs';
import reviews from '../sections/reviews.mjs';
import faq from '../sections/faq.mjs';
import contacts from '../sections/contacts.mjs';

export function home() {
	return [hero(), services(), about(), gallery(), process(), reviews(), faq(), contacts()].join(
		'\n',
	);
}
