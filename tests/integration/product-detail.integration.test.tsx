import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductDetailView } from '@/components/Products';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { API_ENDPOINTS } from '@/constants/routes';
import { ApiClientError } from '@/services/api/api-error';
import { apiClient } from '@/services/api/client';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import type { Review } from '@/types/reviews/review.types';

describe('Product Details & Reviews Integration (M5)', () => {
	beforeEach(() => {
		useAuthStore.getState().clearSession();
		useUiStore.getState().clearToasts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('renders product details, specifications, and supports authenticated review create, edit, and delete', async () => {
		let reviewsList: Review[] = [];

		vi.spyOn(apiClient, 'get').mockImplementation(async (url: string) => {
			if (url === API_ENDPOINTS.PRODUCTS.BY_SLUG('fender-strat')) {
				return {
					data: {
						id: 'prod-1',
						name: 'Fender Player Stratocaster',
						slug: 'fender-strat',
						description: 'Classic electric guitar.',
						price: 849.99,
						stock: 5,
						images: [],
						categoryId: 'cat-1',
						specifications: {
							brand: 'Fender',
							bodyMaterial: 'Alder',
						},
						rating: 4.8,
						reviewCount: reviewsList.length,
						isFeatured: true,
						isActive: true,
					},
				};
			}
			if (url === API_ENDPOINTS.REVIEWS.SUMMARY('prod-1')) {
				return {
					data: {
						averageRating: 5,
						totalReviews: reviewsList.length,
						distribution: {
							1: 0,
							2: 0,
							3: 0,
							4: 0,
							5: reviewsList.length,
						},
					},
				};
			}
			if (url === API_ENDPOINTS.REVIEWS.BY_PRODUCT('prod-1')) {
				return {
					data: {
						data: reviewsList,
						meta: {
							page: 1,
							limit: 6,
							total: reviewsList.length,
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

		vi.spyOn(apiClient, 'post').mockImplementation(
			async (_url: string, payload: unknown) => {
				const body = payload as {
					rating: number;
					title: string;
					comment?: string;
				};
				const created: Review = {
					id: 'rev-1',
					userId: 'cust-1',
					productId: 'prod-1',
					rating: body.rating,
					title: body.title,
					comment: body.comment,
					isApproved: true,
					author: {
						id: 'cust-1',
						firstName: 'Isabela',
						lastName: 'Rojas',
					},
					createdAt: '2026-12-01T12:00:00.000Z',
					updatedAt: '2026-12-01T12:00:00.000Z',
				};
				reviewsList = [created];
				return { data: created };
			},
		);

		vi.spyOn(apiClient, 'patch').mockImplementation(
			async (_url: string, payload: unknown) => {
				const body = payload as { title?: string; rating?: number };
				reviewsList = reviewsList.map((rev) => ({
					...rev,
					title: body.title ?? rev.title,
					rating: body.rating ?? rev.rating,
				}));
				return { data: reviewsList[0] };
			},
		);

		vi.spyOn(apiClient, 'delete').mockImplementation(async () => {
			reviewsList = [];
			return { data: undefined };
		});

		useAuthStore.getState().setSession({
			id: 'cust-1',
			email: 'isa@armoniq.com',
			firstName: 'Isabela',
			lastName: 'Rojas',
			role: 'CLIENT',
			isEmailVerified: true,
		});

		const user = userEvent.setup();

		render(
			<StorefrontProviders>
				<ProductDetailView slug="fender-strat" />
			</StorefrontProviders>,
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Fender Player Stratocaster',
			}),
		).toBeInTheDocument();
		expect(screen.getByText('Body Material')).toBeInTheDocument();
		expect(screen.getByText('Alder')).toBeInTheDocument();

		// Create review
		await user.type(
			screen.getByLabelText('Review headline'),
			'Unbeatable Strat tone',
		);
		await user.type(
			screen.getByLabelText('Detailed review (optional)'),
			'Crystal clear pickups and smooth neck.',
		);
		await user.click(screen.getByRole('button', { name: 'Submit Review' }));

		expect(
			await screen.findByText('Unbeatable Strat tone'),
		).toBeInTheDocument();

		// Edit review
		await user.click(
			screen.getByRole('button', {
				name: 'Edit review Unbeatable Strat tone',
			}),
		);
		const titleInput = screen.getByLabelText('Review headline');
		await user.clear(titleInput);
		await user.type(titleInput, 'Still amazing after gigs');
		await user.click(screen.getByRole('button', { name: 'Save Changes' }));

		expect(
			await screen.findByText('Still amazing after gigs'),
		).toBeInTheDocument();

		// Delete review
		await user.click(
			screen.getByRole('button', {
				name: 'Delete review Still amazing after gigs',
			}),
		);
		await user.click(
			screen.getByRole('button', { name: 'Confirm delete' }),
		);

		expect(await screen.findByText('No reviews yet')).toBeInTheDocument();
	});

	it('renders NotFoundState when product slug returns 404', async () => {
		vi.spyOn(apiClient, 'get').mockRejectedValue(
			new ApiClientError({ statusCode: 404, message: 'Product not found' }),
		);

		render(
			<StorefrontProviders>
				<ProductDetailView slug="missing-guitar" />
			</StorefrontProviders>,
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Instrument not found',
			}),
		).toBeInTheDocument();
	});
});
