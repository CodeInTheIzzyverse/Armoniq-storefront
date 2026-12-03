'use client';

import Link from 'next/link';
import { ArrowRight, Compass, Layers } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useSubcategories } from '@/hooks/useCatalog';
import { useCategories } from '@/hooks/useHomeData';
import { sanitizeExternalUrl } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import './CategoriesDirectory.scss';

export function CategoriesDirectory() {
	const {
		data: categories,
		isLoading,
		isError,
		refetch,
	} = useCategories();
	const { data: subcategories = [] } = useSubcategories();

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-catalog-hero">
				<span className="sf-catalog-hero__eyebrow font-mono">
					<Compass size={13} aria-hidden="true" />
					<span>Categories</span>
				</span>
				<h1 className="sf-catalog-hero__title">
					Explore Instrument Families
				</h1>
				<p className="sf-catalog-hero__description">
					Browse every Armoniq instrument family and jump straight into
					its curated catalog.
				</p>
			</header>

			{isLoading ? (
				<LoadingState
					variant="cards"
					cardCount={6}
					label="Loading categories directory"
				/>
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load categories"
					message="Please try again to browse Armoniq instrument families."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && (!categories || categories.length === 0) ? (
				<EmptyState
					title="No categories available yet"
					description="Explore our full product catalog while categories are being updated."
					actionLabel="Browse All Products"
					actionHref={STORE_ROUTES.PRODUCTS}
				/>
			) : null}

			{!isLoading && !isError && categories && categories.length > 0 ? (
				<div className="sf-cat-dir-grid">
					{categories.map((category) => {
						const imageUrl = sanitizeExternalUrl(category.image);
						const relatedSubs = subcategories.filter(
							(sub) => sub.categoryId === category.id,
						);

						return (
							<article
								key={category.id}
								className="sf-cat-dir-card"
							>
								<Link
									href={`${STORE_ROUTES.CATEGORIES}/${encodeURIComponent(category.slug)}`}
									className="sf-cat-dir-card__media"
								>
									{imageUrl ? (
										// eslint-disable-next-line @next/next/no-img-element
										<img
											src={imageUrl}
											alt={category.name}
											className="sf-cat-dir-card__image"
											loading="lazy"
											decoding="async"
										/>
									) : (
										<span
											className="sf-cat-dir-card__fallback"
											aria-hidden="true"
										>
											<Layers size={28} />
										</span>
									)}
								</Link>

								<div className="sf-cat-dir-card__body">
									<h2 className="sf-cat-dir-card__title">
										<Link
											href={`${STORE_ROUTES.CATEGORIES}/${encodeURIComponent(category.slug)}`}
										>
											{category.name}
										</Link>
									</h2>
									{category.description ? (
										<p className="sf-cat-dir-card__description">
											{category.description}
										</p>
									) : null}

									{relatedSubs.length > 0 ? (
										<div className="sf-cat-dir-card__subs">
											{relatedSubs.map((sub) => (
												<Link
													key={sub.id}
													href={`${STORE_ROUTES.PRODUCTS}?categoryId=${encodeURIComponent(category.id)}&subcategoryId=${encodeURIComponent(sub.id)}`}
													className="sf-cat-dir-card__sub-chip"
												>
													{sub.name}
												</Link>
											))}
										</div>
									) : null}

									<Link
										href={`${STORE_ROUTES.CATEGORIES}/${encodeURIComponent(category.slug)}`}
										className="sf-cat-dir-card__cta"
									>
										<span>Shop {category.name}</span>
										<ArrowRight
											size={15}
											aria-hidden="true"
										/>
									</Link>
								</div>
							</article>
						);
					})}
				</div>
			) : null}
		</Section>
	);
}
