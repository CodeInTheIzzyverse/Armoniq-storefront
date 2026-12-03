import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductImageGallery } from '@/components/Products/ProductImageGallery/ProductImageGallery';
import { ProductPurchaseActions } from '@/components/Products/ProductPurchaseActions/ProductPurchaseActions';
import { ProductRatingSummary } from '@/components/Products/ProductRatingSummary/ProductRatingSummary';
import { productDetailApi } from '@/services/api/product-detail.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useFavoritesStore } from '@/store/favorites.store';
import { useUiStore } from '@/store/ui.store';
import type { Product } from '@/types/home/home.types';

const SAMPLE_PRODUCT: Product = {
	id: 'prod-1',
	name: 'Fender Player Stratocaster',
	slug: 'fender-player-stratocaster',
	description: 'Iconic three-single-coil tone.',
	price: 849.99,
	stock: 3,
	images: [
		{
			url: 'https://cdn.armoniq.com/strat-2.jpg',
			publicId: 'strat-2',
			alt: 'Strat back',
			order: 1,
		},
		{
			url: 'https://cdn.armoniq.com/strat-1.jpg',
			publicId: 'strat-1',
			alt: 'Strat front',
			order: 0,
		},
	],
	categoryId: 'cat-1',
	rating: 4.7,
	reviewCount: 10,
	isFeatured: true,
	isActive: true,
};

describe('ProductImageGallery, ProductPurchaseActions & ProductRatingSummary', () => {
	beforeEach(() => {
		useAuthStore.getState().clearSession();
		useCartStore.getState().clearCart();
		useFavoritesStore.getState().clearFavorites();
		useUiStore.getState().clearToasts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('sorts images, navigates gallery via buttons/thumbnails/keyboard, and falls back cleanly', async () => {
		const user = userEvent.setup();
		const { rerender } = render(
			<ProductImageGallery
				images={SAMPLE_PRODUCT.images}
				productName={SAMPLE_PRODUCT.name}
			/>,
		);

		expect(screen.getByRole('img', { name: 'Strat front' })).toBeInTheDocument();
		expect(screen.getByText('1 / 2')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Next image' }));
		expect(screen.getByRole('img', { name: 'Strat back' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Previous image' }));
		expect(screen.getByRole('img', { name: 'Strat front' })).toBeInTheDocument();

		const gallery = screen.getByRole('region', {
			name: /Fender Player Stratocaster image gallery/i,
		});
		fireEvent.keyDown(gallery, { key: 'ArrowRight' });
		expect(screen.getByText('2 / 2')).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: 'View image 1 of 2' }),
		);
		expect(screen.getByText('1 / 2')).toBeInTheDocument();

		fireEvent.error(screen.getByRole('img', { name: 'Strat front' }));
		expect(
			screen.getByLabelText(
				/No preview image available for Fender Player Stratocaster/i,
			),
		).toBeInTheDocument();

		rerender(
			<ProductImageGallery
				images={[]}
				productName={SAMPLE_PRODUCT.name}
			/>,
		);
		expect(
			screen.getByLabelText(
				/No preview image available for Fender Player Stratocaster/i,
			),
		).toBeInTheDocument();
	});

	it('validates quantity against stock and syncs cart and favorites for guest and authenticated users', async () => {
		const user = userEvent.setup();
		const cartSpy = vi
			.spyOn(productDetailApi, 'addToServerCart')
			.mockResolvedValue();
		const addFavSpy = vi
			.spyOn(productDetailApi, 'addServerFavorite')
			.mockResolvedValue();
		const remFavSpy = vi
			.spyOn(productDetailApi, 'removeServerFavorite')
			.mockResolvedValue();

		const { rerender } = render(
			<ProductPurchaseActions product={SAMPLE_PRODUCT} />,
		);

		expect(screen.getByText('Low stock — only 3 left')).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: 'Increase quantity' }),
		);
		expect(screen.getByLabelText('Quantity')).toHaveValue(2);

		// Guest add to cart
		await user.click(screen.getByRole('button', { name: 'Add to Cart' }));
		expect(useCartStore.getState().items[0]?.quantity).toBe(2);
		expect(cartSpy).not.toHaveBeenCalled();

		// Authenticated add remaining 1 unit + sync favorite
		act(() => {
			useAuthStore.getState().setSession({
				id: 'cust-1',
				email: 'isa@armoniq.com',
				firstName: 'Isabela',
				lastName: 'Rojas',
				role: 'CLIENT',
				isEmailVerified: true,
			});
		});

		await user.click(screen.getByRole('button', { name: 'Add to Cart' }));
		expect(cartSpy).toHaveBeenCalledWith('prod-1', 1);
		expect(useCartStore.getState().items[0]?.quantity).toBe(3);

		// Trying to add again hits stock limit
		await user.click(screen.getByRole('button', { name: 'Add to Cart' }));
		expect(useUiStore.getState().toasts.at(-1)?.title).toBe(
			'Stock limit reached',
		);

		// Toggle favorite on & off
		await user.click(
			screen.getByRole('button', {
				name: 'Add Fender Player Stratocaster to favorites',
			}),
		);
		expect(addFavSpy).toHaveBeenCalledWith('prod-1');

		await user.click(
			screen.getByRole('button', {
				name: 'Remove Fender Player Stratocaster from favorites',
			}),
		);
		expect(remFavSpy).toHaveBeenCalledWith('prod-1');

		// Out of stock state
		rerender(
			<ProductPurchaseActions
				product={{ ...SAMPLE_PRODUCT, stock: 0 }}
			/>,
		);
		expect(screen.getByText('Out of stock')).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'Out of Stock' }),
		).toBeDisabled();
	});

	it('renders rating average, total count, and 5-to-1 star distribution bars', () => {
		render(
			<ProductRatingSummary
				summary={{
					averageRating: 4.8,
					totalReviews: 20,
					distribution: { 1: 0, 2: 1, 3: 1, 4: 4, 5: 14 },
				}}
				fallbackRating={4.5}
				fallbackReviewCount={5}
			/>,
		);

		expect(screen.getByText('4.8')).toBeInTheDocument();
		expect(screen.getByText('20')).toBeInTheDocument();
		expect(
			screen.getByLabelText('5 star reviews: 14 (70%)'),
		).toBeInTheDocument();
	});
});
