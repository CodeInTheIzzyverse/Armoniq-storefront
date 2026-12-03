'use client';

import Link from 'next/link';
import { Award, Headphones, Music2, ShieldCheck, Truck } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { DEFAULT_STORE_SETTINGS } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import { StoreInfoPanel } from '../StoreInfoPanel/StoreInfoPanel';
import '../Info.scss';

const STORE_PILLARS = [
	{
		id: 'authentic',
		icon: Award,
		title: 'Authentic Instruments',
		description:
			'Every guitar, keyboard, and studio monitor is sourced from authorized distributors and inspected before dispatch.',
	},
	{
		id: 'advice',
		icon: Headphones,
		title: 'Musician-Led Advice',
		description:
			'Get honest guidance on pickups, acoustic treatment, and signal chains from working studio engineers.',
	},
	{
		id: 'shipping',
		icon: Truck,
		title: 'Insured Safe Delivery',
		description:
			'Double-walled instrument packaging with full transit insurance and door-to-door tracking.',
	},
	{
		id: 'warranty',
		icon: ShieldCheck,
		title: 'Backed by Warranty',
		description:
			'Official manufacturer coverage paired with responsive after-sales support from our team.',
	},
] as const;

export function AboutView() {
	const { data: settings = DEFAULT_STORE_SETTINGS } = useStoreSettings();

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-info-hero">
				<span className="sf-info-eyebrow font-mono">
					<Music2 size={13} aria-hidden="true" />
					<span>Our Store</span>
				</span>
				<h1 suppressHydrationWarning>About {settings.storeName}</h1>
				<p suppressHydrationWarning>
					{settings.slogan
						? `${settings.slogan}. `
						: ''}
					{settings.description}
				</p>
			</header>

			<div className="sf-pillars-grid">
				{STORE_PILLARS.map((pillar) => {
					const Icon = pillar.icon;
					return (
						<article key={pillar.id} className="sf-pillar-card">
							<span
								className="sf-store-info__icon"
								aria-hidden="true"
							>
								<Icon size={18} />
							</span>
							<h2>{pillar.title}</h2>
							<p>{pillar.description}</p>
						</article>
					);
				})}
			</div>

			<div className="sf-contact-layout">
				<div className="sf-info-card">
					<h2>Crafted for Stage &amp; Studio</h2>
					<p className="sf-store-info__description">
						At {settings.storeName}, we curate musical instruments
						and acoustic gear built to inspire every session—from
						your first practice amp to flagship studio monitors.
					</p>
					<div className="sf-contact-confirmation__actions">
						<Link
							href={STORE_ROUTES.PRODUCTS}
							className="sf-info-btn"
						>
							Explore Catalog
						</Link>
						<Link
							href={STORE_ROUTES.CONTACT}
							className="sf-info-btn sf-info-btn--secondary"
						>
							Contact Our Team
						</Link>
					</div>
				</div>

				<StoreInfoPanel showPolicyLinks />
			</div>
		</Section>
	);
}
