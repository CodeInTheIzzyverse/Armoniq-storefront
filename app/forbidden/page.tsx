import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { Section } from '@/components/Layout';
import '@/components/Info/Info.scss';

export const metadata: Metadata = {
	title: 'Access Denied',
	description: 'You do not have permission to access this resource.',
	robots: { index: false, follow: false },
};

export default function ForbiddenPage() {
	return (
		<main id="main-content" tabIndex={-1}>
			<Section containerSize="narrow" variant="compact">
				<div className="sf-info-card" role="alert">
					<span className="sf-info-eyebrow font-mono">
						<ShieldAlert size={14} aria-hidden="true" />
						<span>403 — Forbidden</span>
					</span>
					<h1>Access denied</h1>
					<p className="sf-store-info__description">
						You do not have permission to view this page or perform
						this action. Sign in with an authorized account or
						return to the storefront.
					</p>
					<div className="sf-contact-confirmation__actions">
						<Link
							href={STORE_ROUTES.HOME}
							className="sf-info-btn"
						>
							Return to Homepage
						</Link>
						<Link
							href={STORE_ROUTES.LOGIN}
							className="sf-info-btn sf-info-btn--secondary"
						>
							Sign In
						</Link>
					</div>
				</div>
			</Section>
		</main>
	);
}
