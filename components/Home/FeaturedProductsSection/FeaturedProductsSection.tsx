'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useFeaturedProducts } from '@/hooks/useHomeData';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { Section } from '@/components/Layout';
import { ProductCard } from '@/components/Products/ProductCard/ProductCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import './FeaturedProductsSection.scss';

export interface FeaturedProductsSectionProps {
	limit?: number;
}

export function FeaturedProductsSection({
	limit = 8,
}: FeaturedProductsSectionProps) {
	const {
		data: products,
		isLoading,
		isError,
		refetch,
	} = useFeaturedProducts(limit);
	const { data: settings } = useStoreSettings();

	return (
		<Section
			containerSize="wide"
			aria-labelledby="featured-products-heading"
		>
			<div className="sf-home-section__header">
				<div className="sf-home-section__heading-group">
					<span className="sf-home-section__eyebrow font-mono">
						<Sparkles size={13} aria-hidden="true" />
						<span>Curated Selection</span>
					</span>
					<h2 id="featured-products-heading">Featured Instruments</h2>
				</div>
				<Link
					href={STORE_ROUTES.PRODUCTS}
					className="sf-home-section__link"
				>
					<span>View all instruments</span>
					<ArrowRight size={16} aria-hidden="true" />
				</Link>
			</div>

			{isLoading ? (
				<LoadingState
					variant="cards"
					cardCount={4}
					label="Loading featured instruments"
				/>
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load featured instruments"
					message="Please try again to explore our curated instruments."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && (!products || products.length === 0) ? (
				<EmptyState
					title="No featured instruments yet"
					description="Browse the full catalog to discover guitars, keyboards, synthesizers, and studio gear."
					actionLabel="Explore Catalog"
					actionHref={STORE_ROUTES.PRODUCTS}
				/>
			) : null}

			{!isLoading && !isError && products && products.length > 0 ? (
				<div className="sf-featured-grid">
					{products.map((product) => (
						<ProductCard
							key={product.id}
							product={product}
							currency={settings?.currency}
						/>
					))}
				</div>
			) : null}
		</Section>
	);
}
