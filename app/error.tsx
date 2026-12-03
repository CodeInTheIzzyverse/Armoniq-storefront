'use client';

import { Section, Stack } from '@/components/Layout';

export interface GlobalErrorProps {
	error: Error & { digest?: string };
	reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section containerSize="narrow">
				<Stack gap="md" align="start">
					<h1>Something went wrong</h1>
					<p>
						{error.message ||
							'An unexpected error occurred while loading Armoniq.'}
					</p>
					<button
						type="button"
						onClick={reset}
						className="sf-btn-primary"
					>
						Try again
					</button>
				</Stack>
			</Section>
		</main>
	);
}
