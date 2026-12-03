import { afterEach, describe, expect, it, vi } from 'vitest';
import { accountApi } from '@/services/api/account.api';
import { apiClient } from '@/services/api/client';

describe('accountApi', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('calls dashboard, profile, password, orders, addresses, reverseGeocode, and favorites endpoints', async () => {
		const getSpy = vi
			.spyOn(apiClient, 'get')
			.mockResolvedValue({ data: { data: [] } });
		const postSpy = vi
			.spyOn(apiClient, 'post')
			.mockResolvedValue({ data: { message: 'ok' } });
		const patchSpy = vi
			.spyOn(apiClient, 'patch')
			.mockResolvedValue({ data: { id: 'a1' } });
		const deleteSpy = vi
			.spyOn(apiClient, 'delete')
			.mockResolvedValue({ data: undefined });

		await accountApi.getDashboard();
		await accountApi.updateProfile({ firstName: 'Isabela' });
		await accountApi.changePassword({
			currentPassword: 'OldPassword1!',
			newPassword: 'NewPassword1!',
		});
		await accountApi.getMyOrders(1, 10);
		await accountApi.cancelOrder('o-1', 'Changed mind');
		await accountApi.updateAddress('a-1', { city: 'Medellin' });
		await accountApi.deleteAddress('a-1');
		await accountApi.setDefaultAddress('a-1');
		await accountApi.reverseGeocode(4.60971, -74.08175);
		await accountApi.getFavorites(1, 20);

		expect(getSpy).toHaveBeenCalledTimes(4);
		expect(postSpy).toHaveBeenCalledTimes(2);
		expect(patchSpy).toHaveBeenCalledTimes(3);
		expect(deleteSpy).toHaveBeenCalledTimes(1);
	});
});
