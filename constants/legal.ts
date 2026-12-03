import { STORE_ROUTES } from '@/constants/routes';
import type { StoreSettings } from '@/types/branding/store-settings.types';

export type LegalDocumentSlug = 'privacy' | 'terms' | 'shipping';

export interface LegalSection {
	id: string;
	heading: string;
	paragraphs: string[];
	bullets?: string[];
}

export interface LegalDocument {
	slug: LegalDocumentSlug;
	eyebrow: string;
	title: string;
	summary: string;
	lastUpdated: string;
	sections: LegalSection[];
}

export const LEGAL_NAV_ITEMS: readonly {
	slug: LegalDocumentSlug;
	label: string;
	href: string;
}[] = [
	{
		slug: 'privacy',
		label: 'Privacy Policy',
		href: STORE_ROUTES.PRIVACY,
	},
	{
		slug: 'terms',
		label: 'Terms of Service',
		href: STORE_ROUTES.TERMS,
	},
	{
		slug: 'shipping',
		label: 'Shipping & Returns',
		href: STORE_ROUTES.SHIPPING,
	},
];

export function buildLegalDocument(
	slug: LegalDocumentSlug,
	settings: StoreSettings,
): LegalDocument {
	const storeName = settings.storeName;
	const supportEmail = settings.contact.email ?? 'support@armoniq.com';
	const currency = settings.currency || 'USD';

	if (slug === 'privacy') {
		return {
			slug: 'privacy',
			eyebrow: 'Legal & Privacy',
			title: 'Privacy Policy',
			summary: `How ${storeName} collects, uses, and safeguards your personal information when you browse, shop, or contact our team.`,
			lastUpdated: 'December 2026',
			sections: [
				{
					id: 'information-collected',
					heading: '1. Information We Collect',
					paragraphs: [
						`When you create an account, place an order, or reach out to ${storeName}, we collect only the details necessary to fulfill your request and deliver a reliable shopping experience.`,
					],
					bullets: [
						'Account profile information such as your name, email address, and phone number.',
						'Shipping addresses and order history required for fulfillment and warranty support.',
						'Technical session cookies used to maintain your shopping cart, theme preference, and authentication state.',
					],
				},
				{
					id: 'how-we-use-data',
					heading: '2. How We Use Your Data',
					paragraphs: [
						'We use your information strictly to process orders, provide shipping notifications, prevent fraudulent transactions, and respond to customer support inquiries.',
						`${storeName} never sells or rents your personal data to third-party data brokers.`,
					],
				},
				{
					id: 'security-and-payments',
					heading: '3. Payment Security',
					paragraphs: [
						'All payment transactions are encrypted in transit via HTTPS and processed through certified payment gateways. We do not store raw credit card numbers or CVV codes on our servers.',
					],
				},
				{
					id: 'your-rights',
					heading: '4. Your Privacy Rights',
					paragraphs: [
						`You may review, update, or request deletion of your account information at any time from your Account settings or by emailing ${supportEmail}.`,
					],
				},
			],
		};
	}

	if (slug === 'terms') {
		return {
			slug: 'terms',
			eyebrow: 'Legal & Compliance',
			title: 'Terms of Service',
			summary: `The terms and conditions governing purchases, accounts, pricing, and warranties on the ${storeName} online storefront.`,
			lastUpdated: 'December 2026',
			sections: [
				{
					id: 'acceptance',
					heading: '1. Acceptance of Terms',
					paragraphs: [
						`By accessing or placing an order through ${storeName}, you agree to be bound by these Terms of Service and all applicable ecommerce and consumer protection laws.`,
					],
				},
				{
					id: 'pricing-and-availability',
					heading: '2. Pricing, Currency & Stock',
					paragraphs: [
						`All product prices are displayed in ${currency} unless otherwise noted. While we strive for real-time inventory accuracy, stock availability is verified at checkout.`,
						'We reserve the right to correct typographical pricing errors prior to order dispatch and will notify you immediately if an order is affected.',
					],
				},
				{
					id: 'accounts-and-conduct',
					heading: '3. Customer Accounts & Reviews',
					paragraphs: [
						'You are responsible for safeguarding your account credentials. Product reviews must reflect genuine customer experience and remain respectful and free of spam.',
					],
				},
				{
					id: 'warranty',
					heading: '4. Manufacturer & Store Warranty',
					paragraphs: [
						`Every instrument and studio component sold by ${storeName} is backed by its official manufacturer warranty plus our dedicated technical support team at ${supportEmail}.`,
					],
				},
			],
		};
	}

	return {
		slug: 'shipping',
		eyebrow: 'Fulfillment & Care',
		title: 'Shipping & Returns',
		summary: `Delivery timelines, instrument packaging standards, and hassle-free return procedures for orders placed with ${storeName}.`,
		lastUpdated: 'December 2026',
		sections: [
			{
				id: 'processing-and-delivery',
				heading: '1. Order Processing & Delivery',
				paragraphs: [
					'In-stock orders are inspected, carefully packed in climate-safe protective cartons, and dispatched within 1–2 business days.',
				],
				bullets: [
					'Standard insured shipping: 3–6 business days with full door-to-door tracking.',
					'Express courier shipping: 1–2 business days for urgent studio or stage needs.',
					'All acoustic and electric instruments undergo a pre-shipment visual and hardware inspection.',
				],
			},
			{
				id: 'returns-and-exchanges',
				heading: '2. 30-Day Return Window',
				paragraphs: [
					'If an instrument or piece of studio gear is not the right fit, you may request a return or exchange within 30 days of delivery provided the item is in original condition with all accessories and packaging.',
				],
			},
			{
				id: 'damaged-shipments',
				heading: '3. Damaged or Defective Items',
				paragraphs: [
					`In the rare event an item arrives damaged in transit, contact ${supportEmail} within 48 hours with your order number and photos of the packaging so we can arrange an immediate replacement at zero cost.`,
				],
			},
		],
	};
}
