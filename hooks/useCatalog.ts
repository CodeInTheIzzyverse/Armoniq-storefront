'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { catalogApi } from '@/services/api/catalog.api';
import type {
	ProductsApiParams,
	Subcategory,
} from '@/types/catalog/catalog.types';
import type {
	Category,
	PaginatedResponse,
	Product,
} from '@/types/home/home.types';

export function useProductsQuery(
	params: ProductsApiParams,
	enabled = true,
) {
	return useQuery<PaginatedResponse<Product>>({
		queryKey: QUERY_KEYS.products.list(
			params as unknown as Record<string, unknown>,
		),
		queryFn: () => catalogApi.getProducts(params),
		placeholderData: keepPreviousData,
		staleTime: 30_000,
		retry: 1,
		enabled,
	});
}

export function useSubcategories() {
	return useQuery<Subcategory[]>({
		queryKey: QUERY_KEYS.categories.subcategoriesAll(),
		queryFn: () => catalogApi.getSubcategories(),
		staleTime: 5 * 60_000,
		retry: 1,
	});
}

export function useCategoryBySlug(slug: string) {
	return useQuery<Category>({
		queryKey: QUERY_KEYS.categories.bySlug(slug),
		queryFn: () => catalogApi.getCategoryBySlug(slug),
		staleTime: 5 * 60_000,
		retry: 1,
		enabled: Boolean(slug),
	});
}
