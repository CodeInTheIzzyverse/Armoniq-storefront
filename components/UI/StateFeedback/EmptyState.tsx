import type { ReactNode } from 'react';
import Link from 'next/link';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import './StateFeedback.scss';

export interface EmptyStateProps {
	title: string;
	description: string;
	icon?: ReactNode;
	actionLabel?: string;
	actionHref?: string;
	onAction?: () => void;
	secondaryLabel?: string;
	secondaryHref?: string;
	className?: string;
}

export function EmptyState({
	title,
	description,
	icon,
	actionLabel,
	actionHref,
	onAction,
	secondaryLabel,
	secondaryHref,
	className,
}: EmptyStateProps) {
	const hasActions = Boolean(
		(actionLabel && (actionHref || onAction)) ||
			(secondaryLabel && secondaryHref),
	);

	return (
		<section className={cn('sf-state-card', className)}>
			<span className="sf-state-card__icon" aria-hidden="true">
				{icon ?? <Inbox size={24} />}
			</span>
			<h2 className="sf-state-card__title">{title}</h2>
			<p className="sf-state-card__description">{description}</p>
			{hasActions ? (
				<div className="sf-state-card__actions">
					{actionLabel && actionHref ? (
						<Link
							href={actionHref}
							className="sf-state-btn sf-state-btn--primary"
						>
							{actionLabel}
						</Link>
					) : null}
					{actionLabel && !actionHref && onAction ? (
						<button
							type="button"
							className="sf-state-btn sf-state-btn--primary"
							onClick={onAction}
						>
							{actionLabel}
						</button>
					) : null}
					{secondaryLabel && secondaryHref ? (
						<Link
							href={secondaryHref}
							className="sf-state-btn sf-state-btn--secondary"
						>
							{secondaryLabel}
						</Link>
					) : null}
				</div>
			) : null}
		</section>
	);
}
