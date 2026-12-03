'use client';

import { useCategoryBySlug } from '@/hooks/useCatalog';
import { Section } from '@/components/Layout';
import { ErrorState, LoadingState, NotFoundState } from '@/components/UI';
import { ProductCatalogView } from '../ProductCatalogView/ProductCatalogView';

export interface CategoryDetailViewProps {
	slug: string;
}

export function CategoryDetailView({ slug }: CategoryDetailViewProps) {
	const {
		data: category,
		isLoading,
		isError,
		refetch,
	} = useCategoryBySlug(slug);

	if (isLoading) {
		return (
			<Section containerSize="wide" variant="compact">
				<LoadingState variant="page" label="Loading category" />
			</Section>
		);
	}

	if (isError) {
		return (
			<Section containerSize="narrow" variant="compact">
				<ErrorState
					asPageHeading
					title="Unable to load category"
					message="We could not retrieve this instrument category right now."
					onRetry={() => {
						void refetch();
					}}
				/>
			</Section>
		);
	}

	if (!category) {
		return (
			<Section containerSize="narrow" variant="compact">
				<NotFoundState
					title="Category not found"
					description="The instrument category you requested does not exist or is no longer active."
				/>
			</Section>
		);
	}

	return (
		<ProductCatalogView
			mode="category"
			eyebrow="Category"
			title={category.name}
			description={
				category.description ||
				`Explore curated ${category.name} instruments and studio gear.`
			}
			lockedCategoryId={category.id}
		/>
	);
}
