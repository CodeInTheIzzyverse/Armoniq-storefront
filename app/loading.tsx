import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function Loading() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section variant="compact">
				<LoadingState
					variant="page"
					label="Loading Armoniq Storefront"
				/>
			</Section>
		</main>
	);
}
