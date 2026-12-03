'use client';

import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import {
	accountApi,
	type AccountDashboardData,
	type ChangePasswordPayload,
	type ServerFavorite,
	type UpdateProfilePayload,
} from '@/services/api/account.api';
import type {
	CreateAddressPayload,
	Order,
} from '@/types/checkout/checkout.types';
import type { PaginatedResponse } from '@/types/home/home.types';

export function useAccountDashboard(enabled = true) {
	return useQuery<AccountDashboardData>({
		queryKey: QUERY_KEYS.auth.dashboard(),
		queryFn: () => accountApi.getDashboard(),
		staleTime: 30_000,
		retry: 1,
		enabled,
	});
}

export function useMyOrders(page = 1, limit = 10, enabled = true) {
	return useQuery<PaginatedResponse<Order>>({
		queryKey: QUERY_KEYS.orders.list({ page, limit }),
		queryFn: () => accountApi.getMyOrders(page, limit),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
		retry: 1,
		enabled,
	});
}

export function useCancelOrder() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			orderId,
			reason,
		}: {
			orderId: string;
			reason?: string;
		}) => accountApi.cancelOrder(orderId, reason),
		onSuccess: (_data, variables) => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.orders.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.orders.detail(variables.orderId),
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.auth.dashboard(),
			});
		},
	});
}

export function useUpdateProfile() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: UpdateProfilePayload) =>
			accountApi.updateProfile(payload),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.auth.all,
			});
		},
	});
}

export function useChangePassword() {
	return useMutation({
		mutationFn: (payload: ChangePasswordPayload) =>
			accountApi.changePassword(payload),
	});
}

export function useUpdateAddress() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: Partial<CreateAddressPayload> & {
				latitude?: number;
				longitude?: number;
			};
		}) => accountApi.updateAddress(id, payload),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.addresses.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.auth.dashboard(),
			});
		},
	});
}

export function useDeleteAddress() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => accountApi.deleteAddress(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.addresses.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.auth.dashboard(),
			});
		},
	});
}

export function useSetDefaultAddress() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => accountApi.setDefaultAddress(id),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.addresses.all,
			});
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.auth.dashboard(),
			});
		},
	});
}

export function useServerFavorites(enabled = true) {
	return useQuery<PaginatedResponse<ServerFavorite>>({
		queryKey: QUERY_KEYS.favorites.list(),
		queryFn: () => accountApi.getFavorites(1, 50),
		staleTime: 30_000,
		retry: 1,
		enabled,
	});
}
