import { API_ENDPOINTS } from '@/constants/routes';
import type {
	ProductsApiParams,
	Subcategory,
} from '@/types/catalog/catalog.types';
import type {
	Category,
	PaginatedResponse,
	Product,
} from '@/types/home/home.types';
import { apiClient } from './client';

export const catalogApi = {
	async getProducts(
		params: ProductsApiParams,
	): Promise<PaginatedResponse<Product>> {
		const { data } = await apiClient.get<PaginatedResponse<Product>>(
			API_ENDPOINTS.PRODUCTS.BASE,
			{ params },
		);
		return data;
	},

	async getCategories(): Promise<Category[]> {
		const { data } = await apiClient.get<Category[]>(
			API_ENDPOINTS.CATEGORIES.BASE,
			{ params: { activeOnly: true } },
		);
		return data.filter((category) => category.isActive !== false);
	},

	async getSubcategories(): Promise<Subcategory[]> {
		const { data } = await apiClient.get<Subcategory[]>(
			API_ENDPOINTS.CATEGORIES.SUBCATEGORIES_ALL,
		);
		return data.filter((subcategory) => subcategory.isActive !== false);
	},

	async getCategoryBySlug(slug: string): Promise<Category> {
		const { data } = await apiClient.get<Category>(
			API_ENDPOINTS.CATEGORIES.BY_SLUG(slug),
		);
		return data;
	},
};
