'use client';

import Link from 'next/link';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import './StateFeedback.scss';

export interface ErrorStateProps {
	title?: string;
	message?: string;
	onRetry?: () => void;
	retryLabel?: string;
	homeHref?: string;
	homeLabel?: string;
	asPageHeading?: boolean;
	className?: string;
}

export function ErrorState({
	title = 'Something went wrong',
	message = 'We could not load this part of Armoniq right now. Please try again in a moment.',
	onRetry,
	retryLabel = 'Try again',
	homeHref = STORE_ROUTES.HOME,
	homeLabel = 'Back to Homepage',
	asPageHeading = false,
	className,
}: ErrorStateProps) {
	const HeadingTag = asPageHeading ? 'h1' : 'h2';

	return (
		<section
			className={cn('sf-state-card sf-state-card--error', className)}
			role="alert"
		>
			<span
				className="sf-state-card__icon sf-state-card__icon--danger"
				aria-hidden="true"
			>
				<AlertTriangle size={24} />
			</span>
			<HeadingTag className="sf-state-card__title">{title}</HeadingTag>
			<p className="sf-state-card__description">{message}</p>
			<div className="sf-state-card__actions">
				{onRetry ? (
					<button
						type="button"
						className="sf-state-btn sf-state-btn--primary"
						onClick={onRetry}
					>
						<RefreshCw size={16} aria-hidden="true" />
						<span>{retryLabel}</span>
					</button>
				) : null}
				{homeHref ? (
					<Link
						href={homeHref}
						className="sf-state-btn sf-state-btn--secondary"
					>
						<Home size={16} aria-hidden="true" />
						<span>{homeLabel}</span>
					</Link>
				) : null}
			</div>
		</section>
	);
}
