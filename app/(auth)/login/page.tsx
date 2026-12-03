import { Suspense } from 'react';
import { LoginForm } from '@/components/Auth';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function LoginPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="narrow" variant="compact">
						<LoadingState variant="section" label="Loading sign in" />
					</Section>
				}
			>
				<LoginForm />
			</Suspense>
		</main>
	);
}
