'use client';

import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { ApiClientError } from '@/services/api/api-error';
import { productDetailApi } from '@/services/api/product-detail.api';
import type { PaginatedResponse, Product } from '@/types/home/home.types';
import type {
	CreateReviewPayload,
	Review,
	ReviewSummary,
	UpdateReviewPayload,
} from '@/types/reviews/review.types';

export function useProductBySlug(slug: string) {
	return useQuery<Product>({
		queryKey: QUERY_KEYS.products.detail(slug),
		queryFn: () => productDetailApi.getProductBySlug(slug),
		staleTime: 60_000,
		retry: (failureCount, error) => {
			if (error instanceof ApiClientError && error.statusCode === 404) {
				return false;
			}
			return failureCount < 1;
		},
		enabled: Boolean(slug),
	});
}

export function useProductReviews(
	productId: string | undefined,
	page = 1,
	limit = 6,
) {
	return useQuery<PaginatedResponse<Review>>({
		queryKey: QUERY_KEYS.reviews.byProduct(productId ?? '', {
			page,
			limit,
		}),
		queryFn: () =>
			productDetailApi.getReviews(productId as string, page, limit),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
		retry: 1,
		enabled: Boolean(productId),
	});
}

export function useProductReviewSummary(productId: string | undefined) {
	return useQuery<ReviewSummary>({
		queryKey: QUERY_KEYS.reviews.summary(productId ?? ''),
		queryFn: () => productDetailApi.getReviewSummary(productId as string),
		staleTime: 30_000,
		retry: 1,
		enabled: Boolean(productId),
	});
}

export function useCreateReview(productId: string, slug: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: CreateReviewPayload) =>
			productDetailApi.createReview(productId, payload),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.reviews.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.detail(slug),
			});
		},
	});
}

export function useUpdateReview(slug: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			reviewId,
			payload,
		}: {
			reviewId: string;
			payload: UpdateReviewPayload;
		}) => productDetailApi.updateReview(reviewId, payload),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.reviews.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.detail(slug),
			});
		},
	});
}

export function useDeleteReview(slug: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (reviewId: string) =>
			productDetailApi.deleteReview(reviewId),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.reviews.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.products.detail(slug),
			});
		},
	});
}
