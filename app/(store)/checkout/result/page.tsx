import { Suspense } from 'react';
import { PaymentResultView } from '@/components/Checkout';
import { Section } from '@/components/Layout';
import { LoadingState } from '@/components/UI';

export default function CheckoutResultPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Suspense
				fallback={
					<Section containerSize="narrow" variant="compact">
						<LoadingState
							variant="section"
							label="Loading payment result"
						/>
					</Section>
				}
			>
				<PaymentResultView />
			</Suspense>
		</main>
	);
}
