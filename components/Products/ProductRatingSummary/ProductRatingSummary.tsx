import { Star } from 'lucide-react';
import type { RatingDistribution, ReviewSummary } from '@/types/reviews/review.types';
import './ProductRatingSummary.scss';

export interface ProductRatingSummaryProps {
	summary?: ReviewSummary;
	fallbackRating: number;
	fallbackReviewCount: number;
}

const STAR_LEVELS: readonly (keyof RatingDistribution)[] = [5, 4, 3, 2, 1];

export function ProductRatingSummary({
	summary,
	fallbackRating,
	fallbackReviewCount,
}: ProductRatingSummaryProps) {
	const averageRating = summary?.averageRating ?? fallbackRating;
	const totalReviews = summary?.totalReviews ?? fallbackReviewCount;
	const distribution: RatingDistribution = summary?.distribution ?? {
		1: 0,
		2: 0,
		3: 0,
		4: 0,
		5: 0,
	};

	const roundedStars = Math.round(averageRating);

	return (
		<div className="sf-rating-summary">
			<div className="sf-rating-summary__score">
				<p className="sf-rating-summary__value font-mono">
					{averageRating.toFixed(1)}
				</p>
				<div
					className="sf-rating-summary__stars"
					aria-label={`Rated ${averageRating.toFixed(1)} out of 5 stars`}
				>
					{[1, 2, 3, 4, 5].map((star) => (
						<Star
							key={star}
							size={18}
							className={
								star <= roundedStars
									? 'sf-rating-summary__star sf-rating-summary__star--filled'
									: 'sf-rating-summary__star'
							}
							fill={
								star <= roundedStars ? 'currentColor' : 'none'
							}
							aria-hidden="true"
						/>
					))}
				</div>
				<p className="sf-rating-summary__count">
					Based on{' '}
					<strong className="font-mono">{totalReviews}</strong>{' '}
					{totalReviews === 1 ? 'review' : 'reviews'}
				</p>
			</div>

			<div className="sf-rating-summary__bars">
				{STAR_LEVELS.map((level) => {
					const count = distribution[level] ?? 0;
					const percentage =
						totalReviews > 0
							? Math.round((count / totalReviews) * 100)
							: 0;
					return (
						<div key={level} className="sf-rating-summary__bar-row">
							<span className="sf-rating-summary__bar-label font-mono">
								{level}★
							</span>
							<progress
								className="sf-rating-summary__progress"
								value={count}
								max={Math.max(1, totalReviews)}
								aria-label={`${level} star reviews: ${count} (${percentage}%)`}
							/>
							<span className="sf-rating-summary__bar-count font-mono">
								{count}
							</span>
						</div>
					);
				})}
			</div>
		</div>
	);
}
