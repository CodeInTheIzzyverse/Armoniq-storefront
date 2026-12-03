'use client';

import { Section } from '@/components/Layout';
import { ErrorState } from '@/components/UI';

export interface GlobalErrorProps {
	error: Error & { digest?: string };
	reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section containerSize="narrow">
				<ErrorState
					asPageHeading
					title="Something went wrong"
					message={
						error.message ||
						'An unexpected error occurred while loading Armoniq.'
					}
					onRetry={reset}
				/>
			</Section>
		</main>
	);
}
