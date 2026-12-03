import type { Metadata } from 'next';
import { ContactView } from '@/components/Info';

export const metadata: Metadata = {
	title: 'Contact Us',
	description:
		'Contact Armoniq customer support for instrument guidance, order inquiries, and studio gear assistance.',
};

export default function ContactPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<ContactView />
		</main>
	);
}
