import { API_ENDPOINTS } from '@/constants/routes';
import type {
	CreateAddressPayload,
	CreateOrderPayload,
	CustomerAddress,
	Order,
	PaymentResponse,
} from '@/types/checkout/checkout.types';
import { apiClient } from './client';

export const checkoutApi = {
	async getAddresses(): Promise<CustomerAddress[]> {
		const { data } = await apiClient.get<CustomerAddress[]>(
			API_ENDPOINTS.ADDRESSES.BASE,
		);
		return data;
	},

	async createAddress(
		payload: CreateAddressPayload,
	): Promise<CustomerAddress> {
		const { data } = await apiClient.post<CustomerAddress>(
			API_ENDPOINTS.ADDRESSES.BASE,
			payload,
		);
		return data;
	},

	async createOrder(payload: CreateOrderPayload): Promise<Order> {
		const { data } = await apiClient.post<Order>(
			API_ENDPOINTS.ORDERS.BASE,
			payload,
		);
		return data;
	},

	async getOrderById(orderId: string): Promise<Order> {
		const { data } = await apiClient.get<Order>(
			API_ENDPOINTS.ORDERS.BY_ID(orderId),
		);
		return data;
	},

	async initiatePayment(
		orderId: string,
		redirectUrl?: string,
	): Promise<PaymentResponse> {
		const { data } = await apiClient.post<PaymentResponse>(
			API_ENDPOINTS.PAYMENTS.INITIATE,
			{ orderId, redirectUrl },
		);
		return data;
	},

	async getPaymentByOrder(orderId: string): Promise<PaymentResponse> {
		const { data } = await apiClient.get<PaymentResponse>(
			API_ENDPOINTS.PAYMENTS.BY_ORDER(orderId),
		);
		return data;
	},
};
