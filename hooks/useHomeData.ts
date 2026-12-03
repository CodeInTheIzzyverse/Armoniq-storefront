'use client';

import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/lib/query-keys';
import { homeApi } from '@/services/api/home.api';
import type {
	Banner,
	BlogPost,
	Category,
	Product,
	Slide,
} from '@/types/home/home.types';

export function useActiveSlides() {
	return useQuery<Slide[]>({
		queryKey: QUERY_KEYS.home.slides(),
		queryFn: () => homeApi.getActiveSlides(),
		staleTime: 2 * 60_000,
		retry: 1,
	});
}

export function useActiveBanners() {
	return useQuery<Banner[]>({
		queryKey: QUERY_KEYS.home.banners(),
		queryFn: () => homeApi.getActiveBanners(),
		staleTime: 2 * 60_000,
		retry: 1,
	});
}

export function useFeaturedProducts(limit = 8) {
	return useQuery<Product[]>({
		queryKey: QUERY_KEYS.home.featuredProducts(),
		queryFn: () => homeApi.getFeaturedProducts(limit),
		staleTime: 60_000,
		retry: 1,
	});
}

export function useCategories() {
	return useQuery<Category[]>({
		queryKey: QUERY_KEYS.categories.list(),
		queryFn: () => homeApi.getCategories(),
		staleTime: 5 * 60_000,
		retry: 1,
	});
}

export function useRecentBlogPosts(limit = 3) {
	return useQuery<BlogPost[]>({
		queryKey: QUERY_KEYS.blog.list({ limit, page: 1 }),
		queryFn: () => homeApi.getRecentBlogPosts(limit),
		staleTime: 2 * 60_000,
		retry: 1,
	});
}
