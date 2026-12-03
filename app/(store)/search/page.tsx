import { Suspense } from 'react';
import { ProductCatalogView } from '@/components/Catalog';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function SearchPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="wide" variant="compact">
						<LoadingState
							variant="page"
							label="Loading search results"
						/>
					</Section>
				}
			>
				<ProductCatalogView
					mode="search"
					eyebrow="Search"
					title="Search Catalog"
					description="Find musical instruments, synthesizers, studio monitors, and accessories across the entire Armoniq catalog."
				/>
			</Suspense>
		</main>
	);
}
