import { Suspense } from 'react';
import { BlogListingView } from '@/components/Blog';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function BlogPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="wide" variant="compact">
						<LoadingState
							variant="page"
							label="Loading blog articles"
						/>
					</Section>
				}
			>
				<BlogListingView />
			</Suspense>
		</main>
	);
}
