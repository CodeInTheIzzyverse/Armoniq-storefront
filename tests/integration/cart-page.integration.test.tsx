import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartPageView } from '@/components/Cart';
import { StorefrontProviders } from '@/components/Providers/StorefrontProviders';
import { cartApi } from '@/services/api/cart.api';
import { useAuthStore } from '@/store/auth.store';
import { useCartStore } from '@/store/cart.store';
import { useUiStore } from '@/store/ui.store';

describe('Shopping Cart Page & Validation Integration (M6)', () => {
	beforeEach(() => {
		useAuthStore.getState().clearSession();
		useCartStore.getState().clearCart();
		useUiStore.getState().clearToasts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('manages guest cart items, quantity updates, removal, and empty state', async () => {
		const user = userEvent.setup();
		useCartStore.getState().addItem({
			productId: 'p1',
			name: 'Fender Player Stratocaster',
			slug: 'fender-player-stratocaster',
			price: 850,
			quantity: 1,
			stock: 4,
		});

		render(
			<StorefrontProviders>
				<CartPageView />
			</StorefrontProviders>,
		);

		expect(
			screen.getByRole('heading', { level: 1, name: 'Shopping Cart' }),
		).toBeInTheDocument();
		expect(
			screen.getByRole('link', { name: /Sign in to Checkout/i }),
		).toHaveAttribute('href', '/login?next=%2Fcheckout');

		// Increment & decrement quantity
		await user.click(
			screen.getByRole('button', {
				name: 'Increase quantity for Fender Player Stratocaster',
			}),
		);
		expect(useCartStore.getState().items[0]?.quantity).toBe(2);

		await user.click(
			screen.getByRole('button', {
				name: 'Decrease quantity for Fender Player Stratocaster',
			}),
		);
		expect(useCartStore.getState().items[0]?.quantity).toBe(1);

		// Verify Stock & Prices locally
		await user.click(
			screen.getByRole('button', { name: /Verify Stock & Prices/i }),
		);
		expect(await screen.findByText('Cart verified')).toBeInTheDocument();

		// Clear cart with confirmation
		await user.click(screen.getByRole('button', { name: 'Clear cart' }));
		await user.click(
			screen.getByRole('button', { name: 'Confirm clear cart' }),
		);
		expect(
			screen.getByText('Your shopping cart is empty'),
		).toBeInTheDocument();
	});

	it('syncs and validates authenticated cart against backend and blocks checkout on stock issues', async () => {
		const user = userEvent.setup();

		vi.spyOn(cartApi, 'getCart').mockResolvedValue({
			id: 'cart-1',
			userId: 'cust-1',
			items: [
				{
					productId: 'p1',
					name: 'Roland RD-88',
					slug: 'roland-rd-88',
					price: 1299,
					quantity: 3,
					subtotal: 3897,
					stock: 1,
					isActive: true,
				},
			],
			totalItems: 3,
			subtotal: 3897,
			updatedAt: '2026-12-01T12:00:00.000Z',
		});

		vi.spyOn(cartApi, 'validateCart').mockResolvedValue({
			isValid: false,
			issues: [
				{
					productId: 'p1',
					productName: 'Roland RD-88',
					type: 'INSUFFICIENT_STOCK',
					message: 'Only 1 unit left in stock.',
					availableStock: 1,
				},
			],
			cart: {
				id: 'cart-1',
				userId: 'cust-1',
				items: [
					{
						productId: 'p1',
						name: 'Roland RD-88',
						slug: 'roland-rd-88',
						price: 1299,
						quantity: 3,
						subtotal: 3897,
						stock: 1,
						isActive: true,
					},
				],
				totalItems: 3,
				subtotal: 3897,
				updatedAt: '2026-12-01T12:00:00.000Z',
			},
		});

		const removeSpy = vi.spyOn(cartApi, 'removeItem').mockResolvedValue({
			id: 'cart-1',
			userId: 'cust-1',
			items: [],
			totalItems: 0,
			subtotal: 0,
			updatedAt: '2026-12-01T12:05:00.000Z',
		});

		useCartStore.getState().setItems([
			{
				productId: 'p1',
				name: 'Roland RD-88',
				slug: 'roland-rd-88',
				price: 1299,
				quantity: 3,
				stock: 1,
			},
		]);

		useAuthStore.getState().setSession({
			id: 'cust-1',
			firstName: 'Isabela',
			lastName: 'Rojas',
			email: 'isa@armoniq.com',
			role: 'CLIENT',
			isEmailVerified: true,
		});

		render(
			<StorefrontProviders>
				<CartPageView />
			</StorefrontProviders>,
		);

		expect(
			await screen.findByText('Only 1 unit left in stock.'),
		).toBeInTheDocument();
		expect(
			screen.getByRole('button', { name: 'Proceed to Checkout' }),
		).toBeDisabled();

		await user.click(
			screen.getByRole('button', {
				name: 'Remove Roland RD-88 from cart',
			}),
		);
		expect(removeSpy).toHaveBeenCalledWith('p1');
		expect(
			await screen.findByText('Your shopping cart is empty'),
		).toBeInTheDocument();
	});
});
