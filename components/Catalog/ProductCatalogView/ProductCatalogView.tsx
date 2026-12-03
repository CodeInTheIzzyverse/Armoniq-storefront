'use client';

import { useCallback, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
	buildCatalogSearchParams,
	countActiveFilters,
	DEFAULT_CATALOG_FILTERS,
	parseCatalogSearchParams,
	toProductsApiParams,
} from '@/lib/catalog-query';
import { useCategories } from '@/hooks/useHomeData';
import { useProductsQuery, useSubcategories } from '@/hooks/useCatalog';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { Section } from '@/components/Layout';
import { ProductCard } from '@/components/Products/ProductCard/ProductCard';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import type { CatalogFilters } from '@/types/catalog/catalog.types';
import { CatalogFiltersPanel } from '../CatalogFiltersPanel/CatalogFiltersPanel';
import { CatalogPagination } from '../CatalogPagination/CatalogPagination';
import { CatalogSortBar } from '../CatalogSortBar/CatalogSortBar';
import './ProductCatalogView.scss';

export interface ProductCatalogViewProps {
	eyebrow?: string;
	title?: string;
	description?: string;
	lockedCategoryId?: string;
	mode?: 'catalog' | 'search' | 'category';
}

interface ActiveChip {
	id: string;
	label: string;
	onRemove: () => void;
}

export function ProductCatalogView({
	eyebrow = 'Catalog',
	title = 'Musical Instruments & Studio Gear',
	description = 'Explore curated guitars, synthesizers, pianos, and studio acoustics with live filtering and sorting.',
	lockedCategoryId,
	mode = 'catalog',
}: ProductCatalogViewProps) {
	const router = useRouter();
	const pathname = usePathname() ?? '/products';
	const searchParams = useSearchParams();
	const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

	const { data: categories = [] } = useCategories();
	const { data: subcategories = [] } = useSubcategories();
	const { data: settings } = useStoreSettings();

	const filters = useMemo(
		() => parseCatalogSearchParams(searchParams, lockedCategoryId),
		[searchParams, lockedCategoryId],
	);

	const apiParams = useMemo(
		() => toProductsApiParams(filters, categories),
		[filters, categories],
	);

	const {
		data: response,
		isLoading,
		isFetching,
		isError,
		refetch,
	} = useProductsQuery(apiParams);

	const updateFilters = useCallback(
		(patch: Partial<CatalogFilters>) => {
			const next: CatalogFilters = {
				...filters,
				...patch,
				categoryId: lockedCategoryId ?? patch.categoryId ?? filters.categoryId,
			};
			const nextParams = buildCatalogSearchParams(next, {
				omitCategory: Boolean(lockedCategoryId),
			});
			const queryString = nextParams.toString();
			router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
				scroll: false,
			});
		},
		[filters, lockedCategoryId, pathname, router],
	);

	const resetFilters = useCallback(() => {
		const next: CatalogFilters = {
			...DEFAULT_CATALOG_FILTERS,
			categoryId: lockedCategoryId ?? '',
		};
		const nextParams = buildCatalogSearchParams(next, {
			omitCategory: Boolean(lockedCategoryId),
		});
		const queryString = nextParams.toString();
		router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
			scroll: false,
		});
	}, [lockedCategoryId, pathname, router]);

	const activeFilterCount = countActiveFilters(filters, {
		ignoreCategory: Boolean(lockedCategoryId),
	});

	const products = response?.data ?? [];
	const meta = response?.meta;

	const activeChips: ActiveChip[] = [];
	if (filters.q) {
		activeChips.push({
			id: 'q',
			label: `Search: "${filters.q}"`,
			onRemove: () => updateFilters({ q: '', page: 1 }),
		});
	}
	if (!lockedCategoryId && filters.categoryId) {
		const matchedCategory = categories.find(
			(cat) =>
				cat.id === filters.categoryId ||
				cat.slug.toLowerCase() === filters.categoryId.toLowerCase(),
		);
		activeChips.push({
			id: 'category',
			label: `Category: ${matchedCategory?.name ?? filters.categoryId}`,
			onRemove: () =>
				updateFilters({ categoryId: '', subcategoryId: '', page: 1 }),
		});
	}
	if (filters.subcategoryId) {
		const matchedSub = subcategories.find(
			(sub) => sub.id === filters.subcategoryId,
		);
		activeChips.push({
			id: 'subcategory',
			label: `Subcategory: ${matchedSub?.name ?? filters.subcategoryId}`,
			onRemove: () => updateFilters({ subcategoryId: '', page: 1 }),
		});
	}
	if (filters.minPrice || filters.maxPrice) {
		const priceLabel =
			filters.minPrice && filters.maxPrice
				? `Price: $${filters.minPrice} - $${filters.maxPrice}`
				: filters.minPrice
					? `Price: from $${filters.minPrice}`
					: `Price: up to $${filters.maxPrice}`;
		activeChips.push({
			id: 'price',
			label: priceLabel,
			onRemove: () =>
				updateFilters({ minPrice: '', maxPrice: '', page: 1 }),
		});
	}
	if (filters.minRating !== null) {
		activeChips.push({
			id: 'rating',
			label: `${filters.minRating}+ stars`,
			onRemove: () => updateFilters({ minRating: null, page: 1 }),
		});
	}
	if (filters.inStock) {
		activeChips.push({
			id: 'inStock',
			label: 'In stock only',
			onRemove: () => updateFilters({ inStock: false, page: 1 }),
		});
	}

	const headingText =
		mode === 'search' && filters.q
			? `Search results for "${filters.q}"`
			: title;

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-catalog-hero">
				<span className="sf-catalog-hero__eyebrow font-mono">
					{mode === 'search' ? (
						<Search size={13} aria-hidden="true" />
					) : (
						<SlidersHorizontal size={13} aria-hidden="true" />
					)}
					<span>{eyebrow}</span>
				</span>
				<h1 className="sf-catalog-hero__title">{headingText}</h1>
				<p className="sf-catalog-hero__description">{description}</p>
			</header>

			<div className="sf-catalog-layout">
				<CatalogFiltersPanel
					filters={filters}
					categories={categories}
					subcategories={subcategories}
					activeFilterCount={activeFilterCount}
					lockedCategoryId={lockedCategoryId}
					isOpen={mobileFiltersOpen}
					onChange={updateFilters}
					onReset={resetFilters}
					onCloseMobile={() => setMobileFiltersOpen(false)}
				/>

				<div className="sf-catalog-main">
					<CatalogSortBar
						totalItems={meta?.total ?? products.length}
						sort={filters.sort}
						activeFilterCount={activeFilterCount}
						filtersOpen={mobileFiltersOpen}
						isFetching={isFetching && !isLoading}
						onSortChange={(nextSort) =>
							updateFilters({ sort: nextSort, page: 1 })
						}
						onToggleFilters={() =>
							setMobileFiltersOpen((prev) => !prev)
						}
					/>

					{activeChips.length > 0 ? (
						<ul
							className="sf-catalog-chips"
							aria-label="Active filters"
						>
							{activeChips.map((chip) => (
								<li key={chip.id}>
									<button
										type="button"
										className="sf-catalog-chip"
										onClick={chip.onRemove}
										aria-label={`Remove filter ${chip.label}`}
									>
										<span>{chip.label}</span>
										<X size={13} aria-hidden="true" />
									</button>
								</li>
							))}
						</ul>
					) : null}

					{isLoading ? (
						<LoadingState
							variant="cards"
							cardCount={6}
							label="Loading products"
						/>
					) : null}

					{!isLoading && isError ? (
						<ErrorState
							title="Unable to load products"
							message="We could not retrieve products from the Armoniq catalog right now."
							onRetry={() => {
								void refetch();
							}}
							homeHref=""
						/>
					) : null}

					{!isLoading && !isError && products.length === 0 ? (
						<EmptyState
							title="No matching instruments found"
							description="Try adjusting your search keywords, price range, rating, or category filters."
							actionLabel={
								activeFilterCount > 0
									? 'Clear all filters'
									: undefined
							}
							onAction={
								activeFilterCount > 0 ? resetFilters : undefined
							}
						/>
					) : null}

					{!isLoading && !isError && products.length > 0 ? (
						<>
							<div className="sf-catalog-grid">
								{products.map((product) => (
									<ProductCard
										key={product.id}
										product={product}
										currency={settings?.currency}
									/>
								))}
							</div>

							{meta ? (
								<CatalogPagination
									page={meta.page}
									totalPages={meta.pages}
									totalItems={meta.total}
									limit={meta.limit}
									onPageChange={(nextPage) =>
										updateFilters({ page: nextPage })
									}
								/>
							) : null}
						</>
					) : null}
				</div>
			</div>
		</Section>
	);
}
