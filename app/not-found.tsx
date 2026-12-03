import Link from 'next/link';
import { STORE_ROUTES } from '@/constants/routes';
import { Section, Stack } from '@/components/Layout';

export default function NotFound() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section containerSize="narrow">
				<Stack gap="md" align="start">
					<p className="font-mono">404</p>
					<h1>Page not found</h1>
					<p>
						The page you requested could not be found in the Armoniq
						Storefront.
					</p>
					<Link href={STORE_ROUTES.HOME}>Return to Homepage</Link>
				</Stack>
			</Section>
		</main>
	);
}
