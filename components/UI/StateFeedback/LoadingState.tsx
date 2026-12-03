import { cn } from '@/lib/utils';
import './StateFeedback.scss';

export type LoadingStateVariant = 'page' | 'section' | 'cards' | 'inline';

export interface LoadingStateProps {
	variant?: LoadingStateVariant;
	label?: string;
	cardCount?: number;
	className?: string;
}

export function LoadingState({
	variant = 'section',
	label = 'Loading Armoniq Storefront',
	cardCount = 3,
	className,
}: LoadingStateProps) {
	const safeCardCount = Math.max(1, Math.min(cardCount, 6));

	if (variant === 'inline') {
		return (
			<div
				className={cn('sf-loading sf-loading--inline', className)}
				role="progressbar"
				aria-label={label}
				aria-busy="true"
			>
				<span className="sf-loading__spinner" aria-hidden="true" />
				<p className="sf-loading__label">{label}</p>
			</div>
		);
	}

	return (
		<div
			className={cn('sf-loading', className)}
			role="progressbar"
			aria-label={label}
			aria-busy="true"
		>
			<span className="sr-only">{label}</span>

			{variant === 'page' ? (
				<div
					className="sf-loading__hero sf-skeleton"
					aria-hidden="true"
				/>
			) : null}

			{variant === 'section' ? (
				<div className="sf-loading__card" aria-hidden="true">
					<div className="sf-loading__line sf-loading__line--short sf-skeleton" />
					<div className="sf-loading__line sf-loading__line--wide sf-skeleton" />
					<div className="sf-loading__line sf-skeleton" />
				</div>
			) : (
				<div className="sf-loading__grid" aria-hidden="true">
					{Array.from({ length: safeCardCount }, (_, index) => (
						<div key={index} className="sf-loading__card">
							<div className="sf-loading__media sf-skeleton" />
							<div className="sf-loading__line sf-loading__line--wide sf-skeleton" />
							<div className="sf-loading__line sf-loading__line--short sf-skeleton" />
						</div>
					))}
				</div>
			)}
		</div>
	);
}
