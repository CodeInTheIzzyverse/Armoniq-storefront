import type { Metadata } from 'next';
import { LegalPageView } from '@/components/Info';

export const metadata: Metadata = {
	title: 'Terms of Service',
	description:
		'Read the Armoniq Terms of Service covering ecommerce orders, pricing, accounts, and product warranties.',
};

export default function TermsOfServicePage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<LegalPageView slug="terms" />
		</main>
	);
}
