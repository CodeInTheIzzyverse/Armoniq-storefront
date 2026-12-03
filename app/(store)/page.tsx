import {
	Database,
	Layers,
	LayoutGrid,
	Music2,
	ShieldCheck,
	Sliders,
} from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { Grid, Section, Stack } from '@/components/Layout';
import './page.scss';

const FOUNDATION_PILLARS = [
	{
		icon: Layers,
		title: 'Layered SCSS Architecture',
		description:
			'Mobile-first design tokens, cascade layers, responsive mixins, and accessible fluid typography.',
	},
	{
		icon: LayoutGrid,
		title: 'Responsive Layout Primitives',
		description:
			'Reusable Container, Section, Grid, and Stack primitives powered by CSS Grid, Subgrid, and Container Queries.',
	},
	{
		icon: ShieldCheck,
		title: 'Authenticated API Client',
		description:
			'Axios instance configured with HTTP-only cookies, error normalization, and single-flight 401 refresh rotation.',
	},
	{
		icon: Database,
		title: 'TanStack Query Server State',
		description:
			'Centralized query key factory, smart retry policies, and synchronized caching across storefront views.',
	},
	{
		icon: Sliders,
		title: 'Zustand Client Stores',
		description:
			'Dedicated stores for customer auth, persistent cart, favorites, theme preferences, and toast notifications.',
	},
] as const;

export default function StorefrontHomePage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section variant="hero">
				<div className="sf-foundation-hero animate-fade-up">
					<Stack gap="md" align="start">
						<span className="sf-foundation-badge font-mono">
							<Music2 size={14} aria-hidden="true" />
							<span>{BRAND.name} Storefront</span>
						</span>
						<h1>
							<span className="text-gradient">
								{BRAND.tagline}
							</span>
						</h1>
						<p className="sf-foundation-subtitle">
							{BRAND.description}
						</p>
					</Stack>
				</div>
			</Section>

			<Section variant="compact" aria-labelledby="foundation-heading">
				<Stack gap="lg">
					<h2 id="foundation-heading">Storefront Foundation</h2>
					<Grid columns={3}>
						{FOUNDATION_PILLARS.map((pillar) => {
							const Icon = pillar.icon;
							return (
								<article
									key={pillar.title}
									className="sf-foundation-card"
								>
									<span
										className="sf-foundation-card__icon"
										aria-hidden="true"
									>
										<Icon size={20} />
									</span>
									<h3 className="sf-foundation-card__title">
										{pillar.title}
									</h3>
									<p className="sf-foundation-card__copy">
										{pillar.description}
									</p>
								</article>
							);
						})}
					</Grid>
				</Stack>
			</Section>
		</main>
	);
}
