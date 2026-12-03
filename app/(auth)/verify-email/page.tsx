import { Suspense } from 'react';
import { VerifyEmailView } from '@/components/Auth';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function VerifyEmailPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="narrow" variant="compact">
						<LoadingState
							variant="inline"
							label="Preparing verification..."
						/>
					</Section>
				}
			>
				<VerifyEmailView />
			</Suspense>
		</main>
	);
}
