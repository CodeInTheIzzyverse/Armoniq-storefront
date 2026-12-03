import { Section } from '@/components/Layout';

export default function Loading() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section variant="compact">
				<p role="status" aria-live="polite">
					Loading Armoniq Storefront...
				</p>
			</Section>
		</main>
	);
}
