import { Suspense } from 'react';
import { ProductCatalogView } from '@/components/Catalog';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function ProductsPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="wide" variant="compact">
						<LoadingState variant="page" label="Loading catalog" />
					</Section>
				}
			>
				<ProductCatalogView />
			</Suspense>
		</main>
	);
}
