import { API_ENDPOINTS } from '@/constants/routes';
import type { CustomerUser } from '@/types/auth/auth.types';
import type {
	CreateAddressPayload,
	CustomerAddress,
	Order,
} from '@/types/checkout/checkout.types';
import type { PaginatedResponse, Product } from '@/types/home/home.types';
import { apiClient } from './client';

export interface AccountDashboardData {
	user: CustomerUser;
	defaultAddress?: CustomerAddress | null;
	addressesCount: number;
	ordersCount: number;
	favoritesCount: number;
}

export interface UpdateProfilePayload {
	firstName?: string;
	lastName?: string;
	phone?: string;
}

export interface ChangePasswordPayload {
	currentPassword: string;
	newPassword: string;
}

export interface ServerFavorite {
	id: string;
	userId: string;
	productId: string;
	product?: Product;
	createdAt: string;
}

export interface ReverseGeocodeResult {
	formattedAddress?: string;
	address?: string;
	city?: string;
	state?: string;
	country?: string;
	postalCode?: string;
	latitude?: number;
	longitude?: number;
}

export const accountApi = {
	async getDashboard(): Promise<AccountDashboardData> {
		const { data } = await apiClient.get<AccountDashboardData>(
			API_ENDPOINTS.USERS.DASHBOARD,
		);
		return data;
	},

	async updateProfile(payload: UpdateProfilePayload): Promise<CustomerUser> {
		const { data } = await apiClient.patch<CustomerUser>(
			API_ENDPOINTS.USERS.ME,
			payload,
		);
		return data;
	},

	async changePassword(
		payload: ChangePasswordPayload,
	): Promise<{ message: string }> {
		const { data } = await apiClient.post<{ message: string }>(
			API_ENDPOINTS.USERS.CHANGE_PASSWORD,
			payload,
		);
		return data;
	},

	async getMyOrders(page = 1, limit = 10): Promise<PaginatedResponse<Order>> {
		const { data } = await apiClient.get<PaginatedResponse<Order>>(
			API_ENDPOINTS.ORDERS.ME,
			{ params: { page, limit } },
		);
		return data;
	},

	async cancelOrder(orderId: string, reason?: string): Promise<Order> {
		const { data } = await apiClient.post<Order>(
			API_ENDPOINTS.ORDERS.CANCEL(orderId),
			reason ? { reason } : {},
		);
		return data;
	},

	async updateAddress(
		id: string,
		payload: Partial<CreateAddressPayload> & {
			latitude?: number;
			longitude?: number;
		},
	): Promise<CustomerAddress> {
		const { data } = await apiClient.patch<CustomerAddress>(
			API_ENDPOINTS.ADDRESSES.BY_ID(id),
			payload,
		);
		return data;
	},

	async deleteAddress(id: string): Promise<void> {
		await apiClient.delete(API_ENDPOINTS.ADDRESSES.BY_ID(id));
	},

	async setDefaultAddress(id: string): Promise<CustomerAddress> {
		const { data } = await apiClient.patch<CustomerAddress>(
			API_ENDPOINTS.ADDRESSES.SET_DEFAULT(id),
		);
		return data;
	},

	async reverseGeocode(
		lat: number,
		lng: number,
	): Promise<ReverseGeocodeResult> {
		const { data } = await apiClient.get<ReverseGeocodeResult>(
			API_ENDPOINTS.ADDRESSES.REVERSE_GEOCODE,
			{ params: { lat, lng } },
		);
		return data;
	},

	async getFavorites(
		page = 1,
		limit = 20,
	): Promise<PaginatedResponse<ServerFavorite>> {
		const { data } = await apiClient.get<PaginatedResponse<ServerFavorite>>(
			API_ENDPOINTS.FAVORITES.BASE,
			{ params: { page, limit } },
		);
		return data;
	},
};
