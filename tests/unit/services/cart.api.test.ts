import { afterEach, describe, expect, it, vi } from 'vitest';
import { validateLocalCartItems } from '@/hooks/useCart';
import { cartApi, mapServerCartItems } from '@/services/api/cart.api';
import { apiClient } from '@/services/api/client';

describe('cartApi & cart validation helpers', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('maps server cart items with validation issue flags', () => {
		const mapped = mapServerCartItems(
			[
				{
					productId: 'p1',
					name: 'Stratocaster',
					slug: 'stratocaster',
					price: 900,
					quantity: 2,
					subtotal: 1800,
					image: 'https://cdn.armoniq.com/strat.jpg',
					stock: 5,
					isActive: true,
				},
				{
					productId: 'p2',
					name: 'Vintage Synth',
					slug: 'vintage-synth',
					price: 1500,
					quantity: 1,
					subtotal: 1500,
					stock: 0,
					isActive: false,
				},
			],
			[
				{
					productId: 'p1',
					type: 'PRICE_CHANGED',
					message: 'Price updated from $849 to $900',
				},
				{
					productId: 'p2',
					type: 'INACTIVE',
					message: 'Product is no longer available',
				},
			],
		);

		expect(mapped[0]).toMatchObject({
			productId: 'p1',
			isAvailable: true,
			priceChanged: true,
			imageUrl: 'https://cdn.armoniq.com/strat.jpg',
		});
		expect(mapped[1]).toMatchObject({
			productId: 'p2',
			isAvailable: false,
			priceChanged: false,
		});
	});

	it('validates local guest cart items for stock and availability', () => {
		const result = validateLocalCartItems([
			{
				productId: 'p1',
				name: 'Out Item',
				slug: 'out-item',
				price: 100,
				quantity: 1,
				stock: 0,
			},
			{
				productId: 'p2',
				name: 'Low Stock Item',
				slug: 'low-stock',
				price: 200,
				quantity: 5,
				stock: 2,
			},
		]);

		expect(result.isValid).toBe(false);
		expect(result.issues.map((i) => i.type)).toEqual([
			'OUT_OF_STOCK',
			'INSUFFICIENT_STOCK',
		]);
	});

	it('calls all cart REST endpoints through cartApi', async () => {
		const getSpy = vi.spyOn(apiClient, 'get').mockResolvedValue({
			data: {
				id: 'cart-1',
				userId: 'u-1',
				items: [],
				totalItems: 0,
				subtotal: 0,
				updatedAt: '2026-12-01T00:00:00Z',
			},
		});
		const postSpy = vi
			.spyOn(apiClient, 'post')
			.mockResolvedValue({ data: { items: [] } });
		const patchSpy = vi
			.spyOn(apiClient, 'patch')
			.mockResolvedValue({ data: { items: [] } });
		const deleteSpy = vi
			.spyOn(apiClient, 'delete')
			.mockResolvedValue({ data: { items: [] } });

		await cartApi.getCart();
		await cartApi.addItem('p1', 2);
		await cartApi.updateItem('p1', 3);
		await cartApi.removeItem('p1');
		await cartApi.clearCart();
		await cartApi.validateCart();

		expect(getSpy).toHaveBeenCalledTimes(2);
		expect(postSpy).toHaveBeenCalledTimes(1);
		expect(patchSpy).toHaveBeenCalledTimes(1);
		expect(deleteSpy).toHaveBeenCalledTimes(2);
	});
});
