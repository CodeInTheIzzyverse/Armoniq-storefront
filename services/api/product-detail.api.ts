import { API_ENDPOINTS } from '@/constants/routes';
import type { PaginatedResponse, Product } from '@/types/home/home.types';
import type {
	CreateReviewPayload,
	Review,
	ReviewSummary,
	UpdateReviewPayload,
} from '@/types/reviews/review.types';
import { apiClient } from './client';

export const productDetailApi = {
	async getProductBySlug(slug: string): Promise<Product> {
		const { data } = await apiClient.get<Product>(
			API_ENDPOINTS.PRODUCTS.BY_SLUG(slug),
		);
		return data;
	},

	async getReviews(
		productId: string,
		page = 1,
		limit = 6,
	): Promise<PaginatedResponse<Review>> {
		const { data } = await apiClient.get<PaginatedResponse<Review>>(
			API_ENDPOINTS.REVIEWS.BY_PRODUCT(productId),
			{ params: { page, limit } },
		);
		return data;
	},

	async getReviewSummary(productId: string): Promise<ReviewSummary> {
		const { data } = await apiClient.get<ReviewSummary>(
			API_ENDPOINTS.REVIEWS.SUMMARY(productId),
		);
		return data;
	},

	async createReview(
		productId: string,
		payload: CreateReviewPayload,
	): Promise<Review> {
		const { data } = await apiClient.post<Review>(
			API_ENDPOINTS.REVIEWS.BY_PRODUCT(productId),
			payload,
		);
		return data;
	},

	async updateReview(
		reviewId: string,
		payload: UpdateReviewPayload,
	): Promise<Review> {
		const { data } = await apiClient.patch<Review>(
			API_ENDPOINTS.REVIEWS.BY_ID(reviewId),
			payload,
		);
		return data;
	},

	async deleteReview(reviewId: string): Promise<void> {
		await apiClient.delete(API_ENDPOINTS.REVIEWS.BY_ID(reviewId));
	},

	async addToServerCart(productId: string, quantity: number): Promise<void> {
		await apiClient.post(API_ENDPOINTS.CART.ITEMS, {
			productId,
			quantity,
		});
	},

	async addServerFavorite(productId: string): Promise<void> {
		await apiClient.post(API_ENDPOINTS.FAVORITES.ITEM(productId));
	},

	async removeServerFavorite(productId: string): Promise<void> {
		await apiClient.delete(API_ENDPOINTS.FAVORITES.ITEM(productId));
	},
};
