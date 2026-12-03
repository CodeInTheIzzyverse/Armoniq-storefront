import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '@/services/api/client';
import { productDetailApi } from '@/services/api/product-detail.api';

describe('productDetailApi', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('fetches product detail, paginated reviews, and rating summary', async () => {
		const getSpy = vi.spyOn(apiClient, 'get');
		getSpy
			.mockResolvedValueOnce({ data: { id: 'p1', slug: 'strat' } })
			.mockResolvedValueOnce({
				data: {
					data: [{ id: 'r1', rating: 5, title: 'Great' }],
					meta: { page: 1, limit: 6, total: 1, pages: 1, hasNextPage: false, hasPreviousPage: false },
				},
			})
			.mockResolvedValueOnce({
				data: {
					averageRating: 5,
					totalReviews: 1,
					distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 1 },
				},
			});

		const product = await productDetailApi.getProductBySlug('strat');
		const reviews = await productDetailApi.getReviews('p1', 1, 6);
		const summary = await productDetailApi.getReviewSummary('p1');

		expect(product.slug).toBe('strat');
		expect(reviews.data).toHaveLength(1);
		expect(summary.averageRating).toBe(5);
	});

	it('creates, updates, deletes reviews and syncs cart and favorites', async () => {
		const postSpy = vi
			.spyOn(apiClient, 'post')
			.mockResolvedValue({ data: { id: 'r1', rating: 5, title: 'Awesome' } });
		const patchSpy = vi
			.spyOn(apiClient, 'patch')
			.mockResolvedValue({ data: { id: 'r1', rating: 4, title: 'Updated' } });
		const deleteSpy = vi
			.spyOn(apiClient, 'delete')
			.mockResolvedValue({ data: undefined });

		const created = await productDetailApi.createReview('p1', {
			rating: 5,
			title: 'Awesome',
		});
		const updated = await productDetailApi.updateReview('r1', {
			rating: 4,
			title: 'Updated',
		});
		await productDetailApi.deleteReview('r1');
		await productDetailApi.addToServerCart('p1', 2);
		await productDetailApi.addServerFavorite('p1');
		await productDetailApi.removeServerFavorite('p1');

		expect(created.id).toBe('r1');
		expect(updated.rating).toBe(4);
		expect(postSpy).toHaveBeenCalledTimes(3);
		expect(patchSpy).toHaveBeenCalledTimes(1);
		expect(deleteSpy).toHaveBeenCalledTimes(2);
	});
});
