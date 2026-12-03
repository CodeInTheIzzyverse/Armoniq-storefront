import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductCatalogView } from '@/components/Catalog';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { API_ENDPOINTS } from '@/constants/routes';
import { apiClient } from '@/services/api/client';

const mockReplace = vi.fn();
let mockParams = new URLSearchParams('q=strat&minRating=4&inStock=true');

vi.mock('next/navigation', () => ({
	useRouter: () => ({ replace: mockReplace }),
	usePathname: () => '/search',
	useSearchParams: () => mockParams,
}));

describe('Product Catalog & Search Integration (M4)', () => {
	beforeEach(() => {
		mockReplace.mockReset();
		mockParams = new URLSearchParams('q=strat&minRating=4&inStock=true');
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('renders filtered search results, active filter chips, sorting, and URL sync', async () => {
		vi.spyOn(apiClient, 'get').mockImplementation(async (url: string) => {
			if (url === API_ENDPOINTS.PRODUCTS.BASE) {
				return {
					data: {
						data: [
							{
								id: 'p1',
								name: 'Fender Player Stratocaster',
								slug: 'fender-player-stratocaster',
								description: 'Classic Stratocaster tone.',
								price: 849.99,
								stock: 5,
								images: [],
								categoryId: '60d0fe4f5311236168a109ca',
								rating: 4.8,
								reviewCount: 24,
								isFeatured: true,
								isActive: true,
							},
						],
						meta: {
							page: 1,
							limit: 12,
							total: 25,
							pages: 3,
							hasNextPage: true,
							hasPreviousPage: false,
						},
					},
				};
			}
			if (url === API_ENDPOINTS.CATEGORIES.BASE) {
				return {
					data: [
						{
							id: '60d0fe4f5311236168a109ca',
							name: 'Guitars',
							slug: 'guitars',
							isActive: true,
						},
					],
				};
			}
			if (url === API_ENDPOINTS.CATEGORIES.SUBCATEGORIES_ALL) {
				return { data: [] };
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
				<ProductCatalogView mode="search" eyebrow="Search" />
			</StorefrontProviders>,
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Search results for "strat"',
			}),
		).toBeInTheDocument();
		expect(
			await screen.findByText('Fender Player Stratocaster'),
		).toBeInTheDocument();

		// Remove active chip updates URL query
		await user.click(
			screen.getByRole('button', {
				name: 'Remove filter 4+ stars',
			}),
		);
		expect(mockReplace).toHaveBeenCalledWith(
			'/search?q=strat&inStock=true',
			{ scroll: false },
		);

		// Pagination updates page param in URL
		await user.click(screen.getByRole('button', { name: 'Page 2' }));
		expect(mockReplace).toHaveBeenLastCalledWith(
			'/search?q=strat&minRating=4&inStock=true&page=2',
			{ scroll: false },
		);

		// Sort updates sort param in URL
		await user.selectOptions(
			screen.getByLabelText('Sort by'),
			'price-asc',
		);
		expect(mockReplace).toHaveBeenLastCalledWith(
			'/search?q=strat&minRating=4&inStock=true&sort=price-asc',
			{ scroll: false },
		);
	});
});
