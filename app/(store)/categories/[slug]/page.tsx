import { Suspense } from 'react';
import { CategoryDetailView } from '@/components/Catalog';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default async function CategorySlugPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;

	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="wide" variant="compact">
						<LoadingState variant="page" label="Loading category" />
					</Section>
				}
			>
				<CategoryDetailView slug={slug} />
			</Suspense>
		</main>
	);
}
