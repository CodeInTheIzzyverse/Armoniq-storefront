import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StorefrontHomePage from '@/app/(store)/page';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { API_ENDPOINTS } from '@/constants/routes';
import { apiClient } from '@/services/api/client';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';

describe('Home Page Integration (M3)', () => {
	beforeEach(() => {
		useCartStore.getState().clearCart();
		useFavoritesStore.getState().clearFavorites();
		useUiStore.getState().clearToasts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('hydrates slides, categories, featured products, promo banners, and blog posts end-to-end', async () => {
		vi.spyOn(apiClient, 'get').mockImplementation(async (url: string) => {
			if (url === API_ENDPOINTS.CONTENT.SLIDES_ACTIVE) {
				return {
					data: [
						{
							id: 'slide-1',
							title: 'Armoniq Acoustic Showcase',
							description: 'Hand-built studio instruments.',
							image: 'https://cdn.armoniq.com/hero.jpg',
							ctaText: 'Shop Showcase',
							ctaLink: '/products',
							order: 1,
							isActive: true,
						},
					],
				};
			}
			if (url === API_ENDPOINTS.CATEGORIES.BASE) {
				return {
					data: [
						{
							id: 'cat-1',
							name: 'Synthesizers',
							slug: 'synthesizers',
							description: 'Analog and polyphonic synths.',
							isActive: true,
						},
					],
				};
			}
			if (url === API_ENDPOINTS.PRODUCTS.FEATURED) {
				return {
					data: [
						{
							id: 'prod-1',
							name: 'Roland RD-88 Stage Piano',
							slug: 'roland-rd-88-stage-piano',
							description: 'Portable stage piano with SuperNATURAL sound.',
							price: 1299,
							stock: 4,
							images: [],
							categoryId: 'cat-1',
							rating: 4.9,
							reviewCount: 18,
							isFeatured: true,
							isActive: true,
						},
					],
				};
			}
			if (url === API_ENDPOINTS.CONTENT.BANNERS_ACTIVE) {
				return {
					data: [
						{
							id: 'ban-1',
							title: 'Autumn Studio Drop',
							description: 'Exclusive bundles for producers.',
							image: 'https://cdn.armoniq.com/banner.jpg',
							link: '/products',
							position: 1,
							isActive: true,
						},
					],
				};
			}
			if (url === API_ENDPOINTS.CONTENT.BLOG) {
				return {
					data: {
						data: [
							{
								id: 'post-1',
								authorId: 'a-1',
								title: 'Home Studio Acoustics 101',
								slug: 'home-studio-acoustics-101',
								excerpt: 'Treat your room for accurate monitoring.',
								content: 'Article content',
								status: 'published',
								tags: ['Acoustics'],
								publishedAt: '2026-11-28T12:00:00.000Z',
								createdAt: '2026-11-28T12:00:00.000Z',
								updatedAt: '2026-11-28T12:00:00.000Z',
							},
						],
						meta: {
							page: 1,
							limit: 3,
							total: 1,
							pages: 1,
							hasNextPage: false,
							hasPreviousPage: false,
						},
					},
				};
			}
			return {
				data: {
					id: 'settings-1',
					storeName: 'Armoniq',
					contact: {},
					socialLinks: {},
					currency: 'USD',
				},
			};
		});

		const user = userEvent.setup();

		render(
			<StorefrontProviders>
				<StorefrontHomePage />
			</StorefrontProviders>,
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Armoniq Acoustic Showcase',
			}),
		).toBeInTheDocument();
		expect(await screen.findByText('Synthesizers')).toBeInTheDocument();
		expect(
			await screen.findByText('Roland RD-88 Stage Piano'),
		).toBeInTheDocument();
		expect(await screen.findByText('Autumn Studio Drop')).toBeInTheDocument();
		expect(
			await screen.findByText('Home Studio Acoustics 101'),
		).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', {
				name: 'Add Roland RD-88 Stage Piano to cart',
			}),
		);
		expect(useCartStore.getState().items).toHaveLength(1);
		expect(screen.getByText('Added to cart')).toBeInTheDocument();
	});
});
