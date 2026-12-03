'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { checkoutApi } from '@/services/api/checkout.api';
import type {
	CreateAddressPayload,
	CustomerAddress,
	Order,
	PaymentResponse,
} from '@/types/checkout/checkout.types';

export function useCustomerAddresses(enabled = true) {
	return useQuery<CustomerAddress[]>({
		queryKey: QUERY_KEYS.addresses.list(),
		queryFn: () => checkoutApi.getAddresses(),
		staleTime: 60_000,
		retry: 1,
		enabled,
	});
}

export function useCreateAddress() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (payload: CreateAddressPayload) =>
			checkoutApi.createAddress(payload),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: QUERY_KEYS.addresses.all,
			});
		},
	});
}

export function useOrderDetail(orderId: string, enabled = true) {
	return useQuery<Order>({
		queryKey: QUERY_KEYS.orders.detail(orderId),
		queryFn: () => checkoutApi.getOrderById(orderId),
		staleTime: 15_000,
		retry: 1,
		enabled: Boolean(orderId) && enabled,
	});
}

export function usePaymentByOrder(orderId: string, enabled = true) {
	return useQuery<PaymentResponse>({
		queryKey: ['payments', 'order', orderId] as const,
		queryFn: () => checkoutApi.getPaymentByOrder(orderId),
		staleTime: 10_000,
		retry: 1,
		enabled: Boolean(orderId) && enabled,
	});
}
