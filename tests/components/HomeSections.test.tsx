import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoriesSection } from '@/components/Home/CategoriesSection/CategoriesSection';
import { FeaturedProductsSection } from '@/components/Home/FeaturedProductsSection/FeaturedProductsSection';
import { HomeBlogSection } from '@/components/Home/HomeBlogSection/HomeBlogSection';
import { PromoBannersSection } from '@/components/Home/PromoBannersSection/PromoBannersSection';
import { ProductCard } from '@/components/Products/ProductCard/ProductCard';
import { DEFAULT_STORE_SETTINGS } from '@/services/api/settings.api';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import type {
	Banner,
	BlogPost,
	Category,
	Product,
} from '@/types/home/home.types';

const mockRefetch = vi.fn();

let mockFeaturedState: {
	data: Product[] | undefined;
	isLoading: boolean;
	isError: boolean;
	refetch: typeof mockRefetch;
} = { data: [], isLoading: false, isError: false, refetch: mockRefetch };

let mockCategoriesState: {
	data: Category[] | undefined;
	isLoading: boolean;
	isError: boolean;
	refetch: typeof mockRefetch;
} = { data: [], isLoading: false, isError: false, refetch: mockRefetch };

let mockBannersState: {
	data: Banner[] | undefined;
	isLoading: boolean;
	isError: boolean;
	refetch: typeof mockRefetch;
} = { data: [], isLoading: false, isError: false, refetch: mockRefetch };

let mockBlogState: {
	data: BlogPost[] | undefined;
	isLoading: boolean;
	isError: boolean;
	refetch: typeof mockRefetch;
} = { data: [], isLoading: false, isError: false, refetch: mockRefetch };

vi.mock('@/hooks/useHomeData', () => ({
	useFeaturedProducts: () => mockFeaturedState,
	useCategories: () => mockCategoriesState,
	useActiveBanners: () => mockBannersState,
	useRecentBlogPosts: () => mockBlogState,
}));

vi.mock('@/hooks/useStoreSettings', () => ({
	useStoreSettings: () => ({
		data: DEFAULT_STORE_SETTINGS,
		isLoading: false,
	}),
}));

const SAMPLE_PRODUCT: Product = {
	id: 'prod-1',
	name: 'Fender Player Stratocaster',
	slug: 'fender-player-stratocaster',
	description: 'Classic three-single-coil tone and smooth maple neck.',
	price: 849.99,
	stock: 6,
	images: [
		{
			url: 'https://cdn.armoniq.com/strat.jpg',
			publicId: 'armoniq/strat',
			alt: 'Stratocaster front',
			order: 0,
		},
	],
	categoryId: 'cat-1',
	rating: 4.8,
	reviewCount: 24,
	isFeatured: true,
	isActive: true,
};

describe('Home Sections & ProductCard', () => {
	beforeEach(() => {
		mockRefetch.mockReset();
		useCartStore.getState().clearCart();
		useFavoritesStore.getState().clearFavorites();
		useUiStore.getState().clearToasts();
	});

	it('supports add-to-cart, favorite toggle, out-of-stock state, and image fallback on ProductCard', async () => {
		const user = userEvent.setup();
		const { rerender } = render(
			<ProductCard product={SAMPLE_PRODUCT} currency="USD" />,
		);

		expect(screen.getByText('$849.99')).toBeInTheDocument();
		const img = screen.getByRole('img', { name: 'Stratocaster front' });
		fireEvent.error(img);
		expect(
			screen.queryByRole('img', { name: 'Stratocaster front' }),
		).not.toBeInTheDocument();

		await user.click(
			screen.getByRole('button', {
				name: 'Add Fender Player Stratocaster to cart',
			}),
		);
		expect(useCartStore.getState().items).toHaveLength(1);
		expect(useUiStore.getState().toasts[0]?.title).toBe('Added to cart');

		const favBtn = screen.getByRole('button', {
			name: 'Add Fender Player Stratocaster to favorites',
		});
		await user.click(favBtn);
		expect(useFavoritesStore.getState().items).toHaveLength(1);

		await user.click(
			screen.getByRole('button', {
				name: 'Remove Fender Player Stratocaster from favorites',
			}),
		);
		expect(useFavoritesStore.getState().items).toHaveLength(0);

		rerender(
			<ProductCard
				product={{ ...SAMPLE_PRODUCT, stock: 0 }}
				currency="USD"
			/>,
		);
		expect(screen.getByText('Out of stock')).toBeInTheDocument();
		expect(
			screen.getByRole('button', {
				name: 'Add Fender Player Stratocaster to cart',
			}),
		).toBeDisabled();
	});

	it('renders FeaturedProductsSection loading, error retry, empty, and populated states', async () => {
		const user = userEvent.setup();
		mockFeaturedState = {
			data: undefined,
			isLoading: true,
			isError: false,
			refetch: mockRefetch,
		};
		const { rerender } = render(<FeaturedProductsSection />);
		expect(
			screen.getByRole('progressbar', {
				name: 'Loading featured instruments',
			}),
		).toBeInTheDocument();

		mockFeaturedState = {
			data: undefined,
			isLoading: false,
			isError: true,
			refetch: mockRefetch,
		};
		rerender(<FeaturedProductsSection />);
		await user.click(screen.getByRole('button', { name: 'Try again' }));
		expect(mockRefetch).toHaveBeenCalledTimes(1);

		mockFeaturedState = {
			data: [],
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		rerender(<FeaturedProductsSection />);
		expect(
			screen.getByText('No featured instruments yet'),
		).toBeInTheDocument();

		mockFeaturedState = {
			data: [SAMPLE_PRODUCT],
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		rerender(<FeaturedProductsSection />);
		expect(
			screen.getByRole('link', { name: 'Fender Player Stratocaster' }),
		).toHaveAttribute('href', '/products/fender-player-stratocaster');
	});

	it('renders CategoriesSection states and links to category pages', async () => {
		const user = userEvent.setup();
		mockCategoriesState = {
			data: undefined,
			isLoading: false,
			isError: true,
			refetch: mockRefetch,
		};
		const { rerender } = render(<CategoriesSection />);
		await user.click(screen.getByRole('button', { name: 'Try again' }));
		expect(mockRefetch).toHaveBeenCalledTimes(1);

		mockCategoriesState = {
			data: [
				{
					id: 'cat-1',
					name: 'Guitars',
					slug: 'guitars',
					description: 'Electric and acoustic guitars',
					image: 'https://cdn.armoniq.com/guitars.jpg',
					isActive: true,
				},
			],
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		rerender(<CategoriesSection />);

		const catLink = screen.getByRole('link', { name: /Guitars/i });
		expect(catLink).toHaveAttribute('href', '/categories/guitars');
		fireEvent.error(screen.getByRole('img', { name: 'Guitars' }));
		expect(
			screen.queryByRole('img', { name: 'Guitars' }),
		).not.toBeInTheDocument();
	});

	it('renders PromoBannersSection for single, multiple, empty, and error states', async () => {
		const user = userEvent.setup();
		mockBannersState = {
			data: [],
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		const { container, rerender } = render(<PromoBannersSection />);
		expect(container).toBeEmptyDOMElement();

		mockBannersState = {
			data: undefined,
			isLoading: false,
			isError: true,
			refetch: mockRefetch,
		};
		rerender(<PromoBannersSection />);
		await user.click(screen.getByRole('button', { name: 'Try again' }));
		expect(mockRefetch).toHaveBeenCalledTimes(1);

		mockBannersState = {
			data: [
				{
					id: 'ban-1',
					title: 'Studio Monitors Sale',
					description: 'Save 25% on acoustic studio monitors.',
					image: 'https://cdn.armoniq.com/banner-1.jpg',
					link: '/products?category=monitors',
					position: 1,
					isActive: true,
				},
				{
					id: 'ban-2',
					title: 'Partner Showcase',
					image: 'https://cdn.armoniq.com/banner-2.jpg',
					link: 'https://armoniq.com/partner',
					position: 2,
					isActive: true,
				},
			],
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		rerender(<PromoBannersSection />);
		expect(
			screen.getByRole('link', { name: /Studio Monitors Sale/i }),
		).toHaveAttribute('href', '/products?category=monitors');
		expect(
			screen.getByRole('link', { name: /Partner Showcase/i }),
		).toHaveAttribute('rel', 'noopener noreferrer');
	});

	it('renders HomeBlogSection with tags, dates, authors, and fallback states', async () => {
		const user = userEvent.setup();
		mockBlogState = {
			data: undefined,
			isLoading: false,
			isError: true,
			refetch: mockRefetch,
		};
		const { rerender } = render(<HomeBlogSection />);
		await user.click(screen.getByRole('button', { name: 'Try again' }));
		expect(mockRefetch).toHaveBeenCalledTimes(1);

		mockBlogState = {
			data: [
				{
					id: 'post-1',
					authorId: 'a-1',
					author: { id: 'a-1', firstName: 'Carlos', lastName: 'Santana' },
					title: 'Choosing Your First Tube Amplifier',
					slug: 'choosing-first-tube-amplifier',
					excerpt: 'Everything about preamp tubes and tone.',
					content: 'Full article body',
					coverImage: 'https://cdn.armoniq.com/amp.jpg',
					status: 'published',
					tags: ['Amplifiers', 'Tone Tips'],
					publishedAt: '2026-11-30T12:00:00.000Z',
					createdAt: '2026-11-30T10:00:00.000Z',
					updatedAt: '2026-11-30T10:00:00.000Z',
				},
			],
			isLoading: false,
			isError: false,
			refetch: mockRefetch,
		};
		rerender(<HomeBlogSection />);

		expect(
			screen.getByRole('link', {
				name: 'Choosing Your First Tube Amplifier',
			}),
		).toHaveAttribute('href', '/blog/choosing-first-tube-amplifier');
		expect(screen.getByText('Carlos Santana')).toBeInTheDocument();
		expect(screen.getByText('Nov 30, 2026')).toBeInTheDocument();
		expect(screen.getByText('Amplifiers')).toBeInTheDocument();
	});
});
