import { API_ENDPOINTS } from '@/constants/routes';
import type {
	Banner,
	BlogPost,
	Category,
	PaginatedResponse,
	Product,
	Slide,
} from '@/types/home/home.types';
import { apiClient } from './client';

export const homeApi = {
	async getActiveSlides(): Promise<Slide[]> {
		const { data } = await apiClient.get<Slide[]>(
			API_ENDPOINTS.CONTENT.SLIDES_ACTIVE,
		);
		return [...data].sort((a, b) => a.order - b.order);
	},

	async getActiveBanners(): Promise<Banner[]> {
		const { data } = await apiClient.get<Banner[]>(
			API_ENDPOINTS.CONTENT.BANNERS_ACTIVE,
		);
		return [...data].sort((a, b) => a.position - b.position);
	},

	async getFeaturedProducts(limit = 8): Promise<Product[]> {
		const { data } = await apiClient.get<Product[]>(
			API_ENDPOINTS.PRODUCTS.FEATURED,
			{ params: { limit } },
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

	async getRecentBlogPosts(limit = 3): Promise<BlogPost[]> {
		const { data } = await apiClient.get<PaginatedResponse<BlogPost>>(
			API_ENDPOINTS.CONTENT.BLOG,
			{ params: { page: 1, limit } },
		);
		return data.data;
	},
};
