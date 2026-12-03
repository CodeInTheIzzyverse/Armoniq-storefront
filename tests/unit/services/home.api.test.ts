import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	formatCurrency,
	formatDate,
	sanitizeNavigationHref,
} from '@/lib/formatters';
import { apiClient } from '@/services/api/client';
import { homeApi } from '@/services/api/home.api';

describe('formatters & homeApi', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe('formatCurrency & formatDate & sanitizeNavigationHref', () => {
		it('formats USD, COP, invalid currency, and non-finite amounts safely', () => {
			expect(formatCurrency(849.99, 'USD')).toBe('$849.99');
			expect(formatCurrency(150000, 'COP')).toContain('150,000');
			expect(formatCurrency(Number.NaN, 'USD')).toBe('$0.00');
			expect(formatCurrency(42, 'INVALID_CODE')).toBe('$42.00');
		});

		it('formats valid ISO dates and returns empty string for invalid dates', () => {
			expect(formatDate('2026-11-30T12:00:00.000Z')).toBe('Nov 30, 2026');
			expect(formatDate(undefined)).toBe('');
			expect(formatDate('not-a-date')).toBe('');
		});

		it('sanitizes relative and external navigation links while blocking unsafe URLs', () => {
			expect(sanitizeNavigationHref('/products?category=guitars')).toEqual({
				href: '/products?category=guitars',
				isExternal: false,
			});
			expect(sanitizeNavigationHref('https://armoniq.com/promo')).toEqual({
				href: 'https://armoniq.com/promo',
				isExternal: true,
			});
			expect(sanitizeNavigationHref('//evil.com')).toBeNull();
			expect(sanitizeNavigationHref('javascript:alert(1)')).toBeNull();
			expect(sanitizeNavigationHref('   ')).toBeNull();
			expect(sanitizeNavigationHref(undefined)).toBeNull();
		});
	});

	describe('homeApi', () => {
		it('fetches and sorts active slides by order', async () => {
			vi.spyOn(apiClient, 'get').mockResolvedValue({
				data: [
					{ id: '2', title: 'Second', image: 'https://a.com/2.jpg', order: 2, isActive: true },
					{ id: '1', title: 'First', image: 'https://a.com/1.jpg', order: 1, isActive: true },
				],
			});

			const slides = await homeApi.getActiveSlides();
			expect(slides.map((s) => s.id)).toEqual(['1', '2']);
		});

		it('fetches and sorts active banners by position', async () => {
			vi.spyOn(apiClient, 'get').mockResolvedValue({
				data: [
					{ id: 'b2', title: 'B2', image: 'https://a.com/b2.jpg', position: 3, isActive: true },
					{ id: 'b1', title: 'B1', image: 'https://a.com/b1.jpg', position: 1, isActive: true },
				],
			});

			const banners = await homeApi.getActiveBanners();
			expect(banners.map((b) => b.id)).toEqual(['b1', 'b2']);
		});

		it('fetches featured products, active categories, and recent blog posts', async () => {
			const getSpy = vi.spyOn(apiClient, 'get');
			getSpy
				.mockResolvedValueOnce({
					data: [{ id: 'p1', name: 'Strat', slug: 'strat', price: 899, stock: 5, images: [], categoryId: 'c1', rating: 4.9, reviewCount: 10, isFeatured: true, isActive: true }],
				})
				.mockResolvedValueOnce({
					data: [
						{ id: 'c1', name: 'Guitars', slug: 'guitars', isActive: true },
						{ id: 'c2', name: 'Hidden', slug: 'hidden', isActive: false },
					],
				})
				.mockResolvedValueOnce({
					data: {
						data: [
							{ id: 'post1', authorId: 'u1', title: 'Tone Guide', slug: 'tone-guide', content: '...', status: 'published', tags: ['Tone'], createdAt: '2026-11-30T10:00:00.000Z', updatedAt: '2026-11-30T10:00:00.000Z' },
						],
						meta: { page: 1, limit: 3, total: 1, pages: 1, hasNextPage: false, hasPreviousPage: false },
					},
				});

			const products = await homeApi.getFeaturedProducts(4);
			const categories = await homeApi.getCategories();
			const posts = await homeApi.getRecentBlogPosts(3);

			expect(products).toHaveLength(1);
			expect(categories).toHaveLength(1);
			expect(categories[0].slug).toBe('guitars');
			expect(posts).toHaveLength(1);
			expect(posts[0].slug).toBe('tone-guide');
		});
	});
});
