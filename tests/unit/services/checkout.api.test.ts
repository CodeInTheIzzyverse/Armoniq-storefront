import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	createAddressSchema,
	resolvePaymentResultState,
} from '@/lib/checkout-validation';
import { checkoutApi } from '@/services/api/checkout.api';
import { apiClient } from '@/services/api/client';

describe('checkout-validation & checkoutApi', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('validates address schema and resolves payment result states accurately', () => {
		expect(
			createAddressSchema.safeParse({
				name: 'Studio',
				address: 'Calle 100 # 15-20',
				city: 'Bogota',
				state: 'Cundinamarca',
				country: 'Colombia',
			}).success,
		).toBe(true);
		expect(
			createAddressSchema.safeParse({
				name: '',
				address: 'a',
				city: '',
				state: '',
				country: '',
			}).success,
		).toBe(false);

		expect(
			resolvePaymentResultState({ paymentStatus: 'COMPLETED' }),
		).toBe('success');
		expect(resolvePaymentResultState({ paymentStatus: 'FAILED' })).toBe(
			'failed',
		);
		expect(resolvePaymentResultState({ paymentStatus: 'REFUNDED' })).toBe(
			'failed',
		);
		expect(
			resolvePaymentResultState({
				paymentStatus: 'PENDING',
				paymentMethod: 'CASH_ON_DELIVERY',
			}),
		).toBe('success');
		expect(
			resolvePaymentResultState({
				paymentStatus: 'PENDING',
				paymentMethod: 'WOMPI',
			}),
		).toBe('pending');
		expect(resolvePaymentResultState({ queryStatus: 'approved' })).toBe(
			'success',
		);
		expect(resolvePaymentResultState({ queryStatus: 'declined' })).toBe(
			'failed',
		);
		expect(resolvePaymentResultState({ queryStatus: null })).toBe('pending');
	});

	it('calls addresses, orders, and payments endpoints through checkoutApi', async () => {
		const getSpy = vi
			.spyOn(apiClient, 'get')
			.mockResolvedValue({ data: [] });
		const postSpy = vi
			.spyOn(apiClient, 'post')
			.mockResolvedValue({ data: { id: 'o-1' } });

		await checkoutApi.getAddresses();
		await checkoutApi.createAddress({
			name: 'Home',
			address: 'Calle 100',
			city: 'Bogota',
			state: 'DC',
			country: 'Colombia',
		});
		await checkoutApi.createOrder({
			shippingAddressId: '60d0fe4f5311236168a109ca',
			paymentMethod: 'CASH_ON_DELIVERY',
		});
		await checkoutApi.getOrderById('o-1');
		await checkoutApi.initiatePayment('o-1', 'https://armoniq.com/result');
		await checkoutApi.getPaymentByOrder('o-1');

		expect(getSpy).toHaveBeenCalledTimes(3);
		expect(postSpy).toHaveBeenCalledTimes(3);
	});
});
