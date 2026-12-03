import type { Metadata } from 'next';
import { LegalPageView } from '@/components/Info';

export const metadata: Metadata = {
	title: 'Shipping & Returns',
	description:
		'Learn about Armoniq insured instrument shipping timelines, packaging standards, and 30-day return policy.',
};

export default function ShippingReturnsPage() {
	return <LegalPageView slug="shipping" />;
}
