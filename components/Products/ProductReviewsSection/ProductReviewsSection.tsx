'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Edit2, MessageSquare, Star, Trash2 } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import {
	useCreateReview,
	useDeleteReview,
	useProductReviews,
	useProductReviewSummary,
	useUpdateReview,
} from '@/hooks/useProductDetail';
import { formatDate } from '@/lib/formatters';
import { ApiClientError } from '@/services/api/api-error';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { CatalogPagination } from '@/components/Catalog/CatalogPagination/CatalogPagination';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import type { Product } from '@/types/home/home.types';
import type { Review } from '@/types/reviews/review.types';
import { ProductRatingSummary } from '../ProductRatingSummary/ProductRatingSummary';
import './ProductReviewsSection.scss';

export interface ProductReviewsSectionProps {
	product: Product;
}

interface ReviewFormProps {
	initialRating?: number;
	initialTitle?: string;
	initialComment?: string;
	submitLabel: string;
	isSubmitting: boolean;
	errorMessage?: string | null;
	onSubmit: (values: {
		rating: number;
		title: string;
		comment?: string;
	}) => void;
	onCancel?: () => void;
}

function ReviewForm({
	initialRating = 5,
	initialTitle = '',
	initialComment = '',
	submitLabel,
	isSubmitting,
	errorMessage,
	onSubmit,
	onCancel,
}: ReviewFormProps) {
	const [rating, setRating] = useState(initialRating);
	const [title, setTitle] = useState(initialTitle);
	const [comment, setComment] = useState(initialComment);
	const [validationError, setValidationError] = useState<string | null>(null);

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmedTitle = title.trim();
		if (!trimmedTitle) {
			setValidationError('Please enter a short headline for your review.');
			return;
		}
		setValidationError(null);
		onSubmit({
			rating,
			title: trimmedTitle,
			comment: comment.trim() || undefined,
		});
	};

	const activeError = validationError || errorMessage;

	return (
		<form className="sf-review-form" onSubmit={handleSubmit}>
			<fieldset className="sf-review-form__rating-group">
				<legend className="sf-review-form__label">Your rating</legend>
				<div className="sf-review-form__stars">
					{[1, 2, 3, 4, 5].map((star) => (
						<button
							key={star}
							type="button"
							className={
								star <= rating
									? 'sf-review-form__star-btn sf-review-form__star-btn--active'
									: 'sf-review-form__star-btn'
							}
							aria-label={`Rate ${star} out of 5 stars`}
							aria-pressed={star === rating}
							onClick={() => setRating(star)}
						>
							<Star
								size={20}
								fill={star <= rating ? 'currentColor' : 'none'}
								aria-hidden="true"
							/>
						</button>
					))}
				</div>
			</fieldset>

			<div className="sf-review-form__field">
				<label
					htmlFor="review-title-input"
					className="sf-review-form__label"
				>
					Review headline
				</label>
				<input
					id="review-title-input"
					type="text"
					maxLength={100}
					value={title}
					onChange={(event) => setTitle(event.target.value)}
					placeholder="Summarize your experience..."
					className="sf-review-form__input"
					required
				/>
			</div>

			<div className="sf-review-form__field">
				<label
					htmlFor="review-comment-input"
					className="sf-review-form__label"
				>
					Detailed review (optional)
				</label>
				<textarea
					id="review-comment-input"
					rows={3}
					value={comment}
					onChange={(event) => setComment(event.target.value)}
					placeholder="Share details about tone, build quality, or studio performance..."
					className="sf-review-form__textarea"
				/>
			</div>

			{activeError ? (
				<p className="sf-review-form__error" role="alert">
					{activeError}
				</p>
			) : null}

			<div className="sf-review-form__actions">
				<button
					type="submit"
					className="sf-review-form__submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? 'Saving...' : submitLabel}
				</button>
				{onCancel ? (
					<button
						type="button"
						className="sf-review-form__cancel"
						onClick={onCancel}
					>
						Cancel
					</button>
				) : null}
			</div>
		</form>
	);
}

export function ProductReviewsSection({
	product,
}: ProductReviewsSectionProps) {
	const [page, setPage] = useState(1);
	const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
	const [deletingReviewId, setDeletingReviewId] = useState<string | null>(
		null,
	);
	const [formError, setFormError] = useState<string | null>(null);

	const authStatus = useAuthStore((state) => state.status);
	const authUser = useAuthStore((state) => state.user);
	const addToast = useUiStore((state) => state.addToast);

	const isAuthenticated = authStatus === 'authenticated' && Boolean(authUser);

	const { data: summary } = useProductReviewSummary(product.id);
	const {
		data: reviewsResponse,
		isLoading,
		isError,
		refetch,
	} = useProductReviews(product.id, page, 6);

	const createMutation = useCreateReview(product.id, product.slug);
	const updateMutation = useUpdateReview(product.slug);
	const deleteMutation = useDeleteReview(product.slug);

	const reviews = reviewsResponse?.data ?? [];
	const meta = reviewsResponse?.meta;

	const userHasReviewed = Boolean(
		isAuthenticated &&
			authUser &&
			reviews.some((review) => review.userId === authUser.id),
	);

	const handleCreate = (values: {
		rating: number;
		title: string;
		comment?: string;
	}) => {
		setFormError(null);
		createMutation.mutate(values, {
			onSuccess: () => {
				addToast({
					title: 'Review submitted',
					description: 'Thank you for sharing your feedback!',
					variant: 'success',
				});
			},
			onError: (err) => {
				const message =
					err instanceof ApiClientError
						? err.message
						: 'Could not submit your review. Please try again.';
				setFormError(message);
			},
		});
	};

	const handleUpdate = (
		review: Review,
		values: { rating: number; title: string; comment?: string },
	) => {
		setFormError(null);
		updateMutation.mutate(
			{ reviewId: review.id, payload: values },
			{
				onSuccess: () => {
					setEditingReviewId(null);
					addToast({
						title: 'Review updated',
						description: 'Your changes have been saved.',
						variant: 'success',
					});
				},
				onError: (err) => {
					const message =
						err instanceof ApiClientError
							? err.message
							: 'Could not update your review.';
					setFormError(message);
				},
			},
		);
	};

	const handleDelete = (reviewId: string) => {
		deleteMutation.mutate(reviewId, {
			onSuccess: () => {
				setDeletingReviewId(null);
				addToast({
					title: 'Review deleted',
					description: 'Your review has been removed.',
					variant: 'info',
				});
			},
			onError: () => {
				addToast({
					title: 'Unable to delete review',
					description: 'Please try again in a moment.',
					variant: 'error',
				});
			},
		});
	};

	return (
		<section
			id="product-reviews"
			className="sf-reviews"
			aria-labelledby="product-reviews-heading"
		>
			<div className="sf-reviews__header">
				<span className="sf-home-section__eyebrow font-mono">
					<MessageSquare size={13} aria-hidden="true" />
					<span>Verified Musicians</span>
				</span>
				<h2 id="product-reviews-heading">Customer Reviews</h2>
			</div>

			<ProductRatingSummary
				summary={summary}
				fallbackRating={product.rating}
				fallbackReviewCount={product.reviewCount}
			/>

			<div className="sf-reviews__composer">
				{!isAuthenticated ? (
					<div className="sf-reviews__signin-prompt">
						<p>
							Own the <strong>{product.name}</strong>? Sign in to
							share your review with fellow musicians.
						</p>
						<Link
							href={STORE_ROUTES.LOGIN}
							className="sf-review-form__submit"
						>
							Sign in to write a review
						</Link>
					</div>
				) : !userHasReviewed && !editingReviewId ? (
					<div className="sf-reviews__form-card">
						<h3 className="sf-reviews__form-title">
							Write a Review
						</h3>
						<ReviewForm
							submitLabel="Submit Review"
							isSubmitting={createMutation.isPending}
							errorMessage={formError}
							onSubmit={handleCreate}
						/>
					</div>
				) : null}
			</div>

			{isLoading ? (
				<LoadingState variant="section" label="Loading customer reviews" />
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load reviews"
					message="Please try again to read customer reviews."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && reviews.length === 0 ? (
				<EmptyState
					title="No reviews yet"
					description="Be the first musician to review this instrument."
				/>
			) : null}

			{!isLoading && !isError && reviews.length > 0 ? (
				<>
					<ul className="sf-reviews__list">
						{reviews.map((review) => {
							const isOwner = Boolean(
								isAuthenticated &&
									authUser &&
									(authUser.id === review.userId ||
										authUser.role === 'ADMIN'),
							);
							const authorName = review.author
								? `${review.author.firstName} ${review.author.lastName}`.trim()
								: 'Armoniq Musician';
							const isEditing = editingReviewId === review.id;
							const isConfirmingDelete =
								deletingReviewId === review.id;

							return (
								<li key={review.id} className="sf-review-card">
									{isEditing ? (
										<ReviewForm
											initialRating={review.rating}
											initialTitle={review.title}
											initialComment={
												review.comment ?? ''
											}
											submitLabel="Save Changes"
											isSubmitting={
												updateMutation.isPending
											}
											errorMessage={formError}
											onSubmit={(values) =>
												handleUpdate(review, values)
											}
											onCancel={() => {
												setEditingReviewId(null);
												setFormError(null);
											}}
										/>
									) : (
										<>
											<div className="sf-review-card__top">
												<div>
													<div
														className="sf-review-card__stars"
														aria-label={`${review.rating} out of 5 stars`}
													>
														{[1, 2, 3, 4, 5].map(
															(star) => (
																<Star
																	key={star}
																	size={14}
																	className={
																		star <=
																		review.rating
																			? 'sf-rating-summary__star sf-rating-summary__star--filled'
																			: 'sf-rating-summary__star'
																	}
																	fill={
																		star <=
																		review.rating
																			? 'currentColor'
																			: 'none'
																	}
																	aria-hidden="true"
																/>
															),
														)}
													</div>
													<h3 className="sf-review-card__title">
														{review.title}
													</h3>
												</div>

												{isOwner ? (
													<div className="sf-review-card__owner-actions">
														<button
															type="button"
															className="sf-review-card__action-btn"
															aria-label={`Edit review ${review.title}`}
															onClick={() => {
																setEditingReviewId(
																	review.id,
																);
																setFormError(
																	null,
																);
															}}
														>
															<Edit2
																size={14}
																aria-hidden="true"
															/>
															<span>Edit</span>
														</button>

														{isConfirmingDelete ? (
															<button
																type="button"
																className="sf-review-card__action-btn sf-review-card__action-btn--danger"
																disabled={
																	deleteMutation.isPending
																}
																onClick={() =>
																	handleDelete(
																		review.id,
																	)
																}
															>
																Confirm delete
															</button>
														) : (
															<button
																type="button"
																className="sf-review-card__action-btn sf-review-card__action-btn--danger"
																aria-label={`Delete review ${review.title}`}
																onClick={() =>
																	setDeletingReviewId(
																		review.id,
																	)
																}
															>
																<Trash2
																	size={14}
																	aria-hidden="true"
																/>
																<span>
																	Delete
																</span>
															</button>
														)}
													</div>
												) : null}
											</div>

											{review.comment ? (
												<p className="sf-review-card__comment">
													{review.comment}
												</p>
											) : null}

											<div className="sf-review-card__meta">
												<span>{authorName}</span>
												<time
													dateTime={review.createdAt}
												>
													{formatDate(
														review.createdAt,
													)}
												</time>
											</div>
										</>
									)}
								</li>
							);
						})}
					</ul>

					{meta ? (
						<CatalogPagination
							page={meta.page}
							totalPages={meta.pages}
							totalItems={meta.total}
							limit={meta.limit}
							onPageChange={setPage}
						/>
					) : null}
				</>
			) : null}
		</section>
	);
}
