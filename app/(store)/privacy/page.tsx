import type { Metadata } from 'next';
import { LegalPageView } from '@/components/Info';

export const metadata: Metadata = {
	title: 'Privacy Policy',
	description:
		'Read the Armoniq Privacy Policy covering data collection, payment security, and customer privacy rights.',
};

export default function PrivacyPolicyPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<LegalPageView slug="privacy" />
		</main>
	);
}
