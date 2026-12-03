import { API_ENDPOINTS } from '@/constants/routes';
import type {
	CartItem,
	CartValidationIssue,
	CartValidationResponse,
	ServerCartItem,
	ServerCartResponse,
} from '@/types/cart/cart.types';
import { apiClient } from './client';

export function mapServerCartItems(
	items: readonly ServerCartItem[],
	issues: readonly CartValidationIssue[] = [],
): CartItem[] {
	const issueByProduct = new Map<string, CartValidationIssue[]>();
	for (const issue of issues) {
		const existing = issueByProduct.get(issue.productId) ?? [];
		existing.push(issue);
		issueByProduct.set(issue.productId, existing);
	}

	return items.map((item) => {
		const itemIssues = issueByProduct.get(item.productId) ?? [];
		const unavailable =
			!item.isActive ||
			item.stock <= 0 ||
			itemIssues.some(
				(issue) =>
					issue.type === 'OUT_OF_STOCK' || issue.type === 'INACTIVE',
			);
		const priceChanged = itemIssues.some(
			(issue) => issue.type === 'PRICE_CHANGED',
		);

		return {
			productId: item.productId,
			slug: item.slug,
			name: item.name,
			price: item.price,
			quantity: item.quantity,
			stock: item.stock,
			imageUrl: item.image,
			isAvailable: !unavailable,
			priceChanged,
		};
	});
}

export const cartApi = {
	async getCart(): Promise<ServerCartResponse> {
		const { data } = await apiClient.get<ServerCartResponse>(
			API_ENDPOINTS.CART.BASE,
		);
		return data;
	},

	async addItem(
		productId: string,
		quantity: number,
	): Promise<ServerCartResponse> {
		const { data } = await apiClient.post<ServerCartResponse>(
			API_ENDPOINTS.CART.ITEMS,
			{ productId, quantity },
		);
		return data;
	},

	async updateItem(
		productId: string,
		quantity: number,
	): Promise<ServerCartResponse> {
		const { data } = await apiClient.patch<ServerCartResponse>(
			API_ENDPOINTS.CART.ITEM(productId),
			{ quantity },
		);
		return data;
	},

	async removeItem(productId: string): Promise<ServerCartResponse> {
		const { data } = await apiClient.delete<ServerCartResponse>(
			API_ENDPOINTS.CART.ITEM(productId),
		);
		return data;
	},

	async clearCart(): Promise<ServerCartResponse> {
		const { data } = await apiClient.delete<ServerCartResponse>(
			API_ENDPOINTS.CART.BASE,
		);
		return data;
	},

	async validateCart(): Promise<CartValidationResponse> {
		const { data } = await apiClient.get<CartValidationResponse>(
			API_ENDPOINTS.CART.VALIDATE,
		);
		return data;
	},
};
