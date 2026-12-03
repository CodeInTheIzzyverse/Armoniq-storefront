import Link from 'next/link';
import { Compass, Home, Music2 } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import './StateFeedback.scss';

export interface NotFoundStateProps {
	title?: string;
	description?: string;
	primaryHref?: string;
	primaryLabel?: string;
	secondaryHref?: string;
	secondaryLabel?: string;
	className?: string;
}

export function NotFoundState({
	title = 'Page not found',
	description = 'The page or instrument you requested could not be found. Explore our catalog or return to the homepage.',
	primaryHref = STORE_ROUTES.HOME,
	primaryLabel = 'Return to Homepage',
	secondaryHref = STORE_ROUTES.PRODUCTS,
	secondaryLabel = 'Browse Instruments',
	className,
}: NotFoundStateProps) {
	return (
		<section className={cn('sf-state-card animate-fade-up', className)}>
			<span
				className="sf-state-card__icon sf-state-card__icon--brand"
				aria-hidden="true"
			>
				<Music2 size={24} />
			</span>
			<p className="sf-state-card__code text-gradient font-mono">404</p>
			<h1 className="sf-state-card__title">{title}</h1>
			<p className="sf-state-card__description">{description}</p>
			<div className="sf-state-card__actions">
				<Link
					href={primaryHref}
					className="sf-state-btn sf-state-btn--primary"
				>
					<Home size={16} aria-hidden="true" />
					<span>{primaryLabel}</span>
				</Link>
				<Link
					href={secondaryHref}
					className="sf-state-btn sf-state-btn--secondary"
				>
					<Compass size={16} aria-hidden="true" />
					<span>{secondaryLabel}</span>
				</Link>
			</div>
		</section>
	);
}
