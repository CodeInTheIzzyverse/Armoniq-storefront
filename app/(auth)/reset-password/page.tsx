import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/Auth';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function ResetPasswordPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="narrow" variant="compact">
						<LoadingState
							variant="section"
							label="Loading password reset"
						/>
					</Section>
				}
			>
				<ResetPasswordForm />
			</Suspense>
		</main>
	);
}
