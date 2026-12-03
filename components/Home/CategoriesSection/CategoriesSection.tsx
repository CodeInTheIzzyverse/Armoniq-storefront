'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass, Layers } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useCategories } from '@/hooks/useHomeData';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import type { Category } from '@/types/home/home.types';
import './CategoriesSection.scss';

function CategoryTile({ category }: { category: Category }) {
	const [imageFailed, setImageFailed] = useState(false);
	const imageUrl = sanitizeExternalUrl(category.image);
	const showImage = Boolean(imageUrl && !imageFailed);

	return (
		<Link
			href={`${STORE_ROUTES.CATEGORIES}/${encodeURIComponent(category.slug)}`}
			className="sf-category-card"
		>
			<div className="sf-category-card__media">
				{showImage && imageUrl ? (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={imageUrl}
						alt={category.name}
						className="sf-category-card__image"
						loading="lazy"
						decoding="async"
						onError={() => setImageFailed(true)}
					/>
				) : (
					<span
						className="sf-category-card__fallback"
						aria-hidden="true"
					>
						<Layers size={28} />
					</span>
				)}
				<div className="sf-category-card__scrim" aria-hidden="true" />
			</div>

			<div className="sf-category-card__content">
				<h3 className="sf-category-card__title">{category.name}</h3>
				{category.description ? (
					<p className="sf-category-card__description">
						{category.description}
					</p>
				) : null}
				<span className="sf-category-card__cta">
					<span>Explore</span>
					<ArrowRight size={14} aria-hidden="true" />
				</span>
			</div>
		</Link>
	);
}

export function CategoriesSection() {
	const { data: categories, isLoading, isError, refetch } = useCategories();

	return (
		<Section containerSize="wide" aria-labelledby="categories-heading">
			<div className="sf-home-section__header">
				<div className="sf-home-section__heading-group">
					<span className="sf-home-section__eyebrow font-mono">
						<Compass size={13} aria-hidden="true" />
						<span>Shop by Family</span>
					</span>
					<h2 id="categories-heading">Browse Categories</h2>
				</div>
				<Link
					href={STORE_ROUTES.CATEGORIES}
					className="sf-home-section__link"
				>
					<span>All categories</span>
					<ArrowRight size={16} aria-hidden="true" />
				</Link>
			</div>

			{isLoading ? (
				<LoadingState
					variant="cards"
					cardCount={4}
					label="Loading categories"
				/>
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load categories"
					message="Please try again to browse instrument categories."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && (!categories || categories.length === 0) ? (
				<EmptyState
					title="Categories coming soon"
					description="Our instrument catalog is being organized. Explore all available products in the meantime."
					actionLabel="View Products"
					actionHref={STORE_ROUTES.PRODUCTS}
				/>
			) : null}

			{!isLoading && !isError && categories && categories.length > 0 ? (
				<div className="sf-categories-grid">
					{categories.slice(0, 8).map((category) => (
						<CategoryTile key={category.id} category={category} />
					))}
				</div>
			) : null}
		</Section>
	);
}
